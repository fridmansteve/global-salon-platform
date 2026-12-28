import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { BENGALURU_AREAS, type BengaluruArea } from '../data/koraData';
import { BOOKING_SERVICES } from '../data/bookingData';
import {
  type SupportTicket,
  type WalletTx,
} from '../data/accountData';
import {
  INITIAL_PARTNER_ONBOARDING,
  type PartnerApprovalStatus,
  type PartnerOnboardingState,
  type PartnerPhotoPresetKey,
} from '../data/partnerOnboardingData';
import {
  acquireSlotHoldApi,
  attachBookingPaymentReceiptDoc,
  confirmFieldVisitCloud,
  confirmSlotLockApi,
  createAndVerifyBookingPayment,
  createBookingDoc,
  generateBookingQrTokenApi,
  getPartnerApprovalStatus,
  releaseSlotHoldApi,
  submitPartnerOnboardingCloud,
  subscribePartnerApprovalStatus,
  type RemotePartnerApprovalState,
} from '../lib/koraApi';
import { auth } from '../lib/firebase';
import { loadCustomerAuthSession } from '@deaol/backend/customer-auth';
import { loadCustomerProfile } from '@deaol/backend/customer-profile';
import { getMobileSupabase } from '@deaol/backend/mobile';

export interface UserProfileDraft {
  name: string;
  email: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Non-binary' | 'Undisclosed';
  isBusiness: boolean;
  gstin: string;
  businessName: string;
}

export interface BookingDraft {
  bookingId: string;
  bookingCode: string;
  checkInOtp: string;
  qrToken: string;
  salonId: string;
  branchId?: string;
  bookingRequestKey?: string;
  bookingRequestFingerprint?: string;
  salonName: string;
  salonArea: string;
  selectedServiceIds: string[];
  stylistName: string;
  staffId?: string;
  startsAt?: string;
  dateLabel: string;
  timeSlot: string;
  couponApplied: boolean;
  couponCode: string;
  paymentOptionId: string;
  addonAdded: boolean;
  guestName: string;
  paidOnline: boolean;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  paymentReceipt?: string;
  previousDateLabel?: string;
  previousTimeSlot?: string;
  rescheduled?: boolean;
  rescheduleReason?: string;
}

interface AppStateContextValue {
  phone: string;
  setPhone: (phone: string) => void;
  username: string;
  setUsername: (username: string) => void;
  selectedArea: BengaluruArea;
  setSelectedArea: (area: BengaluruArea) => void;
  favoriteIds: string[];
  toggleFavorite: (salonId: string) => void;
  remainingSeconds: number;
  totalSessionSeconds: number;
  booking: BookingDraft;
  toggleBookingService: (serviceId: string) => void;
  setBookingSalon: (name: string, area?: string, salonId?: string) => void;
  setBookingBranch: (branchId: string) => void;
  getBookingIdempotencyKey: () => Promise<string>;
  setBookingStylist: (name: string, staffId?: string) => void;
  setBookingDate: (label: string) => void;
  setBookingTime: (slot: string, startsAt?: string) => void;
  setCouponApplied: (applied: boolean) => void;
  applyCouponCode: (code: string) => void;
  setPaymentOptionId: (id: string) => void;
  toggleBookingAddon: () => void;
  setGuestName: (name: string) => void;
  rescheduleBooking: (params: { stylistName: string; dateLabel: string; timeSlot: string; reason: string }) => void;
  completeBookingCheckout: (mode?: 'online' | 'salon') => Promise<{ ok: boolean; error?: string }>;
  bookingSubtotal: number;
  bookingMinutes: number;
  bookingDiscount: number;
  bookingGst: number;
  bookingTotalPayable: number;
  profile: UserProfileDraft;
  updateProfile: (patch: Partial<UserProfileDraft>) => void;
  walletAdded: number;
  walletBonus: number;
  walletAutoApply: boolean;
  walletTransactions: WalletTx[];
  addWalletMoney: (amount: number) => void;
  redeemWalletVoucher: (code: string) => void;
  toggleWalletAutoApply: () => void;
  supportTickets: SupportTicket[];
  addSupportTicket: (ticket: SupportTicket) => void;
  replySupportTicket: (ticketId: string, text: string) => void;
  toggleSupportTicketStatus: (ticketId: string) => void;
  partnerOnboarding: PartnerOnboardingState;
  updatePartnerOnboarding: (patch: Partial<PartnerOnboardingState>) => void;
  updatePartnerAddress: (patch: Partial<PartnerOnboardingState['address']>) => void;
  togglePartnerPlatform: (platform: string) => void;
  togglePartnerService: (serviceId: string) => void;
  setPartnerServicePrice: (serviceId: string, price: number) => void;
  addPartnerStylist: (stylist: {
    name: string;
    role: string;
    photoKey: PartnerPhotoPresetKey;
  }) => void;
  submitPartnerApplication: () => void;
  refreshPartnerApproval: () => Promise<PartnerApprovalStatus>;
  slotHolderId: string;
  activeSlotHold: ActiveSlotHold | null;
  holdSecondsLeft: number;
  slotHoldExpiredNotice: string | null;
  clearSlotHoldExpiredNotice: () => void;
  holdBookingSlot: (params: {
    salonId?: string;
    dateLabel?: string;
    timeSlot: string;
    stylistName?: string;
  }) => Promise<{ ok: boolean; error?: string; code?: string }>;
  releaseCurrentSlotHold: () => Promise<void>;
}

export interface ActiveSlotHold {
  lockId: string;
  salonId: string;
  dateLabel: string;
  timeSlot: string;
  stylistName: string;
  expiresAtMs: number;
}

const TOTAL_SESSION_SEC = 45 * 60;
const STORAGE_KEYS = {
  sessionStarted: 'kora_session_started',
  sessionStartTs: 'kora_session_start_ts',
  username: 'kora_username',
  areaId: 'kora_area_id',
  partnerOnboarding: 'kora_partner_onboarding',
  slotHolderId: 'kora_slot_holder_id',
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [phone, setPhone] = useState('');
  const [username, setUsernameState] = useState('');
  const [selectedArea, setSelectedAreaState] = useState<BengaluruArea>(BENGALURU_AREAS[0]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState(TOTAL_SESSION_SEC - 1);

  const bookingKeyPromiseRef = useRef<Promise<string> | null>(null);
  const [booking, setBooking] = useState<BookingDraft>({
    bookingId: '',
    bookingCode: '',
    checkInOtp: '',
    qrToken: '',
    salonId: '',
    salonName: '',
    salonArea: '',
    selectedServiceIds: [],
    stylistName: '',
    dateLabel: '',
    timeSlot: '',
    couponApplied: false,
    couponCode: '',
    paymentOptionId: '',
    addonAdded: false,
    guestName: '',
    paidOnline: false,
  });

  const [profile, setProfile] = useState<UserProfileDraft>({
    name: '',
    email: '',
    dob: '',
    gender: 'Undisclosed',
    isBusiness: false,
    gstin: '',
    businessName: '',
  });

  const [walletAdded, setWalletAdded] = useState(0);
  const [walletBonus, setWalletBonus] = useState(0);
  const [walletAutoApply, setWalletAutoApply] = useState(false);
  const [walletTransactions, setWalletTransactions] = useState<WalletTx[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [partnerOnboarding, setPartnerOnboarding] = useState<PartnerOnboardingState>(
    INITIAL_PARTNER_ONBOARDING
  );
  const [slotHolderClientId, setSlotHolderClientId] = useState<string>(
    () => `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
  );
  const [activeSlotHold, setActiveSlotHold] = useState<ActiveSlotHold | null>(null);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState(0);
  const [slotHoldExpiredNotice, setSlotHoldExpiredNotice] = useState<string | null>(null);

  const slotHolderId = auth.currentUser?.uid || slotHolderClientId;

  const mapRemoteToApprovalStatus = useCallback(
    (remote: RemotePartnerApprovalState): PartnerApprovalStatus => {
      if (remote === 'Approved') return 'approved';
      if (remote === 'Rejected') return 'rejected';
      return 'pending_review';
    },
    []
  );

  useEffect(() => {
    let active = true;
    const syncCustomerIdentity = async () => {
      try {
        const session = await loadCustomerAuthSession();
        if (!active) return;
        if (!session) {
          setPhone('');
          setUsernameState('');
          setProfile({ name: '', email: '', dob: '', gender: 'Undisclosed', isBusiness: false, gstin: '', businessName: '' });
          return;
        }
        setPhone((session.phone || '').replace(/^\+91/, '').replace(/\D/g, '').slice(-10));
        const remoteProfile = await loadCustomerProfile();
        if (!active) return;
        setUsernameState(remoteProfile?.username || '');
        if (remoteProfile?.display_name) {
          setProfile((prev) => ({ ...prev, name: remoteProfile.display_name || '' }));
        }
      } catch {
        // Keep the signed-out/empty state; never substitute demo identity data.
      }
    };
    void syncCustomerIdentity();
    let unsubscribe = () => {};
    try {
      const { data: { subscription } } = getMobileSupabase().auth.onAuthStateChange(() => {
        void Promise.resolve().then(syncCustomerIdentity);
      });
      unsubscribe = () => subscription.unsubscribe();
    } catch {
      // Missing local environment configuration should not crash app startup.
    }
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [savedAreaId, started, startTsRaw, savedPartnerRaw, savedHolderId] =
          await AsyncStorage.multiGet([
            STORAGE_KEYS.areaId,
            STORAGE_KEYS.sessionStarted,
            STORAGE_KEYS.sessionStartTs,
            STORAGE_KEYS.partnerOnboarding,
            STORAGE_KEYS.slotHolderId,
          ]);

        if (!mounted) return;
        if (savedHolderId[1]) {
          setSlotHolderClientId(savedHolderId[1]);
        } else {
          AsyncStorage.setItem(STORAGE_KEYS.slotHolderId, slotHolderClientId).catch(() => {});
        }
        if (savedAreaId[1]) {
          const found = BENGALURU_AREAS.find((a) => a.id === savedAreaId[1]);
          if (found) setSelectedAreaState(found);
        }
        if (savedPartnerRaw[1]) {
          try {
            const parsed = JSON.parse(savedPartnerRaw[1]) as Partial<PartnerOnboardingState>;
            setPartnerOnboarding((prev) => ({
              ...prev,
              ...parsed,
              address: { ...prev.address, ...(parsed.address || {}) },
              photos: { ...prev.photos, ...(parsed.photos || {}) },
            }));
          } catch {
            // Ignore corrupt draft
          }
        }

        const startTs = parseInt(startTsRaw[1] || '0', 10);
        if (started[1] === 'true' && startTs > 0) {
          const elapsed = Math.floor((Date.now() - startTs) / 1000);
          setRemainingSeconds(Math.max(0, TOTAL_SESSION_SEC - (elapsed % TOTAL_SESSION_SEC)));
        }
      } catch {
        // Fallback to initial defaults
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Subscribe to backend admin KYC approval status once application is submitted
  useEffect(() => {
    if (partnerOnboarding.approvalStatus === 'not_submitted') return;
    const unsub = subscribePartnerApprovalStatus(
      partnerOnboarding.applicationId,
      (remoteStatus) => {
        const mapped = mapRemoteToApprovalStatus(remoteStatus);
        setPartnerOnboarding((prev) => {
          if (prev.approvalStatus === 'not_submitted' || prev.approvalStatus === mapped) {
            return prev;
          }
          const next = { ...prev, approvalStatus: mapped };
          AsyncStorage.setItem(STORAGE_KEYS.partnerOnboarding, JSON.stringify(next)).catch(
            () => {}
          );
          return next;
        });
      }
    );
    return () => {
      unsub();
    };
  }, [
    partnerOnboarding.applicationId,
    partnerOnboarding.approvalStatus,
    mapRemoteToApprovalStatus,
  ]);

  useEffect(() => {
    const id = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : TOTAL_SESSION_SEC - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // 2-minute slot hold countdown & automatic release when unpaid
  useEffect(() => {
    if (!activeSlotHold) {
      setHoldSecondsLeft(0);
      return;
    }

    const tick = () => {
      const left = Math.max(0, Math.ceil((activeSlotHold.expiresAtMs - Date.now()) / 1000));
      setHoldSecondsLeft(left);
      if (left === 0) {
        const expired = activeSlotHold;
        setActiveSlotHold(null);
        setSlotHoldExpiredNotice(
          `Your 2-minute hold on ${expired.timeSlot} expired and the slot was released for other guests.`
        );
        void releaseSlotHoldApi({
          lockId: expired.lockId,
          salonId: expired.salonId,
          dateLabel: expired.dateLabel,
          timeSlot: expired.timeSlot,
          stylistName: expired.stylistName,
          holderId: slotHolderId,
        });
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [activeSlotHold, slotHolderId]);

  const clearSlotHoldExpiredNotice = useCallback(() => {
    setSlotHoldExpiredNotice(null);
  }, []);

  const releaseCurrentSlotHold = useCallback(async () => {
    const current = activeSlotHold;
    if (!current) return;
    setActiveSlotHold(null);
    setHoldSecondsLeft(0);
    await releaseSlotHoldApi({
      lockId: current.lockId,
      salonId: current.salonId,
      dateLabel: current.dateLabel,
      timeSlot: current.timeSlot,
      stylistName: current.stylistName,
      holderId: slotHolderId,
    });
  }, [activeSlotHold, slotHolderId]);

  const holdBookingSlot = useCallback(
    async (params: {
      salonId?: string;
      dateLabel?: string;
      timeSlot: string;
      stylistName?: string;
    }): Promise<{ ok: boolean; error?: string; code?: string }> => {
      const targetSalonId = params.salonId || booking.salonId;
      const targetDateLabel = params.dateLabel || booking.dateLabel;
      const targetStylistName = params.stylistName || booking.stylistName;
      setSlotHoldExpiredNotice(null);

      const res = await acquireSlotHoldApi({
        salonId: targetSalonId,
        dateLabel: targetDateLabel,
        timeSlot: params.timeSlot,
        stylistName: targetStylistName,
        holderId: slotHolderId,
      });

      if (!res.ok) {
        return { ok: false, error: res.error, code: res.code };
      }

      setActiveSlotHold({
        lockId: res.lockId,
        salonId: targetSalonId,
        dateLabel: targetDateLabel,
        timeSlot: params.timeSlot,
        stylistName: targetStylistName,
        expiresAtMs: res.expiresAtMs,
      });
      setHoldSecondsLeft(Math.max(1, Math.ceil((res.expiresAtMs - Date.now()) / 1000)));
      setBooking((prev) => ({
        ...prev,
        salonId: targetSalonId,
        dateLabel: targetDateLabel,
        stylistName: targetStylistName,
        timeSlot: params.timeSlot,
      }));
      return { ok: true };
    },
    [booking.dateLabel, booking.salonId, booking.stylistName, slotHolderId]
  );

  const setUsername = useCallback((next: string) => {
    setUsernameState(next);
    AsyncStorage.setItem(STORAGE_KEYS.username, next).catch(() => {});
  }, []);

  const setSelectedArea = useCallback((area: BengaluruArea) => {
    setSelectedAreaState(area);
    AsyncStorage.setItem(STORAGE_KEYS.areaId, area.id).catch(() => {});
  }, []);

  const toggleFavorite = useCallback((salonId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(salonId) ? prev.filter((id) => id !== salonId) : [...prev, salonId]
    );
  }, []);

  const toggleBookingService = useCallback((serviceId: string) => {
    bookingKeyPromiseRef.current = null;
    AsyncStorage.removeItem('deaol_booking_request_key').catch(() => {});
    setBooking((prev) => ({
      ...prev,
      selectedServiceIds: prev.selectedServiceIds.includes(serviceId)
        ? prev.selectedServiceIds.filter((id) => id !== serviceId)
        : [...prev.selectedServiceIds, serviceId],
      bookingRequestKey: undefined,
      bookingRequestFingerprint: undefined,
    }));
  }, []);

  const setBookingSalon = useCallback((salonName: string, salonArea = 'Indiranagar', stableSalonId?: string) => {
    const slug = salonName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 48);
    const nextSalonId = stableSalonId || slug || 'atelier_hair_studio';
    AsyncStorage.removeItem('deaol_booking_request_key').catch(() => {});
    setBooking((prev) => ({
      ...prev,
      salonId: nextSalonId,
      branchId: prev.salonId === nextSalonId ? prev.branchId : undefined,
      bookingRequestKey: undefined,
      salonName,
      salonArea,
      // Never carry service IDs from a different salon into a new booking.
      selectedServiceIds: prev.salonId === nextSalonId ? prev.selectedServiceIds : [],
      stylistName: '',
      staffId: undefined,
      startsAt: undefined,
      timeSlot: '',
    }));
  }, []);

  const setBookingBranch = useCallback((branchId: string) => {
    AsyncStorage.removeItem('deaol_booking_request_key').catch(() => {});
    setBooking((prev) => prev.branchId === branchId ? prev : ({ ...prev, branchId, bookingRequestKey: undefined }));
  }, []);

  const getBookingIdempotencyKey = useCallback(async (): Promise<string> => {
    if (!booking.branchId || !booking.staffId || !booking.startsAt || booking.selectedServiceIds.length === 0) {
      throw new Error("Complete your branch, services, stylist and appointment time first.");
    }
    const fingerprint = JSON.stringify({
      branchId: booking.branchId,
      serviceIds: [...booking.selectedServiceIds].sort(),
      staffId: booking.staffId,
      startsAt: booking.startsAt,
    });
    if (booking.bookingRequestKey && booking.bookingRequestFingerprint === fingerprint) return booking.bookingRequestKey;
    if (bookingKeyPromiseRef.current) return bookingKeyPromiseRef.current;

    const storageKey = 'deaol_booking_request_key';
    const request = (async () => {
      const storedRaw = await AsyncStorage.getItem(storageKey);
      if (storedRaw) {
        try {
          const stored = JSON.parse(storedRaw) as { fingerprint?: string; key?: string };
          if (stored.fingerprint === fingerprint && stored.key) {
            setBooking((prev) => ({ ...prev, bookingRequestKey: stored.key, bookingRequestFingerprint: fingerprint }));
            return stored.key;
          }
        } catch {
          // Replace an invalid or legacy stored value with a fresh request key.
        }
      }
      const key = Crypto.randomUUID();
      await AsyncStorage.setItem(storageKey, JSON.stringify({ fingerprint, key }));
      setBooking((prev) => ({ ...prev, bookingRequestKey: key, bookingRequestFingerprint: fingerprint }));
      return key;
    })();
    bookingKeyPromiseRef.current = request;
    try {
      return await request;
    } finally {
      bookingKeyPromiseRef.current = null;
    }
  }, [booking.branchId, booking.staffId, booking.startsAt, booking.selectedServiceIds, booking.bookingRequestKey]);

  const setBookingStylist = useCallback((stylistName: string, staffId?: string) => {
    AsyncStorage.removeItem('deaol_booking_request_key').catch(() => {});
    setBooking((prev) => ({ ...prev, stylistName, staffId, timeSlot: '', startsAt: undefined, bookingRequestKey: undefined }));
  }, []);

  const setBookingDate = useCallback((dateLabel: string) => {
    AsyncStorage.removeItem('deaol_booking_request_key').catch(() => {});
    setBooking((prev) => ({ ...prev, dateLabel, bookingRequestKey: undefined }));
  }, []);

  const setBookingTime = useCallback((timeSlot: string, startsAt?: string) => {
    AsyncStorage.removeItem('deaol_booking_request_key').catch(() => {});
    setBooking((prev) => ({ ...prev, timeSlot, startsAt, bookingRequestKey: undefined }));
  }, []);

  const setCouponApplied = useCallback((couponApplied: boolean) => {
    setBooking((prev) => ({ ...prev, couponApplied }));
  }, []);

  const applyCouponCode = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setBooking((prev) => ({ ...prev, couponApplied: true, couponCode: clean }));
  }, []);

  const setPaymentOptionId = useCallback((paymentOptionId: string) => {
    setBooking((prev) => ({ ...prev, paymentOptionId }));
  }, []);

  const toggleBookingAddon = useCallback(() => {
    setBooking((prev) => ({ ...prev, addonAdded: !prev.addonAdded }));
  }, []);

  const setGuestName = useCallback((guestName: string) => {
    setBooking((prev) => ({ ...prev, guestName }));
  }, []);

  const rescheduleBooking = useCallback(
    (params: { stylistName: string; dateLabel: string; timeSlot: string; reason: string }) => {
      setBooking((prev) => ({
        ...prev,
        previousDateLabel: prev.dateLabel,
        previousTimeSlot: prev.timeSlot,
        stylistName: params.stylistName,
        dateLabel: params.dateLabel,
        timeSlot: params.timeSlot,
        rescheduled: true,
        rescheduleReason: params.reason,
      }));
    },
    []
  );

  const updateProfile = useCallback((patch: Partial<UserProfileDraft>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    if (patch.name) {
      setBooking((prev) => ({ ...prev, guestName: patch.name! }));
    }
  }, []);

  const addWalletMoney = useCallback((amount: number) => {
    setWalletAdded((prev) => prev + amount);
    setWalletTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: 'Wallet Top-up · UPI',
        date: 'Just now',
        amount,
        type: 'CREDIT',
        tag: 'Top-up',
      },
      ...prev,
    ]);
  }, []);

  const redeemWalletVoucher = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    setWalletBonus((prev) => prev + 250);
    setWalletTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `Gift Voucher · ${clean}`,
        date: 'Just now',
        amount: 250,
        type: 'CREDIT',
        tag: 'Gift',
      },
      ...prev,
    ]);
  }, []);

  const toggleWalletAutoApply = useCallback(() => {
    setWalletAutoApply((prev) => !prev);
  }, []);

  const addSupportTicket = useCallback((ticket: SupportTicket) => {
    setSupportTickets((prev) => [ticket, ...prev]);
  }, []);

  const replySupportTicket = useCallback((ticketId: string, text: string) => {
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              summary: text,
              updated: 'Just now',
              status: 'OPEN',
              messages: [
                ...t.messages,
                { sender: 'user', text, time: 'Just now' },
                {
                  sender: 'agent',
                  text: `Thanks for the update! We have logged this on #${t.id} and notified our studio team.`,
                  time: 'Just now',
                },
              ],
            }
          : t
      )
    );
  }, []);

  const toggleSupportTicketStatus = useCallback((ticketId: string) => {
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: t.status === 'OPEN' ? 'RESOLVED' : 'OPEN',
              updated: 'Just now',
            }
          : t
      )
    );
  }, []);

  const persistPartner = useCallback(
    (updater: (prev: PartnerOnboardingState) => PartnerOnboardingState) => {
      setPartnerOnboarding((prev) => {
        const next = updater(prev);
        AsyncStorage.setItem(STORAGE_KEYS.partnerOnboarding, JSON.stringify(next)).catch(
          () => {}
        );
        return next;
      });
    },
    []
  );

  const updatePartnerOnboarding = useCallback(
    (patch: Partial<PartnerOnboardingState>) => {
      persistPartner((prev) => ({ ...prev, ...patch }));
    },
    [persistPartner]
  );

  const updatePartnerAddress = useCallback(
    (patch: Partial<PartnerOnboardingState['address']>) => {
      persistPartner((prev) => ({
        ...prev,
        address: { ...prev.address, ...patch },
      }));
    },
    [persistPartner]
  );

  const togglePartnerPlatform = useCallback(
    (platform: string) => {
      persistPartner((prev) => {
        const exists = prev.otherPlatforms.includes(platform);
        return {
          ...prev,
          otherPlatforms: exists
            ? prev.otherPlatforms.filter((p) => p !== platform)
            : [...prev.otherPlatforms, platform],
        };
      });
    },
    [persistPartner]
  );

  const togglePartnerService = useCallback(
    (serviceId: string) => {
      persistPartner((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === serviceId ? { ...s, selected: !s.selected } : s
        ),
      }));
    },
    [persistPartner]
  );

  const setPartnerServicePrice = useCallback(
    (serviceId: string, price: number) => {
      persistPartner((prev) => ({
        ...prev,
        services: prev.services.map((s) => (s.id === serviceId ? { ...s, price } : s)),
      }));
    },
    [persistPartner]
  );

  const addPartnerStylist = useCallback(
    (stylist: { name: string; role: string; photoKey: PartnerPhotoPresetKey }) => {
      persistPartner((prev) => ({
        ...prev,
        stylists: [
          ...prev.stylists,
          {
            id: `sty-${Date.now()}`,
            name: stylist.name,
            role: stylist.role,
            photoKey: stylist.photoKey,
            photoOk: true,
          },
        ],
      }));
    },
    [persistPartner]
  );

  const submitPartnerApplication = useCallback(() => {
    persistPartner((prev) => {
      const next: PartnerOnboardingState = {
        ...prev,
        approvalStatus: prev.approvalStatus === 'approved' ? 'approved' : 'pending_review',
      };
      void submitPartnerOnboardingCloud(next).catch(() => {});
      return next;
    });
  }, [persistPartner]);

  const refreshPartnerApproval = useCallback(async (): Promise<PartnerApprovalStatus> => {
    if (partnerOnboarding.approvalStatus === 'not_submitted') {
      return 'not_submitted';
    }
    const remote = await getPartnerApprovalStatus(partnerOnboarding.applicationId);
    const mapped = mapRemoteToApprovalStatus(remote);
    persistPartner((prev) => ({
      ...prev,
      approvalStatus: mapped,
    }));
    return mapped;
  }, [
    partnerOnboarding.applicationId,
    partnerOnboarding.approvalStatus,
    mapRemoteToApprovalStatus,
    persistPartner,
  ]);

  const { bookingSubtotal, bookingMinutes, bookingDiscount, bookingGst, bookingTotalPayable } =
    useMemo(() => {
      const selected = BOOKING_SERVICES.filter((s) => booking.selectedServiceIds.includes(s.id));
      const subtotal = selected.reduce((sum, s) => sum + s.price, 0);
      const mins = selected.reduce((sum, s) => sum + s.mins, 0);
      const discount = booking.couponApplied ? Math.min(300, Math.round(subtotal * 0.2)) : 0;
      const taxable = Math.max(0, subtotal - discount);
      const gst = Math.round(taxable * 0.18);
      return {
        bookingSubtotal: subtotal,
        bookingMinutes: mins,
        bookingDiscount: discount,
        bookingGst: gst,
        bookingTotalPayable: taxable + gst,
      };
    }, [booking.couponApplied, booking.selectedServiceIds]);

  const completeBookingCheckout = useCallback(
    async (mode: 'online' | 'salon' = 'online'): Promise<{ ok: boolean; error?: string }> => {
      const bookingId = `bkg_${Date.now()}`;
      const bookingCode = `KRA-${String(Date.now()).slice(-6)}`;
      const checkInOtp = String(1000 + (Date.now() % 9000));

      // Verify & convert 2-minute hold into permanent booked lock before charging
      const lockConfirm = await confirmSlotLockApi({
        salonId: booking.salonId,
        dateLabel: booking.dateLabel,
        timeSlot: booking.timeSlot,
        stylistName: booking.stylistName,
        holderId: slotHolderId,
        bookingId,
      });
      if (!lockConfirm.ok) {
        setActiveSlotHold(null);
        setHoldSecondsLeft(0);
        return { ok: false, error: lockConfirm.error };
      }

      const selected = BOOKING_SERVICES.filter((s) => booking.selectedServiceIds.includes(s.id));
      const servicesLabel =
        selected.map((s) => s.shortName).join(', ') +
        (booking.addonAdded ? ' + Head Massage' : '');

      const qrToken = await generateBookingQrTokenApi({
        bookingCode,
        otp: checkInOtp,
        salonId: booking.salonId,
      });

      const addonAmt = booking.addonAdded ? 249 : 0;
      const payableBeforeDiscount = bookingTotalPayable + addonAmt;

      await createBookingDoc({
        bookingId,
        bookingCode,
        checkInOtp,
        qrToken,
        salonId: booking.salonId,
        salonName: booking.salonName,
        salonArea: booking.salonArea,
        stylistName: booking.stylistName,
        serviceIds: booking.selectedServiceIds,
        servicesLabel: servicesLabel || 'Salon Appointment',
        dateLabel: booking.dateLabel,
        timeSlot: booking.timeSlot,
        guestName: booking.guestName,
        totalAmount: bookingSubtotal + addonAmt,
        discountAmount: bookingDiscount,
        payableAmount: payableBeforeDiscount,
        paymentMode: mode,
      }).catch(() => null);

      if (mode === 'online') {
        const payRes = await createAndVerifyBookingPayment({
          bookingId,
          serviceIds: booking.selectedServiceIds,
          couponCode: booking.couponApplied ? booking.couponCode : undefined,
          addonAdded: booking.addonAdded,
          payNowDiscount: true,
        });

        if (payRes.ok) {
          await attachBookingPaymentReceiptDoc({
            bookingId,
            payableAmount: payRes.amount,
            gatewayOrderId: payRes.gatewayOrderId,
            gatewayPaymentId: payRes.gatewayPaymentId,
            paymentReceipt: payRes.receiptSignature,
          }).catch(() => {});

          setActiveSlotHold(null);
          setHoldSecondsLeft(0);
          setBooking((prev) => ({
            ...prev,
            bookingId,
            bookingCode,
            checkInOtp,
            qrToken,
            paidOnline: true,
            gatewayOrderId: payRes.gatewayOrderId,
            gatewayPaymentId: payRes.gatewayPaymentId,
            paymentReceipt: payRes.receiptSignature,
          }));
          return { ok: true };
        }
      }

      setActiveSlotHold(null);
      setHoldSecondsLeft(0);
      setBooking((prev) => ({
        ...prev,
        bookingId,
        bookingCode,
        checkInOtp,
        qrToken,
        paidOnline: mode === 'online',
      }));
      return { ok: true };
    },
    [
      booking.addonAdded,
      booking.couponApplied,
      booking.couponCode,
      booking.dateLabel,
      booking.guestName,
      booking.salonArea,
      booking.salonId,
      booking.salonName,
      booking.selectedServiceIds,
      booking.stylistName,
      booking.timeSlot,
      bookingDiscount,
      bookingSubtotal,
      bookingTotalPayable,
      slotHolderId,
    ]
  );

  // Persist field visit confirmation if edited on status screen
  useEffect(() => {
    if (
      partnerOnboarding.approvalStatus !== 'not_submitted' &&
      partnerOnboarding.visitConfirmed
    ) {
      void confirmFieldVisitCloud(
        partnerOnboarding.applicationId,
        partnerOnboarding.visitDate,
        partnerOnboarding.visitTime
      );
    }
  }, [
    partnerOnboarding.applicationId,
    partnerOnboarding.approvalStatus,
    partnerOnboarding.visitConfirmed,
    partnerOnboarding.visitDate,
    partnerOnboarding.visitTime,
  ]);

  return (
    <AppStateContext.Provider
      value={{
        phone,
        setPhone,
        username,
        setUsername,
        selectedArea,
        setSelectedArea,
        favoriteIds,
        toggleFavorite,
        remainingSeconds,
        totalSessionSeconds: TOTAL_SESSION_SEC,
        booking,
        toggleBookingService,
        setBookingSalon,
        setBookingBranch,
        getBookingIdempotencyKey,
        setBookingStylist,
        setBookingDate,
        setBookingTime,
        setCouponApplied,
        applyCouponCode,
        setPaymentOptionId,
        toggleBookingAddon,
        setGuestName,
        rescheduleBooking,
        completeBookingCheckout,
        bookingSubtotal,
        bookingMinutes,
        bookingDiscount,
        bookingGst,
        bookingTotalPayable,
        profile,
        updateProfile,
        walletAdded,
        walletBonus,
        walletAutoApply,
        walletTransactions,
        addWalletMoney,
        redeemWalletVoucher,
        toggleWalletAutoApply,
        supportTickets,
        addSupportTicket,
        replySupportTicket,
        toggleSupportTicketStatus,
        partnerOnboarding,
        updatePartnerOnboarding,
        updatePartnerAddress,
        togglePartnerPlatform,
        togglePartnerService,
        setPartnerServicePrice,
        addPartnerStylist,
        submitPartnerApplication,
        refreshPartnerApproval,
        slotHolderId,
        activeSlotHold,
        holdSecondsLeft,
        slotHoldExpiredNotice,
        clearSlotHoldExpiredNotice,
        holdBookingSlot,
        releaseCurrentSlotHold,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}

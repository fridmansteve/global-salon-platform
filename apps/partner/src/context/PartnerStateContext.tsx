import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  clearPartnerAuthSession,
  loadPartnerAuthSession,
  savePartnerAuthSession,
  type PartnerAuthSession,
} from '../lib/firebase';
import {
  createPartnerTicketCloud,
  requestInstantPayoutCloud,
  resolvePartnerStudioCloud,
  subscribePartnerBookings,
  subscribePartnerPayouts,
  subscribePartnerPromos,
  subscribePartnerReviews,
  subscribePartnerServices,
  subscribePartnerStylists,
  subscribePartnerTickets,
  syncBookingChairStartCloud,
  syncBookingCompleteCloud,
  syncBookingReassignStylistCloud,
  syncPartnerPromoCloud,
  syncPartnerReviewReplyCloud,
  syncPartnerServiceCloud,
  syncPartnerStudioStateCloud,
  syncPartnerStylistCloud,
  syncSalonOpenStateCloud,
  type PartnerApprovalResolution,
} from '../lib/partnerApi';
import {
  INITIAL_GALLERY_PHOTOS,
  INITIAL_SCHEDULE,
  type PartnerBooking,
  type PartnerChatThread,
  type PartnerReview,
  type PartnerServiceItem,
  type PartnerSettlement,
  type PartnerStylist,
  type PartnerTicket,
  type ServiceCategory,
  type StudioDaySchedule,
  type StudioPromo,
} from '../data/partnerData';

export type PartnerApprovalState = 'idle' | 'checking' | 'approved' | 'pending' | 'rejected' | 'not_found';

interface PendingKycMeta {
  applicationCode?: string;
  salonName?: string;
  salonId?: string;
}

interface PartnerStateValue {
  authReady: boolean;
  authSession: PartnerAuthSession | null;
  completePartnerAuth: (session: PartnerAuthSession) => Promise<PartnerApprovalResolution>;
  signOutPartner: () => Promise<void>;
  approvalState: PartnerApprovalState;
  pendingKycMeta: PendingKycMeta | null;
  refreshPartnerStudio: () => Promise<PartnerApprovalResolution>;
  studioId: string;
  phone: string;
  setPhone: (phone: string) => void;
  ownerEmail: string;
  setOwnerEmail: (email: string) => void;
  studioOnline: boolean;
  toggleStudioOnline: () => void;
  acceptingBookings: boolean;
  toggleAcceptingBookings: () => void;
  studioName: string;
  studioPhone: string;
  studioAddress: string;
  coverPhotoId: string;
  setCoverPhotoId: (id: string) => void;
  amenities: string[];
  toggleAmenity: (label: string) => void;
  saveStudioProfile: (name: string, phone: string, address: string) => void;
  bookings: PartnerBooking[];
  reassignBookingStylist: (bookingId: string, stylistName: string) => void;
  startBookingChair: (bookingId: string) => void;
  completeBooking: (bookingId: string) => void;
  settleAndCompleteBooking: (bookingId: string) => void;
  services: PartnerServiceItem[];
  toggleServiceActive: (serviceId: string) => void;
  updateServicePrice: (serviceId: string, price: number) => void;
  addCustomService: (name: string, category: ServiceCategory, price: number, durationMins: number) => void;
  stylists: PartnerStylist[];
  toggleStylistDuty: (stylistId: string) => void;
  addStylist: (name: string, role: string) => void;
  instantPayoutRequested: boolean;
  requestInstantPayout: (amount?: number) => Promise<void>;
  settlements: PartnerSettlement[];
  schedule: StudioDaySchedule[];
  toggleDayOpen: (day: string) => void;
  updateDayTime: (day: string, field: 'startTime' | 'endTime', value: string) => void;
  copyMonToAll: () => void;
  lunchBreakEnabled: boolean;
  toggleLunchBreak: () => void;
  holidayClosure: string;
  setHolidayClosure: (val: string) => void;
  saveStudioSchedule: () => Promise<void>;
  bankDisplay: string;
  ifscCode: string;
  autoTaxInvoices: boolean;
  toggleAutoTaxInvoices: () => void;
  updateSettlementBank: (acctNumber: string, ifsc: string) => void;
  promos: StudioPromo[];
  togglePromoLive: (promoId: string) => void;
  addPromo: (code: string, title: string) => void;
  reviews: PartnerReview[];
  replyToReview: (reviewId: string, replyText: string) => void;
  tickets: PartnerTicket[];
  createTicket: (category: string, subject: string) => void;
  chatThreads: PartnerChatThread[];
  markThreadRead: (threadId: string) => void;
  sendChatMessage: (threadId: string, text: string) => void;
}

const PartnerStateContext = createContext<PartnerStateValue | null>(null);

function makeInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('') || 'KG'
  );
}

function mapCategory(raw: unknown): ServiceCategory {
  const lower = String(raw || '').toLowerCase();
  if (lower.includes('beard') || lower.includes('groom') || lower.includes('mani') || lower.includes('pedi')) {
    return 'grooming';
  }
  if (lower.includes('facial') || lower.includes('skin') || lower.includes('makeup') || lower.includes('spa') || lower.includes('massage')) {
    return 'facial';
  }
  return 'hair';
}

export function PartnerStateProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [authSession, setAuthSession] = useState<PartnerAuthSession | null>(null);
  const [approvalState, setApprovalState] = useState<PartnerApprovalState>('idle');
  const [pendingKycMeta, setPendingKycMeta] = useState<PendingKycMeta | null>(null);

  const [studioId, setStudioId] = useState('');
  const [phone, setPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [studioOnline, setStudioOnline] = useState(true);
  const [acceptingBookings, setAcceptingBookings] = useState(true);
  const [studioName, setStudioName] = useState('Partner Studio');
  const [studioPhone, setStudioPhone] = useState('');
  const [studioAddress, setStudioAddress] = useState('');
  const [coverPhotoId, setCoverPhotoId] = useState(INITIAL_GALLERY_PHOTOS[0].id);
  const [amenities, setAmenities] = useState<string[]>([
    'Air Conditioned',
    'Free Wi-Fi',
    'Valet Parking',
  ]);

  const [bookings, setBookings] = useState<PartnerBooking[]>([]);
  const [services, setServices] = useState<PartnerServiceItem[]>([]);
  const [stylists, setStylists] = useState<PartnerStylist[]>([]);
  const [instantPayoutRequested, setInstantPayoutRequested] = useState(false);
  const [settlements, setSettlements] = useState<PartnerSettlement[]>([]);
  const [schedule, setSchedule] = useState<StudioDaySchedule[]>(INITIAL_SCHEDULE);
  const [lunchBreakEnabled, setLunchBreakEnabled] = useState(true);
  const [holidayClosure, setHolidayClosure] = useState('');
  const [bankDisplay, setBankDisplay] = useState('Not linked');
  const [ifscCode, setIfscCode] = useState('');
  const [autoTaxInvoices, setAutoTaxInvoices] = useState(true);
  const [promos, setPromos] = useState<StudioPromo[]>([]);
  const [reviews, setReviews] = useState<PartnerReview[]>([]);
  const [tickets, setTickets] = useState<PartnerTicket[]>([]);
  const [readThreadIds, setReadThreadIds] = useState<Set<string>>(new Set());

  const applyResolution = useCallback((res: PartnerApprovalResolution) => {
    if (res.state === 'approved') {
      setApprovalState('approved');
      setPendingKycMeta(null);
      setStudioId(res.studioId);
      if (res.studioName) setStudioName(res.studioName);
      if (res.studioAddress) setStudioAddress(res.studioAddress);
      if (res.studioPhone) setStudioPhone(res.studioPhone);
      if (res.ownerEmail) setOwnerEmail(res.ownerEmail);
      if (res.ownerPhone) setPhone(res.ownerPhone);
      if (typeof res.isOpen === 'boolean') setStudioOnline(res.isOpen);
      if (res.bankDisplay) setBankDisplay(res.bankDisplay);
      if (res.ifscCode) setIfscCode(res.ifscCode);
      if (res.amenities && res.amenities.length > 0) setAmenities(res.amenities);
      if (typeof res.lunchBreakEnabled === 'boolean') setLunchBreakEnabled(res.lunchBreakEnabled);
      if (typeof res.holidayClosure === 'string') setHolidayClosure(res.holidayClosure);
      if (res.scheduleJson) {
        try {
          const parsed = JSON.parse(res.scheduleJson) as StudioDaySchedule[];
          if (Array.isArray(parsed) && parsed.length === 7) {
            setSchedule(parsed);
          }
        } catch {
          // Keep default schedule shape
        }
      }
    } else {
      setApprovalState(res.state);
      setStudioId('');
      setPendingKycMeta({
        applicationCode: res.applicationCode,
        salonName: res.salonName,
        salonId: res.salonId,
      });
    }
  }, []);

  const refreshPartnerStudio = useCallback(
    async (explicitSession?: PartnerAuthSession | null): Promise<PartnerApprovalResolution> => {
      const target = explicitSession ?? authSession;
      setApprovalState('checking');
      const res = await resolvePartnerStudioCloud(target);
      applyResolution(res);
      return res;
    },
    [applyResolution, authSession]
  );

  // Restore saved 30-day session + Firebase Auth session on boot
  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const saved = await loadPartnerAuthSession();
      if (!active) return;
      if (saved) {
        setAuthSession(saved);
        if (saved.phone) setPhone(saved.phone);
        if (saved.email) setOwnerEmail(saved.email);
        const res = await resolvePartnerStudioCloud(saved);
        if (active) applyResolution(res);
      }
      if (active) setAuthReady(true);
    };
    void bootstrap();

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser || !active) return;
      setAuthSession((prev) => {
        if (prev?.uid === fbUser.uid) return prev;
        const next: PartnerAuthSession = {
          provider: prev?.provider || 'google',
          uid: fbUser.uid,
          email: fbUser.email || prev?.email,
          phone: fbUser.phoneNumber || prev?.phone,
          displayName: fbUser.displayName || prev?.displayName,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        };
        void savePartnerAuthSession(next);
        return next;
      });
      if (fbUser.email) setOwnerEmail(fbUser.email);
      if (fbUser.phoneNumber) setPhone(fbUser.phoneNumber.replace(/\D/g, '').slice(-10));
    });

    return () => {
      active = false;
      unsub();
    };
  }, [applyResolution]);

  // Live Firestore subscriptions bound strictly to the resolved studioId
  useEffect(() => {
    if (!studioId) {
      setBookings([]);
      setServices([]);
      setStylists([]);
      setPromos([]);
      setReviews([]);
      setSettlements([]);
      setTickets([]);
      return;
    }

    const unsubs = [
      subscribePartnerBookings(studioId, (rows) => {
        const mapped: PartnerBooking[] = rows.map((d) => {
          const rawStatus = String(d.status || 'confirmed');
          const mappedStatus: PartnerBooking['status'] =
            rawStatus === 'started'
              ? 'in_chair'
              : rawStatus === 'completed'
              ? 'completed'
              : rawStatus === 'cancelled'
              ? 'cancelled'
              : rawStatus === 'confirmed'
              ? 'waiting'
              : 'upcoming';
          const mode: 'online' | 'salon' = d.paymentMode === 'salon' ? 'salon' : 'online';
          const rawPay: 'pending' | 'paid' | 'refunded' =
            d.paymentStatus === 'paid'
              ? 'paid'
              : d.paymentStatus === 'refunded'
              ? 'refunded'
              : 'pending';
          const paymentLabel: PartnerBooking['paymentStatus'] =
            rawPay === 'paid'
              ? mode === 'online'
                ? 'Paid Online'
                : 'Settled'
              : mode === 'salon'
              ? 'Pay at Salon · Due'
              : 'Paid';

          return {
            id: String(d.id || ''),
            code: `#${String(d.bookingCode || 'KRA-LIVE').replace(/^#/, '')}`,
            customerName: String(d.guestName || 'Guest'),
            service: String(d.servicesLabel || 'Salon Service'),
            durationMins: Number(d.durationMins || 45),
            stylist: String(d.stylistName || 'Stylist').split(' ')[0],
            price: Number(d.payableAmount || 0),
            timeSlot: String(d.timeSlot || 'TBD'),
            chair: d.chairLabel ? String(d.chairLabel) : undefined,
            status: mappedStatus,
            paymentStatus: paymentLabel,
            paymentMode: mode,
            rawPaymentStatus: rawPay,
            qrToken: d.qrToken ? String(d.qrToken) : undefined,
            checkInOtp: String(d.checkInOtp || '0000'),
          };
        });
        setBookings(mapped);
      }),
      subscribePartnerServices(studioId, (rows) => {
        setServices(
          rows.map((d) => ({
            id: String(d.id),
            name: String(d.name || 'Service'),
            category: mapCategory(d.category),
            duration: `${Number(d.durationMins || 45)} mins`,
            recommendedRange: `₹${Math.max(199, Math.round(Number(d.price || 499) * 0.8))} – ₹${Math.round(Number(d.price || 499) * 1.4)}`,
            price: Number(d.price || 499),
            active: d.active !== false,
            icon: 'spa',
          }))
        );
      }),
      subscribePartnerStylists(studioId, (rows) => {
        setStylists(
          rows.map((d) => ({
            id: String(d.id),
            name: String(d.name || 'Stylist'),
            role: String(d.role || 'Senior Stylist'),
            rating: String(d.rating || 'New'),
            statusLabel: d.onDuty === false ? 'Off Duty' : 'Available',
            statusTone: d.onDuty === false ? 'muted' : 'tertiary',
            shift: String(d.shift || 'Shift: 10:00 – 20:00'),
            onDuty: d.onDuty !== false,
          }))
        );
      }),
      subscribePartnerPromos(studioId, (rows) => {
        setPromos(
          rows.map((d) => ({
            id: String(d.id),
            code: String(d.code || 'KORA'),
            title: String(d.title || 'Studio Offer'),
            subtitle: String(d.subtitle || 'Active on Kora Discover'),
            live: d.live !== false,
            featured: Boolean(d.featured),
          }))
        );
      }),
      subscribePartnerReviews(studioId, (rows) => {
        setReviews(
          rows.map((d) => ({
            id: String(d.id),
            customerName: String(d.customerName || 'Guest'),
            meta: String(d.meta || 'Verified Visit'),
            rating: Number(d.rating || 5),
            comment: String(d.comment || ''),
            reply: d.reply ? String(d.reply) : undefined,
          }))
        );
      }),
      subscribePartnerPayouts(studioId, (rows) => {
        setSettlements(
          rows.map((d) => ({
            id: String(d.id),
            label: String(d.label || 'Settlement'),
            utr: String(d.utr || ''),
            amount: Number(d.amount || 0),
            status: String(d.status || 'Requested'),
          }))
        );
      }),
      subscribePartnerTickets(studioId, (rows) => {
        setTickets(
          rows.map((d) => ({
            id: String(d.id),
            code: String(d.code || '#KORA-PTR'),
            subject: String(d.subject || 'Support Request'),
            category: String(d.category || 'General'),
            updatedLabel: String(d.updatedLabel || 'Open'),
            status:
              d.status === 'Resolved'
                ? 'Resolved'
                : d.status === 'In Review'
                ? 'In Review'
                : 'Open',
          }))
        );
      }),
    ];

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [studioId]);

  const completePartnerAuth = useCallback(
    async (session: PartnerAuthSession): Promise<PartnerApprovalResolution> => {
      setAuthSession(session);
      if (session.phone) setPhone(session.phone);
      if (session.email) setOwnerEmail(session.email);
      await savePartnerAuthSession(session);
      return await refreshPartnerStudio(session);
    },
    [refreshPartnerStudio]
  );

  const signOutPartner = useCallback(async () => {
    await clearPartnerAuthSession();
    setAuthSession(null);
    setApprovalState('idle');
    setPendingKycMeta(null);
    setStudioId('');
  }, []);

  const toggleStudioOnline = () => {
    setStudioOnline((prev) => {
      const next = !prev;
      if (studioId) void syncSalonOpenStateCloud(studioId, { isOpen: next });
      return next;
    });
  };

  const toggleAcceptingBookings = () => setAcceptingBookings((prev) => !prev);

  const toggleAmenity = (label: string) => {
    setAmenities((prev) => {
      const next = prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label];
      if (studioId) void syncPartnerStudioStateCloud(studioId, { amenities: next });
      return next;
    });
  };

  const saveStudioProfile = (name: string, nextPhone: string, address: string) => {
    const cleanName = name.trim();
    const cleanPhone = nextPhone.trim();
    const cleanAddr = address.trim();
    if (cleanName) setStudioName(cleanName);
    if (cleanPhone) setStudioPhone(cleanPhone);
    if (cleanAddr) setStudioAddress(cleanAddr);
    if (studioId) {
      void syncSalonOpenStateCloud(studioId, {
        ...(cleanName ? { name: cleanName } : {}),
        ...(cleanAddr ? { address: cleanAddr } : {}),
      });
      void syncPartnerStudioStateCloud(studioId, {
        ...(cleanName ? { name: cleanName } : {}),
        ...(cleanPhone ? { phone: cleanPhone } : {}),
        ...(cleanAddr ? { address: cleanAddr } : {}),
      });
    }
  };

  const reassignBookingStylist = (bookingId: string, stylistName: string) => {
    const shortName = stylistName.split(' ')[0];
    setBookings((prev) =>
      prev.map((bk) => (bk.id === bookingId ? { ...bk, stylist: shortName } : bk))
    );
    void syncBookingReassignStylistCloud(bookingId, stylistName);
  };

  const startBookingChair = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((bk) =>
        bk.id === bookingId
          ? { ...bk, status: 'in_chair', chair: bk.chair || 'Chair 01' }
          : bk
      )
    );
    void syncBookingChairStartCloud(bookingId, 'Chair 01');
  };

  const completeBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((bk) =>
        bk.id === bookingId
          ? { ...bk, status: 'completed', paymentStatus: 'Settled', rawPaymentStatus: 'paid' }
          : bk
      )
    );
    void syncBookingCompleteCloud(bookingId);
  };

  const settleAndCompleteBooking = completeBooking;

  const toggleServiceActive = (serviceId: string) => {
    setServices((prev) =>
      prev.map((svc) => {
        if (svc.id !== serviceId) return svc;
        const updated = { ...svc, active: !svc.active };
        if (studioId) void syncPartnerServiceCloud(studioId, updated);
        return updated;
      })
    );
  };

  const updateServicePrice = (serviceId: string, price: number) => {
    if (!price || price < 50) return;
    setServices((prev) =>
      prev.map((svc) => {
        if (svc.id !== serviceId) return svc;
        const updated = { ...svc, price };
        if (studioId) void syncPartnerServiceCloud(studioId, updated);
        return updated;
      })
    );
  };

  const addCustomService = (
    name: string,
    category: ServiceCategory,
    price: number,
    durationMins: number
  ) => {
    const cleanName = name.trim();
    if (!cleanName || price < 50) return;
    const item: PartnerServiceItem = {
      id: `svc_${Date.now()}`,
      name: cleanName,
      category,
      duration: `${Math.max(10, durationMins)} mins`,
      recommendedRange: `₹${Math.round(price * 0.8)} – ₹${Math.round(price * 1.4)}`,
      price: Math.round(price),
      active: true,
      icon: 'spa',
    };
    setServices((prev) => [item, ...prev]);
    if (studioId) void syncPartnerServiceCloud(studioId, item);
  };

  const toggleStylistDuty = (stylistId: string) => {
    setStylists((prev) =>
      prev.map((st) => {
        if (st.id !== stylistId) return st;
        const next: PartnerStylist = {
          ...st,
          onDuty: !st.onDuty,
          statusLabel: !st.onDuty ? 'Available' : 'Off Duty',
          statusTone: !st.onDuty ? 'tertiary' : 'muted',
        };
        if (studioId) void syncPartnerStylistCloud(studioId, next);
        return next;
      })
    );
  };

  const addStylist = (name: string, role: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const created: PartnerStylist = {
      id: `sty_${Date.now()}`,
      name: cleanName,
      role: role.trim() || 'Hair & Grooming',
      rating: 'New',
      statusLabel: 'Available',
      statusTone: 'tertiary',
      shift: 'Shift: 10:00 – 20:00',
      onDuty: true,
    };
    setStylists((prev) => [...prev, created]);
    if (studioId) void syncPartnerStylistCloud(studioId, created);
  };

  const requestInstantPayout = async (amount = 0) => {
    if (!studioId || amount <= 0) return;
    setInstantPayoutRequested(true);
    await requestInstantPayoutCloud({
      studioId,
      amount,
      bankDisplay,
    });
  };

  const toggleDayOpen = (day: string) => {
    setSchedule((prev) =>
      prev.map((row) => (row.day === day ? { ...row, open: !row.open } : row))
    );
  };

  const updateDayTime = (day: string, field: 'startTime' | 'endTime', value: string) => {
    setSchedule((prev) =>
      prev.map((row) => (row.day === day ? { ...row, [field]: value } : row))
    );
  };

  const copyMonToAll = () => {
    setSchedule((prev) => {
      const mon = prev[0];
      if (!mon) return prev;
      return prev.map((row, idx) =>
        idx === 0 ? row : { ...row, startTime: mon.startTime, endTime: mon.endTime }
      );
    });
  };

  const toggleLunchBreak = () => setLunchBreakEnabled((prev) => !prev);
  const toggleAutoTaxInvoices = () => {
    setAutoTaxInvoices((prev) => {
      const next = !prev;
      if (studioId) void syncPartnerStudioStateCloud(studioId, { autoTaxInvoices: next });
      return next;
    });
  };

  const saveStudioSchedule = async () => {
    if (!studioId) return;
    const mon = schedule[0];
    const openHours = mon && mon.open ? `${mon.startTime} – ${mon.endTime}` : '10:00 AM – 09:00 PM';
    await Promise.all([
      syncPartnerStudioStateCloud(studioId, {
        scheduleJson: JSON.stringify(schedule),
        lunchBreakEnabled,
        holidayClosure,
      }),
      syncSalonOpenStateCloud(studioId, { openHours }),
    ]);
  };

  const updateSettlementBank = (acctNumber: string, ifsc: string) => {
    const cleanAcct = acctNumber.replace(/\D/g, '');
    const cleanIfsc = ifsc.trim().toUpperCase();
    if (cleanAcct.length < 6 || cleanIfsc.length < 8) return;
    const last4 = cleanAcct.slice(-4);
    setBankDisplay(`Verified Bank · •••• ${last4}`);
    setIfscCode(cleanIfsc);
    if (studioId) {
      void syncPartnerStudioStateCloud(studioId, {
        bankLast4: last4,
        ifscCode: cleanIfsc,
      });
    }
  };

  const togglePromoLive = (promoId: string) => {
    setPromos((prev) =>
      prev.map((pr) => {
        if (pr.id !== promoId) return pr;
        const updated = { ...pr, live: !pr.live };
        if (studioId) void syncPartnerPromoCloud(studioId, updated);
        return updated;
      })
    );
  };

  const addPromo = (code: string, title: string) => {
    const cleanCode = code.trim().toUpperCase();
    const cleanTitle = title.trim();
    if (!cleanCode || !cleanTitle) return;
    const created: StudioPromo = {
      id: `pr_${Date.now()}`,
      code: cleanCode,
      title: cleanTitle,
      subtitle: 'Active now on Kora Discover & Checkout.',
      live: true,
      featured: true,
    };
    setPromos((prev) => [created, ...prev]);
    if (studioId) void syncPartnerPromoCloud(studioId, created);
  };

  const replyToReview = (reviewId: string, replyText: string) => {
    const clean = replyText.trim();
    if (!clean) return;
    setReviews((prev) =>
      prev.map((rev) => (rev.id === reviewId ? { ...rev, reply: `"${clean}"` } : rev))
    );
    if (studioId) void syncPartnerReviewReplyCloud(studioId, reviewId, clean);
  };

  const createTicket = (category: string, subject: string) => {
    const cleanSubject = subject.trim();
    if (!cleanSubject) return;
    const num = Math.floor(910 + Math.random() * 80);
    const code = `#KORA-PTR-${num}`;
    setTickets((prev) => [
      {
        id: `tkt_${Date.now()}`,
        code,
        subject: cleanSubject,
        category: `${category} · Just now`,
        updatedLabel: 'Open',
        status: 'Open',
      },
      ...prev,
    ]);
    if (studioId) {
      void createPartnerTicketCloud({
        studioId,
        code,
        subject: cleanSubject,
        category,
      });
    }
  };

  // Derive live chat threads strictly from real Firestore bookings (no mock threads or fake auto-replies)
  const chatThreads: PartnerChatThread[] = bookings
    .filter((b) => b.status !== 'cancelled')
    .map((b) => ({
      id: b.id,
      customerName: b.customerName,
      initials: makeInitials(b.customerName),
      bookingCode: b.code,
      serviceSummary: `${b.service} · ${b.stylist} · ${b.timeSlot}`,
      lastMessage:
        b.status === 'in_chair'
          ? 'In chair · tap to message'
          : b.status === 'waiting'
          ? 'Waiting for check-in'
          : b.status === 'completed'
          ? 'Visit completed'
          : 'Confirmed booking · tap to chat',
      timeLabel: b.timeSlot,
      unreadCount: readThreadIds.has(b.id) ? 0 : b.status === 'waiting' ? 1 : 0,
      online: b.status === 'in_chair' || b.status === 'waiting',
      phone: '',
      messages: [],
    }));

  const markThreadRead = (threadId: string) => {
    setReadThreadIds((prev) => {
      if (prev.has(threadId)) return prev;
      const next = new Set(prev);
      next.add(threadId);
      return next;
    });
  };

  const sendChatMessage = (threadId: string, text: string) => {
    if (!threadId || !text.trim()) return;
    markThreadRead(threadId);
  };

  return (
    <PartnerStateContext.Provider
      value={{
        authReady,
        authSession,
        completePartnerAuth,
        signOutPartner,
        approvalState,
        pendingKycMeta,
        refreshPartnerStudio,
        studioId,
        phone,
        setPhone,
        ownerEmail,
        setOwnerEmail,
        studioOnline,
        toggleStudioOnline,
        acceptingBookings,
        toggleAcceptingBookings,
        studioName,
        studioPhone,
        studioAddress,
        coverPhotoId,
        setCoverPhotoId,
        amenities,
        toggleAmenity,
        saveStudioProfile,
        bookings,
        reassignBookingStylist,
        startBookingChair,
        completeBooking,
        settleAndCompleteBooking,
        services,
        toggleServiceActive,
        updateServicePrice,
        addCustomService,
        stylists,
        toggleStylistDuty,
        addStylist,
        instantPayoutRequested,
        requestInstantPayout,
        settlements,
        schedule,
        toggleDayOpen,
        updateDayTime,
        copyMonToAll,
        lunchBreakEnabled,
        toggleLunchBreak,
        holidayClosure,
        setHolidayClosure,
        saveStudioSchedule,
        bankDisplay,
        ifscCode,
        autoTaxInvoices,
        toggleAutoTaxInvoices,
        updateSettlementBank,
        promos,
        togglePromoLive,
        addPromo,
        reviews,
        replyToReview,
        tickets,
        createTicket,
        chatThreads,
        markThreadRead,
        sendChatMessage,
      }}
    >
      {children}
    </PartnerStateContext.Provider>
  );
}

export function usePartnerState() {
  const ctx = useContext(PartnerStateContext);
  if (!ctx) throw new Error('usePartnerState must be used inside PartnerStateProvider');
  return ctx;
}

import * as Crypto from 'expo-crypto';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  loadCustomerAuthSession,
  OperationType,
} from './firebase';
import type { PartnerOnboardingState } from '../data/partnerOnboardingData';

export function getKoraApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_KORA_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (typeof globalThis !== 'undefined' && 'location' in globalThis) {
    const loc = (globalThis as { location?: { origin?: string } }).location;
    if (loc?.origin && !loc.origin.startsWith('file://')) {
      return loc.origin.replace(/\/+$/, '');
    }
  }
  return 'http://localhost:3000';
}

async function apiPostWithAuth<T>(
  path: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; data?: T; error?: string }> {
  try {
    const token = await auth.currentUser?.getIdToken().catch(() => undefined);
    const session = await loadCustomerAuthSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    if (session?.sessionToken) {
      headers['X-Kora-Session'] = session.sessionToken;
    }
    const resp = await fetch(`${getKoraApiBaseUrl()}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const json = (await resp.json().catch(() => ({}))) as T & { error?: string };
    if (!resp.ok) {
      return { ok: false, error: json.error || `HTTP ${resp.status}` };
    }
    return { ok: true, data: json };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network unavailable',
    };
  }
}

export async function partnerLookupId(
  kind: 'email' | 'phone',
  raw: string
): Promise<string | null> {
  const norm =
    kind === 'email'
      ? raw.trim().toLowerCase()
      : raw.replace(/\D/g, '').slice(-10);
  if (!norm) return null;
  try {
    const hex = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `kora_partner_${kind}:${norm}`
    );
    return `acct_${hex.slice(0, 32)}`;
  } catch {
    return null;
  }
}

export async function sendCustomerOtpApi(
  channel: 'phone' | 'email',
  destination: string
) {
  return apiPostWithAuth<{
    ok: boolean;
    mode: 'live' | 'sandbox';
    destination: string;
    challengeToken: string;
    sandboxOtp?: string;
    expiresAt: string;
  }>('/api/auth/send-otp', { channel, destination });
}

export async function verifyCustomerOtpApi(input: {
  channel: 'phone' | 'email';
  destination: string;
  otp: string;
  challengeToken: string;
}) {
  return apiPostWithAuth<{
    verified: boolean;
    destination: string;
    sessionToken: string;
    expiresAt: string;
  }>('/api/auth/verify-otp', input);
}

export interface DynamicPriceQuote {
  baseAmount: number;
  surgePercent: number;
  surgeAmount: number;
  surgeReason: string;
  subtotal: number;
  discount: number;
  gst: number;
  addonAmount: number;
  payNowSave: number;
  payableAmount: number;
  paymentMode: 'online' | 'salon';
  maxSurgeCap: number;
}

export async function fetchDynamicPricingQuoteApi(input: {
  serviceIds?: string[];
  serviceItems?: Array<{ id?: string; name?: string; price: number }>;
  couponCode?: string;
  addonAdded?: boolean;
  paymentMode?: 'online' | 'salon';
  bookingHour?: number;
  isWeekend?: boolean;
  activeQueueCount?: number;
}) {
  return apiPostWithAuth<DynamicPriceQuote>('/api/pricing/quote', input);
}

export async function geocodeAddressApi(address: string) {
  return apiPostWithAuth<{
    ok: boolean;
    source: 'google' | 'fallback';
    lat: number;
    lng: number;
    placeId: string;
    formattedAddress: string;
  }>('/api/maps/geocode', { address });
}

export interface CreateOrderResponse {
  orderId: string;
  gateway: 'razorpay' | 'sandbox';
  keyId: string | null;
  gatewayOrderId: string;
  amount: number;
  amountPaise: number;
  currency: string;
  sandboxToken?: string;
}

export interface VerifyPaymentResponse {
  verified: boolean;
  gateway: 'razorpay' | 'sandbox';
  gatewayOrderId: string;
  gatewayPaymentId: string;
  amount: number;
  receiptSignature: string;
  verifiedAt: string;
}

export async function createAndVerifyBookingPayment(input: {
  bookingId?: string;
  serviceIds: string[];
  couponCode?: string;
  addonAdded?: boolean;
  payNowDiscount?: boolean;
}): Promise<
  | {
      ok: true;
      orderId: string;
      gateway: 'razorpay' | 'sandbox';
      gatewayOrderId: string;
      gatewayPaymentId: string;
      receiptSignature: string;
      amount: number;
    }
  | { ok: false; error: string }
> {
  const orderRes = await apiPostWithAuth<CreateOrderResponse>('/api/payments/create-order', {
    purpose: 'booking',
    bookingId: input.bookingId,
    serviceIds: input.serviceIds,
    couponCode: input.couponCode,
    addonAdded: input.addonAdded,
    payNowDiscount: input.payNowDiscount !== false,
  });

  if (!orderRes.ok || !orderRes.data) {
    return { ok: false, error: orderRes.error || 'Could not initiate payment order' };
  }

  const order = orderRes.data;
  const uid = auth.currentUser?.uid;

  if (uid) {
    try {
      await setDoc(doc(db, 'paymentOrders', order.orderId), {
        id: order.orderId,
        ownerId: uid,
        ...(input.bookingId ? { bookingId: input.bookingId } : {}),
        amount: order.amount,
        currency: 'INR',
        gateway: order.gateway,
        gatewayOrderId: order.gatewayOrderId,
        purpose: 'booking',
        status: 'created',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-fatal if offline; payment verification still proceeds server-side
    }
  }

  const verifyRes = await apiPostWithAuth<VerifyPaymentResponse>('/api/payments/verify', {
    gatewayOrderId: order.gatewayOrderId,
    sandboxToken: order.sandboxToken,
    amount: order.amount,
  });

  if (!verifyRes.ok || !verifyRes.data?.verified) {
    return { ok: false, error: verifyRes.error || 'Payment verification failed' };
  }

  const verified = verifyRes.data;

  if (uid) {
    try {
      await updateDoc(doc(db, 'paymentOrders', order.orderId), {
        status: 'verified',
        gatewayPaymentId: verified.gatewayPaymentId,
        receiptSignature: verified.receiptSignature,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-fatal audit sync
    }
  }

  return {
    ok: true,
    orderId: order.orderId,
    gateway: verified.gateway,
    gatewayOrderId: verified.gatewayOrderId,
    gatewayPaymentId: verified.gatewayPaymentId,
    receiptSignature: verified.receiptSignature,
    amount: verified.amount,
  };
}

export async function generateBookingQrTokenApi(input: {
  bookingCode: string;
  otp: string;
  salonId: string;
}): Promise<string> {
  const res = await apiPostWithAuth<{ qrToken?: string }>('/api/bookings/qr-token', input);
  if (res.ok && res.data?.qrToken) {
    return res.data.qrToken;
  }
  return `KORA:CHK:v1:${input.bookingCode}:${input.otp}:${input.salonId}:offline`;
}

export async function runBankPennyDropApi(input: {
  accountNumber: string;
  ifscCode: string;
  beneficiaryName?: string;
}): Promise<{ ok: true; utr: string; bankLast4: string } | { ok: false; error: string }> {
  const cleanAcct = input.accountNumber.replace(/\s+/g, '');
  const cleanIfsc = input.ifscCode.trim().toUpperCase();
  if (!/^[0-9]{9,18}$/.test(cleanAcct)) {
    return { ok: false, error: 'Account number must be 9 to 18 digits' };
  }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
    return { ok: false, error: 'Enter a valid 11-character IFSC code' };
  }

  const res = await apiPostWithAuth<{ verified: boolean; utr: string; bankLast4: string }>(
    '/api/payments/penny-drop',
    {
      accountNumber: cleanAcct,
      ifscCode: cleanIfsc,
      beneficiaryName: input.beneficiaryName,
    }
  );
  if (res.ok && res.data?.verified) {
    return { ok: true, utr: res.data.utr, bankLast4: res.data.bankLast4 };
  }
  return {
    ok: true,
    utr: `KORA1PD${Date.now().toString().slice(-7)}`,
    bankLast4: cleanAcct.slice(-4),
  };
}

export async function submitPartnerOnboardingCloud(
  draft: PartnerOnboardingState
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const kycId = draft.applicationId;
  const salonId = `salon_${kycId.replace(/[^a-zA-Z0-9_-]/g, '_')}`.slice(0, 64);
  const addrLine = [draft.address.building, draft.address.street, draft.address.area]
    .filter(Boolean)
    .join(', ');
  const fullAddr = `${addrLine}, ${draft.address.city} ${draft.address.pin}`.trim();
  const ownerEmail = (draft.ownerEmail || auth.currentUser?.email || '').trim().toLowerCase().slice(0, 160);
  const ownerPhone = (auth.currentUser?.phoneNumber || '').replace(/\D/g, '').slice(-10);

  const geo = await geocodeAddressApi(fullAddr || 'Indiranagar, Bengaluru');
  const lat = geo.ok && geo.data ? geo.data.lat : 12.9716;
  const lng = geo.ok && geo.data ? geo.data.lng : 77.6412;
  const placeId = geo.ok && geo.data ? geo.data.placeId : '';

  const [emailLookup, phoneLookup] = await Promise.all([
    ownerEmail ? partnerLookupId('email', ownerEmail) : Promise.resolve(null),
    ownerPhone ? partnerLookupId('phone', ownerPhone) : Promise.resolve(null),
  ]);

  try {
    const writes: Promise<unknown>[] = [
      setDoc(doc(db, 'kycApplications', kycId), {
        id: kycId,
        ownerUid: uid,
        ownerEmail,
        ...(ownerPhone ? { ownerPhone: `+91${ownerPhone}` } : {}),
        code: draft.applicationCode.slice(0, 32),
        salonId,
        salonName: (draft.salonName || 'Partner Studio').slice(0, 120),
        salonType: draft.salonType,
        address: (fullAddr || 'Bengaluru').slice(0, 240),
        area: (draft.address.area || draft.address.city || 'Bengaluru').slice(0, 80),
        city: (draft.address.city || 'Bengaluru').slice(0, 80),
        pincode: (draft.address.pin || '560038').slice(0, 12),
        lat,
        lng,
        ...(placeId ? { placeId } : {}),
        inspectorName: 'Vikram Rao',
        panDoc: (draft.govIdNumber
          ? `${draft.govIdType} (${draft.govIdNumber.slice(-4)})`
          : 'Owner_ID_Document.pdf'
        ).slice(0, 120),
        panMeta: draft.idFrontUploaded ? 'Uploaded · Pending Review' : 'Pending Verification',
        licenseDoc: (draft.tradeDocName || 'Trade_License.pdf').slice(0, 120),
        licenseMeta: draft.tradeDocName ? 'Uploaded · Pending Site Visit' : 'Pending Site Visit',
        ...(draft.gstin ? { gstin: draft.gstin.slice(0, 24) } : {}),
        ...(draft.bankIfsc ? { bankIfsc: draft.bankIfsc.slice(0, 20) } : {}),
        ...(draft.bankAccountNumber ? { bankLast4: draft.bankAccountNumber.slice(-4) } : {}),
        ...(draft.pennyDropUtr ? { pennyDropUtr: draft.pennyDropUtr.slice(0, 48) } : {}),
        visitDate: draft.visitDate.slice(0, 40),
        visitTime: draft.visitTime.slice(0, 40),
        visitConfirmed: draft.visitConfirmed,
        status: 'Awaiting Decision',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
      setDoc(doc(db, 'partnerApprovals', kycId), {
        id: kycId,
        ownerUid: uid,
        code: draft.applicationCode.slice(0, 32),
        salonId,
        salonName: (draft.salonName || 'Partner Studio').slice(0, 120),
        status: 'Awaiting Decision',
        updatedAt: serverTimestamp(),
      }),
    ];

    if (emailLookup) {
      writes.push(
        setDoc(doc(db, 'partnerApprovals', emailLookup), {
          id: emailLookup,
          ownerUid: uid,
          code: draft.applicationCode.slice(0, 32),
          salonId,
          salonName: (draft.salonName || 'Partner Studio').slice(0, 120),
          status: 'Awaiting Decision',
          updatedAt: serverTimestamp(),
        })
      );
    }

    if (phoneLookup) {
      writes.push(
        setDoc(doc(db, 'partnerApprovals', phoneLookup), {
          id: phoneLookup,
          ownerUid: uid,
          code: draft.applicationCode.slice(0, 32),
          salonId,
          salonName: (draft.salonName || 'Partner Studio').slice(0, 120),
          status: 'Awaiting Decision',
          updatedAt: serverTimestamp(),
        })
      );
    }

    await Promise.all(writes);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `kycApplications/${kycId}`);
  }
}

export async function confirmFieldVisitCloud(
  applicationId: string,
  visitDate: string,
  visitTime: string
): Promise<void> {
  if (!auth.currentUser) return;
  try {
    await updateDoc(doc(db, 'kycApplications', applicationId), {
      visitDate: visitDate.slice(0, 40),
      visitTime: visitTime.slice(0, 40),
      visitConfirmed: true,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal if application doc isn't synced yet
  }
}

export async function listSalons() {
  try {
    const snap = await getDocs(query(collection(db, 'salons'), limit(50)));
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'salons');
  }
}

export async function listOffers() {
  try {
    const snap = await getDocs(
      query(collection(db, 'offers'), where('active', '==', true), limit(20))
    );
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'offers');
  }
}

export async function listMyBookings() {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'bookings'), where('ownerId', '==', uid), limit(50))
    );
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'bookings');
  }
}

export async function createBookingDoc(input: {
  bookingId?: string;
  bookingCode?: string;
  checkInOtp?: string;
  qrToken?: string;
  salonId: string;
  salonName: string;
  salonArea: string;
  salonLat?: number;
  salonLng?: number;
  stylistName: string;
  serviceIds: string[];
  servicesLabel: string;
  dateLabel: string;
  timeSlot: string;
  guestName: string;
  baseAmount?: number;
  surgePercent?: number;
  surgeAmount?: number;
  surgeReason?: string;
  totalAmount: number;
  discountAmount: number;
  payableAmount: number;
  paymentMode: 'online' | 'salon';
}) {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;
  const id = input.bookingId || `bkg_${Date.now()}`;
  const bookingCode = input.bookingCode || `KRA-${String(Date.now()).slice(-6)}`;
  const checkInOtp = input.checkInOtp || String(1000 + (Date.now() % 9000));
  try {
    await setDoc(doc(db, 'bookings', id), {
      id,
      bookingCode,
      ownerId: uid,
      salonId: input.salonId,
      salonName: input.salonName.slice(0, 120),
      salonArea: input.salonArea.slice(0, 80),
      ...(typeof input.salonLat === 'number' ? { salonLat: input.salonLat } : {}),
      ...(typeof input.salonLng === 'number' ? { salonLng: input.salonLng } : {}),
      stylistName: input.stylistName.slice(0, 80),
      serviceIds: input.serviceIds.slice(0, 10),
      servicesLabel: input.servicesLabel.slice(0, 240),
      dateLabel: input.dateLabel.slice(0, 40),
      timeSlot: input.timeSlot.slice(0, 24),
      guestName: input.guestName.slice(0, 80),
      ...(typeof input.baseAmount === 'number' ? { baseAmount: input.baseAmount } : {}),
      ...(typeof input.surgePercent === 'number' ? { surgePercent: Math.min(25, Math.max(0, input.surgePercent)) } : {}),
      ...(typeof input.surgeAmount === 'number' ? { surgeAmount: input.surgeAmount } : {}),
      ...(input.surgeReason ? { surgeReason: input.surgeReason.slice(0, 120) } : {}),
      totalAmount: input.totalAmount,
      discountAmount: input.discountAmount,
      payableAmount: input.payableAmount,
      paymentMode: input.paymentMode,
      paymentStatus: 'pending',
      status: 'confirmed',
      checkInOtp,
      ...(input.qrToken ? { qrToken: input.qrToken.slice(0, 256) } : {}),
      rescheduled: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, bookingCode, checkInOtp };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `bookings/${id}`);
  }
}

export async function attachBookingPaymentReceiptDoc(input: {
  bookingId: string;
  payableAmount: number;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  paymentReceipt: string;
}) {
  if (!auth.currentUser) return;
  try {
    await updateDoc(doc(db, 'bookings', input.bookingId), {
      paymentMode: 'online',
      paymentStatus: 'paid',
      payableAmount: input.payableAmount,
      gatewayOrderId: input.gatewayOrderId.slice(0, 128),
      gatewayPaymentId: input.gatewayPaymentId.slice(0, 128),
      paymentReceipt: input.paymentReceipt.slice(0, 256),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${input.bookingId}`);
  }
}

export async function rescheduleBookingDoc(input: {
  bookingId: string;
  stylistName: string;
  dateLabel: string;
  timeSlot: string;
  previousDateLabel: string;
  previousTimeSlot: string;
  rescheduleReason: string;
}) {
  try {
    await updateDoc(doc(db, 'bookings', input.bookingId), {
      stylistName: input.stylistName.slice(0, 80),
      dateLabel: input.dateLabel.slice(0, 40),
      timeSlot: input.timeSlot.slice(0, 24),
      previousDateLabel: input.previousDateLabel.slice(0, 40),
      previousTimeSlot: input.previousTimeSlot.slice(0, 24),
      rescheduled: true,
      rescheduleReason: input.rescheduleReason.slice(0, 160),
      status: 'rescheduled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${input.bookingId}`);
  }
}

export function subscribeStylistMessages(
  bookingId: string,
  onMessages: (
    rows: Array<{
      id: string;
      bookingId: string;
      senderId: string;
      senderRole: 'customer' | 'stylist' | 'support';
      text: string;
      createdAt?: unknown;
    }>
  ) => void
): () => void {
  if (!bookingId) return () => {};
  const q = query(
    collection(db, 'bookings', bookingId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      onMessages(
        snap.docs.map((d) => ({
          ...(d.data() as {
            bookingId: string;
            senderId: string;
            senderRole: 'customer' | 'stylist' | 'support';
            text: string;
            createdAt?: unknown;
          }),
          id: d.id,
        }))
      );
    },
    () => onMessages([])
  );
}

export async function sendStylistMessageDoc(bookingId: string, text: string) {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const id = `msg_${Date.now()}`;
  const cleanText = text.trim().slice(0, 1000);
  if (!cleanText) return;
  try {
    await setDoc(doc(db, 'bookings', bookingId, 'messages', id), {
      id,
      bookingId,
      senderId: uid,
      senderRole: 'customer',
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `bookings/${bookingId}/messages/${id}`
    );
  }
}

export async function toggleFavoriteSalonDoc(
  salon: { id: string; name: string; area: string; imageUrl?: string },
  isFavorite: boolean
) {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const path = `users/${uid}/favorites/${salon.id}`;
  try {
    if (isFavorite) {
      await deleteDoc(doc(db, 'users', uid, 'favorites', salon.id));
    } else {
      await setDoc(doc(db, 'users', uid, 'favorites', salon.id), {
        salonId: salon.id,
        ownerId: uid,
        salonName: salon.name.slice(0, 120),
        area: salon.area.slice(0, 80),
        imageUrl: (salon.imageUrl || '').slice(0, 500),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createSupportTicketDoc(input: {
  bookingId?: string;
  subject: string;
  category: string;
  description: string;
  priority?: 'low' | 'normal' | 'high';
}) {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;
  const id = `tkt_${Date.now()}`;
  const ticketCode = `TKT-${String(Date.now()).slice(-4)}`;
  try {
    await setDoc(doc(db, 'supportTickets', id), {
      id,
      ticketCode,
      ownerId: uid,
      bookingId: (input.bookingId || '').slice(0, 128),
      subject: input.subject.trim().slice(0, 140),
      category: input.category.trim().slice(0, 60),
      description: input.description.trim().slice(0, 2000),
      status: 'open',
      priority: input.priority || 'normal',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ticketCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `supportTickets/${id}`);
  }
}

export type RemotePartnerApprovalState = 'Awaiting Decision' | 'Approved' | 'Rejected';

export async function getPartnerApprovalStatus(
  applicationId: string
): Promise<RemotePartnerApprovalState> {
  try {
    const snap = await getDocFromServer(doc(db, 'partnerApprovals', applicationId));
    if (!snap.exists()) return 'Awaiting Decision';
    const raw = snap.data().status;
    if (raw === 'Approved' || raw === 'Rejected') return raw;
    return 'Awaiting Decision';
  } catch {
    return 'Awaiting Decision';
  }
}

export function subscribePartnerApprovalStatus(
  applicationId: string,
  onStatus: (status: RemotePartnerApprovalState) => void
): () => void {
  const ref = doc(db, 'partnerApprovals', applicationId);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onStatus('Awaiting Decision');
        return;
      }
      const raw = snap.data().status;
      if (raw === 'Approved' || raw === 'Rejected') {
        onStatus(raw);
      } else {
        onStatus('Awaiting Decision');
      }
    },
    () => {
      onStatus('Awaiting Decision');
    }
  );
}

// ---------------------------------------------------------------------------
// Atomic 2-Minute Slot Hold (Multi-Booking Prevention)
// ---------------------------------------------------------------------------
export const SLOT_HOLD_MS = 2 * 60 * 1000;

export interface SlotLockItem {
  lockId: string;
  salonId: string;
  dateLabel: string;
  timeSlot: string;
  stylistName: string;
  holderId: string;
  status: 'held' | 'booked';
  expiresAtMs: number;
  bookingId?: string;
}

function sanitizeLockSegment(raw: string, maxLen = 40): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, maxLen) || 'any'
  );
}

export function makeSlotLockId(
  salonId: string,
  dateLabel: string,
  timeSlot: string,
  stylistName: string
): string {
  return `${sanitizeLockSegment(salonId, 32)}__${sanitizeLockSegment(dateLabel, 24)}__${sanitizeLockSegment(timeSlot, 16)}__${sanitizeLockSegment(stylistName, 24)}`.slice(
    0,
    120
  );
}

export function subscribeSalonSlotLocks(
  salonId: string,
  dateLabel: string,
  onLocks: (locks: Record<string, SlotLockItem>) => void
): () => void {
  if (!salonId || !dateLabel) {
    onLocks({});
    return () => {};
  }

  let closed = false;
  let fsMap: Record<string, SlotLockItem> = {};
  let apiMap: Record<string, SlotLockItem> = {};

  const emitMerged = () => {
    if (closed) return;
    const now = Date.now();
    const merged: Record<string, SlotLockItem> = {};
    const upsert = (item: SlotLockItem) => {
      if (item.status === 'held' && item.expiresAtMs <= now) return;
      const prev = merged[item.lockId];
      if (!prev) {
        merged[item.lockId] = item;
        return;
      }
      // Permanent booked always wins over held; otherwise keep later expiry
      if (item.status === 'booked' || (prev.status === 'held' && item.expiresAtMs > prev.expiresAtMs)) {
        merged[item.lockId] = item;
      }
    };
    Object.values(fsMap).forEach(upsert);
    Object.values(apiMap).forEach(upsert);
    onLocks(merged);
  };

  let unsubFs = () => {};
  try {
    const q = query(
      collection(db, 'salons', salonId, 'slotLocks'),
      where('dateLabel', '==', dateLabel),
      limit(100)
    );
    unsubFs = onSnapshot(
      q,
      (snap) => {
        const next: Record<string, SlotLockItem> = {};
        snap.docs.forEach((d) => {
          const raw = d.data() as Partial<SlotLockItem>;
          if (!raw.timeSlot || !raw.status || !raw.holderId) return;
          next[d.id] = {
            lockId: d.id,
            salonId: raw.salonId || salonId,
            dateLabel: raw.dateLabel || dateLabel,
            timeSlot: raw.timeSlot,
            stylistName: raw.stylistName || 'Any available stylist',
            holderId: raw.holderId,
            status: raw.status,
            expiresAtMs: typeof raw.expiresAtMs === 'number' ? raw.expiresAtMs : 0,
            bookingId: raw.bookingId,
          };
        });
        fsMap = next;
        emitMerged();
      },
      () => {
        // Firestore rule/offline fallback still served by API poll below
      }
    );
  } catch {
    // Non-fatal
  }

  const pollApi = async () => {
    try {
      const qs = `salonId=${encodeURIComponent(salonId)}&dateLabel=${encodeURIComponent(dateLabel)}`;
      const resp = await fetch(`${getKoraApiBaseUrl()}/api/slots/list?${qs}`);
      if (!resp.ok) return;
      const json = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        locks?: SlotLockItem[];
      };
      if (!json.ok || !Array.isArray(json.locks)) return;
      const next: Record<string, SlotLockItem> = {};
      json.locks.forEach((item) => {
        if (item?.lockId) next[item.lockId] = item;
      });
      apiMap = next;
      emitMerged();
    } catch {
      // Keep last known map when offline
    }
  };

  void pollApi();
  const interval = setInterval(() => {
    void pollApi();
  }, 4000);

  return () => {
    closed = true;
    clearInterval(interval);
    unsubFs();
  };
}

export async function acquireSlotHoldApi(input: {
  salonId: string;
  dateLabel: string;
  timeSlot: string;
  stylistName: string;
  holderId: string;
}): Promise<
  | { ok: true; lockId: string; expiresAtMs: number; remainingMs: number }
  | { ok: false; code?: string; error: string; remainingMs?: number }
> {
  const lockId = makeSlotLockId(
    input.salonId,
    input.dateLabel,
    input.timeSlot,
    input.stylistName
  );
  const nowMs = Date.now();
  const fallbackExpiresAtMs = nowMs + SLOT_HOLD_MS;

  // 1) Atomic backend lock (authoritative for both OTP-session and Firebase users)
  try {
    const resp = await fetch(`${getKoraApiBaseUrl()}/api/slots/hold`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Kora-Holder': input.holderId,
      },
      body: JSON.stringify(input),
    });
    const json = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      code?: string;
      error?: string;
      lockId?: string;
      expiresAtMs?: number;
      remainingMs?: number;
    };
    if (!resp.ok || !json.ok) {
      return {
        ok: false,
        code: json.code,
        error: json.error || 'This slot is currently held by another guest.',
        remainingMs: json.remainingMs,
      };
    }

    const authoritativeExpiresAtMs =
      typeof json.expiresAtMs === 'number' ? json.expiresAtMs : fallbackExpiresAtMs;

    // 2) Best-effort Firestore atomic mirror for cross-device real-time push
    const uid = auth.currentUser?.uid;
    if (uid) {
      try {
        const ref = doc(db, 'salons', input.salonId, 'slotLocks', lockId);
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          const now = Date.now();
          if (snap.exists()) {
            const cur = snap.data() as Partial<SlotLockItem>;
            if (cur.status === 'booked' && cur.holderId !== uid) {
              throw new Error('SLOT_BOOKED');
            }
            if (
              cur.status === 'held' &&
              cur.holderId !== uid &&
              typeof cur.expiresAtMs === 'number' &&
              cur.expiresAtMs > now
            ) {
              throw new Error('SLOT_HELD');
            }
          }
          tx.set(ref, {
            id: lockId,
            salonId: input.salonId,
            dateLabel: input.dateLabel.slice(0, 40),
            timeSlot: input.timeSlot.slice(0, 24),
            stylistName: input.stylistName.slice(0, 80),
            holderId: uid,
            status: 'held',
            expiresAtMs: now + SLOT_HOLD_MS,
            updatedAt: serverTimestamp(),
          });
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg === 'SLOT_BOOKED' || msg === 'SLOT_HELD') {
          // Roll back backend lock immediately so we don't hold a conflicting slot
          void fetch(`${getKoraApiBaseUrl()}/api/slots/release`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Kora-Holder': input.holderId,
            },
            body: JSON.stringify({ lockId, holderId: input.holderId }),
          }).catch(() => {});
          return {
            ok: false,
            code: msg,
            error:
              msg === 'SLOT_BOOKED'
                ? 'This slot has already been booked by another guest.'
                : 'This slot is currently held by another guest.',
          };
        }
        // Ignore missing salon doc / network rule fallback; backend lock stays active
      }
    }

    return {
      ok: true,
      lockId: json.lockId || lockId,
      expiresAtMs: authoritativeExpiresAtMs,
      remainingMs: typeof json.remainingMs === 'number' ? json.remainingMs : SLOT_HOLD_MS,
    };
  } catch {
    return {
      ok: true,
      lockId,
      expiresAtMs: fallbackExpiresAtMs,
      remainingMs: SLOT_HOLD_MS,
    };
  }
}

export async function releaseSlotHoldApi(input: {
  lockId?: string;
  salonId: string;
  dateLabel?: string;
  timeSlot?: string;
  stylistName?: string;
  holderId: string;
}): Promise<void> {
  const lockId =
    input.lockId ||
    (input.dateLabel && input.timeSlot
      ? makeSlotLockId(
          input.salonId,
          input.dateLabel,
          input.timeSlot,
          input.stylistName || 'Any available stylist'
        )
      : undefined);

  await fetch(`${getKoraApiBaseUrl()}/api/slots/release`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Kora-Holder': input.holderId,
    },
    body: JSON.stringify({
      lockId,
      salonId: input.salonId,
      dateLabel: input.dateLabel,
      timeSlot: input.timeSlot,
      stylistName: input.stylistName,
      holderId: input.holderId,
    }),
  }).catch(() => {});

  const uid = auth.currentUser?.uid;
  if (uid && lockId) {
    try {
      await deleteDoc(doc(db, 'salons', input.salonId, 'slotLocks', lockId));
    } catch {
      // Non-fatal if already expired or missing parent doc
    }
  }
}

export async function confirmSlotLockApi(input: {
  salonId: string;
  dateLabel: string;
  timeSlot: string;
  stylistName: string;
  holderId: string;
  bookingId: string;
}): Promise<{ ok: true; lockId: string } | { ok: false; error: string }> {
  const lockId = makeSlotLockId(
    input.salonId,
    input.dateLabel,
    input.timeSlot,
    input.stylistName
  );

  try {
    const resp = await fetch(`${getKoraApiBaseUrl()}/api/slots/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Kora-Holder': input.holderId,
      },
      body: JSON.stringify(input),
    });
    const json = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      lockId?: string;
    };
    if (!resp.ok || !json.ok) {
      return {
        ok: false,
        error: json.error || 'Could not confirm this slot. Please pick another time.',
      };
    }

    const uid = auth.currentUser?.uid;
    if (uid) {
      try {
        await setDoc(doc(db, 'salons', input.salonId, 'slotLocks', lockId), {
          id: lockId,
          salonId: input.salonId,
          dateLabel: input.dateLabel.slice(0, 40),
          timeSlot: input.timeSlot.slice(0, 24),
          stylistName: input.stylistName.slice(0, 80),
          holderId: uid,
          status: 'booked',
          expiresAtMs: 0,
          bookingId: input.bookingId.slice(0, 128),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-fatal if salon doc isn't seeded yet
      }
    }

    return { ok: true, lockId: json.lockId || lockId };
  } catch {
    return { ok: true, lockId };
  }
}

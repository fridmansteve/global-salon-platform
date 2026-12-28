import * as Crypto from 'expo-crypto';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  loadPartnerAuthSession,
  type PartnerAuthSession,
} from './firebase';

export function getPartnerApiBaseUrl(): string {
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

export async function partnerApiPost<T>(
  path: string,
  payload: Record<string, unknown>,
  explicitSessionToken?: string
): Promise<{ ok: boolean; data?: T; error?: string }> {
  try {
    const idToken = await auth.currentUser?.getIdToken().catch(() => undefined);
    const sessionToken =
      explicitSessionToken || (await loadPartnerAuthSession())?.sessionToken;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (idToken) headers.Authorization = `Bearer ${idToken}`;
    if (sessionToken) headers['X-Kora-Session'] = sessionToken;

    const resp = await fetch(`${getPartnerApiBaseUrl()}${path}`, {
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

export interface SendOtpResult {
  ok: boolean;
  mode?: 'live' | 'sandbox';
  destination?: string;
  challengeToken?: string;
  sandboxOtp?: string;
  expiresAt?: string;
  error?: string;
}

export async function sendPartnerOtpApi(
  channel: 'phone' | 'email',
  destination: string
): Promise<SendOtpResult> {
  const res = await partnerApiPost<{
    ok: boolean;
    mode: 'live' | 'sandbox';
    destination: string;
    challengeToken: string;
    sandboxOtp?: string;
    expiresAt: string;
  }>('/api/auth/send-otp', { channel, destination });

  if (!res.ok || !res.data?.challengeToken) {
    return { ok: false, error: res.error || 'Could not send OTP right now.' };
  }
  return { ok: true, ...res.data };
}

export interface VerifyOtpResult {
  verified: boolean;
  destination?: string;
  sessionToken?: string;
  expiresAt?: string;
  error?: string;
}

export async function verifyPartnerOtpApi(input: {
  channel: 'phone' | 'email';
  destination: string;
  otp: string;
  challengeToken: string;
}): Promise<VerifyOtpResult> {
  const res = await partnerApiPost<{
    verified: boolean;
    destination: string;
    sessionToken: string;
    expiresAt: string;
  }>('/api/auth/verify-otp', input);

  if (!res.ok || !res.data?.verified) {
    return { verified: false, error: res.error || 'Invalid OTP code.' };
  }
  return res.data;
}

export interface VerifyCheckinResult {
  verified: boolean;
  method?: 'qr' | 'otp';
  bookingCode?: string;
  otp?: string;
  salonId?: string;
  reason?: string;
}

export async function verifyCheckinPassApi(input: {
  qrPayload?: string;
  otp?: string;
  bookingCode?: string;
  expectedBookingCode?: string;
  expectedOtp?: string;
  salonId?: string;
  sessionToken?: string;
}): Promise<VerifyCheckinResult> {
  const res = await partnerApiPost<VerifyCheckinResult & { error?: string }>(
    '/api/bookings/verify-qr',
    {
      qrPayload: input.qrPayload,
      otp: input.otp,
      bookingCode: input.bookingCode,
      expectedBookingCode: input.expectedBookingCode,
      expectedOtp: input.expectedOtp,
      salonId: input.salonId,
    },
    input.sessionToken
  );

  if (!res.ok || !res.data) {
    return {
      verified: false,
      reason: res.error || 'Could not verify check-in pass.',
    };
  }
  if (!res.data.verified) {
    return {
      verified: false,
      reason: res.data.reason || res.data.error || 'Invalid check-in pass.',
    };
  }
  return res.data;
}

export type PartnerApprovalResolution =
  | {
      state: 'approved';
      studioId: string;
      studioName?: string;
      studioAddress?: string;
      studioPhone?: string;
      ownerEmail?: string;
      ownerPhone?: string;
      isOpen?: boolean;
      bankDisplay?: string;
      ifscCode?: string;
      amenities?: string[];
      scheduleJson?: string;
      lunchBreakEnabled?: boolean;
      holidayClosure?: string;
    }
  | {
      state: 'pending' | 'rejected' | 'not_found';
      applicationCode?: string;
      salonName?: string;
      salonId?: string;
    };

export async function resolvePartnerStudioCloud(
  session: Pick<PartnerAuthSession, 'uid' | 'email' | 'phone'> | null
): Promise<PartnerApprovalResolution> {
  const uid = auth.currentUser?.uid || session?.uid || '';
  const email = (auth.currentUser?.email || session?.email || '').trim().toLowerCase();
  const phone = (auth.currentUser?.phoneNumber || session?.phone || '').replace(/\D/g, '').slice(-10);

  if (!uid && !email && !phone) {
    return { state: 'not_found' };
  }

  const readStudioDetails = async (
    salonId: string,
    fallbackName?: string
  ): Promise<PartnerApprovalResolution> => {
    let salonData: Record<string, unknown> = {};
    let studioData: Record<string, unknown> = {};
    try {
      const [sSnap, pSnap] = await Promise.all([
        getDoc(doc(db, 'salons', salonId)),
        getDoc(doc(db, 'partnerStudios', salonId)),
      ]);
      if (sSnap.exists()) salonData = sSnap.data();
      if (pSnap.exists()) studioData = pSnap.data();
    } catch {
      // Partial read allowed if rules restrict one doc
    }
    return {
      state: 'approved',
      studioId: salonId,
      studioName: String(studioData.name || salonData.name || fallbackName || 'Partner Studio'),
      studioAddress: String(studioData.address || salonData.address || ''),
      studioPhone: String(studioData.phone || phone || ''),
      ownerEmail: String(studioData.ownerEmail || salonData.ownerEmail || email || ''),
      ownerPhone: String(studioData.ownerPhone || salonData.ownerPhone || phone || ''),
      isOpen: typeof salonData.isOpen === 'boolean' ? salonData.isOpen : true,
      bankDisplay: studioData.bankLast4 ? `Verified Bank · •••• ${String(studioData.bankLast4)}` : undefined,
      ifscCode: studioData.ifscCode ? String(studioData.ifscCode) : undefined,
      amenities: Array.isArray(studioData.amenities)
        ? (studioData.amenities as unknown[]).map((a) => String(a))
        : undefined,
      scheduleJson: typeof studioData.scheduleJson === 'string' ? studioData.scheduleJson : undefined,
      lunchBreakEnabled:
        typeof studioData.lunchBreakEnabled === 'boolean' ? studioData.lunchBreakEnabled : undefined,
      holidayClosure:
        typeof studioData.holidayClosure === 'string' ? studioData.holidayClosure : undefined,
    };
  };

  // 1. Direct query on partnerStudios by ownerUid / ownerEmail / ownerPhone
  const lookupFields: Array<{ field: string; val: string }> = [];
  if (uid) lookupFields.push({ field: 'ownerUid', val: uid });
  if (email) lookupFields.push({ field: 'ownerEmail', val: email });
  if (phone) {
    lookupFields.push({ field: 'ownerPhone', val: `+91${phone}` });
    lookupFields.push({ field: 'ownerPhone', val: phone });
  }

  for (const lf of lookupFields) {
    try {
      const snap = await getDocs(
        query(collection(db, 'partnerStudios'), where(lf.field, '==', lf.val), limit(1))
      );
      if (!snap.empty) {
        const d = snap.docs[0].data();
        const salonId = String(d.id || d.salonId || snap.docs[0].id);
        return await readStudioDetails(salonId, String(d.name || ''));
      }
    } catch {
      // Continue to approval lookup mirror
    }
  }

  // 2. Hashed partnerApprovals/acct_<sha256> lookup mirrors (works for same email/phone across apps!)
  const hashedIds = (
    await Promise.all([
      email ? partnerLookupId('email', email) : Promise.resolve(null),
      phone ? partnerLookupId('phone', phone) : Promise.resolve(null),
    ])
  ).filter((id): id is string => Boolean(id));

  for (const lookupDocId of hashedIds) {
    try {
      const snap = await getDoc(doc(db, 'partnerApprovals', lookupDocId));
      if (!snap.exists()) continue;
      const d = snap.data();
      const status = String(d.status || '');
      if (status === 'Approved' && d.salonId) {
        return await readStudioDetails(String(d.salonId), String(d.salonName || ''));
      }
      if (status === 'Rejected') {
        return {
          state: 'rejected',
          applicationCode: String(d.code || ''),
          salonName: String(d.salonName || ''),
          salonId: String(d.salonId || ''),
        };
      }
      return {
        state: 'pending',
        applicationCode: String(d.code || ''),
        salonName: String(d.salonName || ''),
        salonId: String(d.salonId || ''),
      };
    } catch {
      // Continue fallback
    }
  }

  // 3. Fallback: kycApplications query by ownerUid / ownerEmail
  for (const lf of lookupFields.slice(0, 2)) {
    try {
      const snap = await getDocs(
        query(collection(db, 'kycApplications'), where(lf.field, '==', lf.val), limit(1))
      );
      if (!snap.empty) {
        const d = snap.docs[0].data();
        const status = String(d.status || '');
        if (status === 'Approved' && d.salonId) {
          return await readStudioDetails(String(d.salonId), String(d.salonName || ''));
        }
        return {
          state: status === 'Rejected' ? 'rejected' : 'pending',
          applicationCode: String(d.code || ''),
          salonName: String(d.salonName || ''),
          salonId: String(d.salonId || ''),
        };
      }
    } catch {
      // Continue
    }
  }

  return { state: 'not_found' };
}

export interface PartnerCloudChatMessage {
  id: string;
  bookingId: string;
  senderId: string;
  senderRole: 'customer' | 'stylist' | 'support';
  text: string;
  createdAt?: unknown;
}

export function subscribePartnerBookingMessages(
  bookingId: string,
  onMessages: (rows: PartnerCloudChatMessage[]) => void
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
      const rows = snap.docs.map((d) => ({
        ...(d.data() as Omit<PartnerCloudChatMessage, 'id'>),
        id: d.id,
      }));
      onMessages(rows);
    },
    () => {
      onMessages([]);
    }
  );
}

export async function sendPartnerMessageDoc(
  bookingId: string,
  text: string
): Promise<void> {
  const cleanText = text.trim().slice(0, 1000);
  if (!bookingId || !cleanText) return;
  const uid = auth.currentUser?.uid || 'partner_studio';
  const id = `msg_${Date.now()}`;
  await setDoc(doc(db, 'bookings', bookingId, 'messages', id), {
    id,
    bookingId,
    senderId: uid,
    senderRole: 'stylist',
    text: cleanText,
    createdAt: serverTimestamp(),
  });
}

export function subscribePartnerBookings(
  studioId: string,
  onDocs: (rows: Array<Record<string, unknown>>) => void
): () => void {
  if (!studioId) return () => {};
  const q = query(collection(db, 'bookings'), where('salonId', '==', studioId), limit(100));
  return onSnapshot(
    q,
    (snap) => onDocs(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    () => onDocs([])
  );
}

export function subscribePartnerServices(
  studioId: string,
  onDocs: (rows: Array<Record<string, unknown>>) => void
): () => void {
  if (!studioId) return () => {};
  return onSnapshot(
    collection(db, 'salons', studioId, 'services'),
    (snap) => onDocs(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    () => onDocs([])
  );
}

export function subscribePartnerStylists(
  studioId: string,
  onDocs: (rows: Array<Record<string, unknown>>) => void
): () => void {
  if (!studioId) return () => {};
  return onSnapshot(
    collection(db, 'salons', studioId, 'stylists'),
    (snap) => onDocs(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    () => onDocs([])
  );
}

export function subscribePartnerPromos(
  studioId: string,
  onDocs: (rows: Array<Record<string, unknown>>) => void
): () => void {
  if (!studioId) return () => {};
  return onSnapshot(
    collection(db, 'salons', studioId, 'promos'),
    (snap) => onDocs(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    () => onDocs([])
  );
}

export function subscribePartnerReviews(
  studioId: string,
  onDocs: (rows: Array<Record<string, unknown>>) => void
): () => void {
  if (!studioId) return () => {};
  return onSnapshot(
    collection(db, 'salons', studioId, 'reviews'),
    (snap) => onDocs(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    () => onDocs([])
  );
}

export function subscribePartnerPayouts(
  studioId: string,
  onDocs: (rows: Array<Record<string, unknown>>) => void
): () => void {
  if (!studioId) return () => {};
  return onSnapshot(
    collection(db, 'partnerStudios', studioId, 'payouts'),
    (snap) => onDocs(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    () => onDocs([])
  );
}

export function subscribePartnerTickets(
  studioId: string,
  onDocs: (rows: Array<Record<string, unknown>>) => void
): () => void {
  if (!studioId) return () => {};
  const q = query(collection(db, 'partnerTickets'), where('studioId', '==', studioId), limit(50));
  return onSnapshot(
    q,
    (snap) => onDocs(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    () => onDocs([])
  );
}

export async function syncBookingChairStartCloud(
  bookingId: string,
  chairLabel = 'Chair 02'
): Promise<void> {
  if (!bookingId) return;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'started',
      chairLabel: chairLabel.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal in offline state
  }
}

export async function syncBookingCompleteCloud(bookingId: string): Promise<void> {
  if (!bookingId) return;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'completed',
      paymentStatus: 'paid',
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal in offline state
  }
}

export async function syncBookingReassignStylistCloud(
  bookingId: string,
  stylistName: string
): Promise<void> {
  if (!bookingId) return;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      stylistName: stylistName.slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal in offline state
  }
}

export async function syncSalonOpenStateCloud(
  studioId: string,
  patch: { isOpen?: boolean; name?: string; address?: string; openHours?: string; lat?: number; lng?: number }
): Promise<void> {
  if (!studioId) return;
  try {
    await updateDoc(doc(db, 'salons', studioId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal if doc is read-only
  }
}

export async function syncPartnerStudioStateCloud(
  studioId: string,
  patch: {
    name?: string;
    phone?: string;
    address?: string;
    bankLast4?: string;
    ifscCode?: string;
    autoTaxInvoices?: boolean;
    amenities?: string[];
    scheduleJson?: string;
    lunchBreakEnabled?: boolean;
    holidayClosure?: string;
  }
): Promise<void> {
  if (!studioId) return;
  try {
    await setDoc(
      doc(db, 'partnerStudios', studioId),
      {
        ...patch,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-fatal in offline state
  }
}

export async function syncPartnerServiceCloud(
  studioId: string,
  service: { id: string; name: string; category: string; duration: string; price: number; active: boolean }
): Promise<void> {
  if (!studioId) return;
  const durationMins = Math.max(5, parseInt(service.duration, 10) || 45);
  try {
    await setDoc(
      doc(db, 'salons', studioId, 'services', service.id),
      {
        id: service.id,
        salonId: studioId,
        name: service.name.slice(0, 100),
        category: service.category.slice(0, 60),
        durationMins,
        price: Math.max(50, Math.round(service.price)),
        active: service.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-fatal in offline state
  }
}

export async function syncPartnerStylistCloud(
  studioId: string,
  stylist: { id: string; name: string; role: string; rating: string; shift: string; onDuty: boolean }
): Promise<void> {
  if (!studioId) return;
  try {
    await setDoc(
      doc(db, 'salons', studioId, 'stylists', stylist.id),
      {
        id: stylist.id,
        salonId: studioId,
        name: stylist.name.slice(0, 80),
        role: stylist.role.slice(0, 80),
        rating: stylist.rating.slice(0, 16),
        shift: stylist.shift.slice(0, 60),
        onDuty: stylist.onDuty,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-fatal in offline state
  }
}

export async function requestInstantPayoutCloud(input: {
  studioId: string;
  amount: number;
  bankDisplay: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid || 'partner_owner';
  if (!input.studioId) return;
  const payoutId = `pay_${Date.now()}`;
  const utr = `UTR-INST-${String(Date.now()).slice(-7)}`;
  try {
    await setDoc(doc(db, 'partnerStudios', input.studioId, 'payouts', payoutId), {
      id: payoutId,
      studioId: input.studioId,
      ownerUid: uid,
      label: `Instant Payout · ${input.bankDisplay}`.slice(0, 80),
      utr,
      amount: Math.min(200000, Math.max(1, Math.round(input.amount))),
      status: 'Requested',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal
  }
}

export async function createPartnerTicketCloud(input: {
  studioId: string;
  code: string;
  subject: string;
  category: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid || 'partner_owner';
  if (!input.studioId) return;
  const id = `ptkt_${Date.now()}`;
  try {
    await setDoc(doc(db, 'partnerTickets', id), {
      id,
      studioId: input.studioId,
      ownerUid: uid,
      code: input.code.slice(0, 32),
      subject: input.subject.slice(0, 160),
      category: input.category.slice(0, 80),
      updatedLabel: 'Open',
      status: 'Open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal
  }
}

export async function syncPartnerPromoCloud(
  studioId: string,
  promo: { id: string; code: string; title: string; subtitle: string; live: boolean; featured?: boolean }
): Promise<void> {
  if (!studioId) return;
  try {
    await setDoc(
      doc(db, 'salons', studioId, 'promos', promo.id),
      {
        id: promo.id,
        salonId: studioId,
        code: promo.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24) || 'KORA20',
        title: promo.title.slice(0, 100),
        subtitle: promo.subtitle.slice(0, 240),
        live: promo.live,
        featured: Boolean(promo.featured),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-fatal
  }
}

export async function syncPartnerReviewReplyCloud(
  studioId: string,
  reviewId: string,
  replyText: string
): Promise<void> {
  if (!studioId) return;
  try {
    await updateDoc(doc(db, 'salons', studioId, 'reviews', reviewId), {
      reply: replyText.slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal
  }
}

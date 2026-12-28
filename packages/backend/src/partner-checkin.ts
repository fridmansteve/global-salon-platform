/** Authenticated salon-partner check-in commands.
 * The caller must be signed in through Supabase Auth as an active salon member.
 * Authorization and state transitions are enforced by the database, not this client.
 */
export {
  verifyBookingCheckin as verifyPartnerCheckinOtp,
  verifyPartnerCheckinQrPayload,
  type VerifyBookingCheckinResult,
} from "./catalog.js";

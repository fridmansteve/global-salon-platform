import { getMobileSupabase } from "./mobile";

export async function requestPhoneOtp(phoneE164: string): Promise<void> {
  const phone = phoneE164.trim();
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    throw new Error("Enter a valid phone number in international format.");
  }

  const { error } = await getMobileSupabase().auth.signInWithOtp({
    phone,
    options: { shouldCreateUser: true },
  });

  if (error) throw new Error(error.message);
}

export async function verifyPhoneOtp(phoneE164: string, token: string): Promise<void> {
  const phone = phoneE164.trim();
  const code = token.trim();

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    throw new Error("Enter a valid phone number in international format.");
  }
  if (!/^\d{4,8}$/.test(code)) {
    throw new Error("Enter the verification code sent to your phone.");
  }

  const { error } = await getMobileSupabase().auth.verifyOtp({
    phone,
    token: code,
    type: "sms",
  });

  if (error) throw new Error(error.message);
}

export async function signOut(): Promise<void> {
  const { error } = await getMobileSupabase().auth.signOut();
  if (error) throw new Error(error.message);
}

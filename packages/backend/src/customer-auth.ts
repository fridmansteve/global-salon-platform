import { getMobileSupabase } from "./mobile";

export async function loadCustomerAuthSession() {
  const { data, error } = await getMobileSupabase().auth.getSession();
  if (error) throw new Error(error.message);
  const session = data.session;
  if (!session?.user) return null;
  return {
    userId: session.user.id,
    phone: session.user.phone ?? null,
    expiresAt: session.expires_at ?? null,
  };
}

export async function requestCustomerPhoneOtp(indianTenDigitPhone: string): Promise<void> {
  const digits = indianTenDigitPhone.replace(/\D/g, "");
  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }
  const { error } = await getMobileSupabase().auth.signInWithOtp({
    phone: `+91${digits}`,
    options: { shouldCreateUser: true },
  });
  if (error) throw new Error(error.message);
}

export async function verifyCustomerPhoneOtp(
  indianTenDigitPhone: string,
  code: string,
): Promise<void> {
  const digits = indianTenDigitPhone.replace(/\D/g, "");
  const token = code.replace(/\s/g, "");
  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }
  if (!/^\d{4,8}$/.test(token)) {
    throw new Error("Enter the verification code sent to your phone.");
  }
  const { error } = await getMobileSupabase().auth.verifyOtp({
    phone: `+91${digits}`,
    token,
    type: "sms",
  });
  if (error) throw new Error(error.message);
}

export async function signOutCustomer(): Promise<void> {
  const { error } = await getMobileSupabase().auth.signOut();
  if (error) throw new Error(error.message);
}

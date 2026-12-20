import { supabase } from "./supabase";
import { logAuthAudit } from "./authAudit";

export interface SignUpInput {
  fullName: string;
  phone: string;
  passwordHash: string;
  bloodGroup: string;
  city: string;
}

export async function signUpUser(input: SignUpInput) {
  const phone = input.phone.trim();

  const { data, error } = await supabase
    .from("users")
    .insert({
      full_name: input.fullName.trim(),
      phone,
      password_hash: input.passwordHash,
      blood_group: input.bloodGroup,
      city: input.city,
      is_verified: true,
    })
    .select("id, full_name, phone, blood_group, city, privacy_mode, two_factor_enabled, is_verified, created_at")
    .single();

  if (error) {
    await logAuthAudit({ phone, eventType: "login_failed", authMethod: "signup" });
    return { user: null, error: error.message };
  }

  await logAuthAudit({ userId: data.id, phone, eventType: "signup", authMethod: "password+otp" });
  return { user: data, error: null };
}

export async function signInUser(phoneInput: string) {
  const phone = phoneInput.trim();

  const { data, error } = await supabase
    .from("users")
    .select("id, full_name, phone, blood_group, city, privacy_mode, two_factor_enabled, is_verified, created_at")
    .eq("phone", phone)
    .maybeSingle();

  if (error || !data) {
    await logAuthAudit({ phone, eventType: "login_failed", authMethod: "password+otp" });
    return { user: null, error: error?.message ?? "Account not found for this phone number." };
  }

  await logAuthAudit({ userId: data.id, phone, eventType: "login_success", authMethod: "password+otp" });
  return { user: data, error: null };
}

export async function signOutUser(userId: string | null, phone: string) {
  await logAuthAudit({ userId, phone, eventType: "logout", authMethod: "session" });
}

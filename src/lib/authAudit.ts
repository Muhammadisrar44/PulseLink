import { supabase } from "./supabase";

export type AuthAuditEvent = "signup" | "login_success" | "login_failed" | "logout";

export async function logAuthAudit(params: {
  userId?: string | null;
  phone: string;
  eventType: AuthAuditEvent;
  authMethod?: string;
}) {
  const deviceLabel =
    typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 120) : "web";

  const { error } = await supabase.from("auth_login_audit").insert({
    user_id: params.userId ?? null,
    phone: params.phone.trim(),
    event_type: params.eventType,
    auth_method: params.authMethod ?? "password+otp",
    device_label: deviceLabel,
  });

  if (error) {
    console.warn("Auth audit log failed:", error.message);
  }
}

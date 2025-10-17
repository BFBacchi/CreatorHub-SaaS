import { Resend } from "resend";
import { getEnv } from "@/lib/env";

let resendClient: Resend | null = null;

export function getResend() {
  if (resendClient) return resendClient;
  const { RESEND_API_KEY } = getEnv();
  resendClient = new Resend(RESEND_API_KEY);
  return resendClient;
}

export async function sendWelcomeEmail(to: string, creatorName: string) {
  const resend = getResend();
  await resend.emails.send({
    from: "CreatorHub <noreply@creatorhub.app>",
    to,
    subject: `Bienvenido a ${creatorName}`,
    html: `<div style="font-family:Inter,system-ui,sans-serif;padding:24px"><h1>¡Bienvenido!</h1><p>Gracias por suscribirte a ${creatorName}.</p></div>`,
  });
}

import { Resend } from "resend";
import { getServerEnv } from "@/lib/env";

export function getEmailClient() {
  const env = getServerEnv();
  return new Resend(env.RESEND_API_KEY);
}

export async function sendEmail(to: string, subject: string, html: string) {
  const resend = getEmailClient();
  await resend.emails.send({ from: "CreatorHub <noreply@creatorhub.app>", to, subject, html });
}

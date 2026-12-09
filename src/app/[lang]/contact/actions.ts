"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { isLocale } from "@/lib/i18n/config";

export type ContactState = { status: "idle" | "success" | "error" };

const schema = z.object({
  name: z.string().trim().min(2).max(200),
  email: z.email().max(200),
  company: z.string().trim().max(200).default(""),
  phone: z.string().trim().max(50).default(""),
  message: z.string().trim().min(5).max(5000),
  privacy: z.literal("on"),
  locale: z.string(),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    company: formData.get("company") ?? "",
    phone: formData.get("phone") ?? "",
    message: formData.get("message"),
    privacy: formData.get("privacy"),
    locale: formData.get("locale"),
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) return { status: "error" };
  const { name, email, company, phone, message, locale } = parsed.data;
  const data = { name, email, company, phone, message, locale };
  await db.insert(contactMessages).values({ ...data, locale: isLocale(data.locale) ? data.locale : "en" });
  // TODO: also email the message to the sales team once SMTP details are known.
  return { status: "success" };
}

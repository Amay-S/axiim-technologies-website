"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { site } from "@content/site";
import { getService } from "@content/services";
import { contactSchema, type ContactField, type ContactState } from "@/lib/contact-schema";
import { allow } from "@/lib/rate-limit";

const fields: ContactField[] = ["name", "email", "company", "service", "message"];

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const values = Object.fromEntries(
    fields.map((f) => {
      const v = form.get(f);
      return [f, typeof v === "string" ? v.slice(0, 6000) : ""];
    }),
  ) as Record<ContactField, string>;

  // Honeypot: people never see this field. Report success so bots learn nothing.
  if (form.get("website")) return { status: "sent" };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const errors: ContactState["errors"] = {};
    for (const issue of parsed.error.issues) errors[issue.path[0] as ContactField] ??= issue.message;
    return { status: "invalid", errors, values };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allow(ip)) return { status: "limited", values };

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM || "Axiim Technologies <website@axiimtechnologies.com>";
  const to = process.env.CONTACT_TO || site.email;
  if (!key) {
    console.error(
      "\n[contact] RESEND_API_KEY is not set, so NO EMAIL WAS SENT. Add it to .env.local. See .env.example.\n",
    );
    return failed(values, "RESEND_API_KEY is not set. Copy .env.example to .env.local and add a key.");
  }

  const d = parsed.data;
  const service = getService(d.service)?.title ?? "Not sure yet";
  const resend = new Resend(key);

  try {
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: d.email,
      subject: `Website enquiry from ${d.name}${d.company ? `, ${d.company}` : ""}`.replace(/[\r\n]+/g, " "),
      text: `Name: ${d.name}\nEmail: ${d.email}\nCompany: ${d.company || "Not given"}\nService: ${service}\n\n${d.message}\n`,
    });
    if (error) throw new Error(error.message);
  } catch (e) {
    console.error("[contact] Sending failed:", e);
    return failed(values, e instanceof Error ? e.message : "Unknown error");
  }

  // The confirmation repeats nothing the visitor typed, so the form cannot be used to
  // send someone else's words to a stranger. If it fails, the enquiry has still arrived.
  try {
    const { error } = await resend.emails.send({
      from,
      to: d.email,
      replyTo: site.email,
      subject: "We have your message",
      text: `Thanks for writing to ${site.name}.\n\nA person on our team will read your message and reply within 1 business day (${site.hours}).\n\nIf it is urgent, call us on ${site.phone.label}.\n\n${site.name}\n${site.url}\n\nIf you did not contact us, you can ignore this email.\n`,
    });
    if (error) throw new Error(error.message);
  } catch (e) {
    console.error("[contact] Enquiry delivered, but the confirmation email failed:", e);
  }

  return { status: "sent" };
}

function failed(values: ContactState["values"], note: string): ContactState {
  return { status: "failed", values, ...(process.env.NODE_ENV === "development" && { devNote: note }) };
}

import { z } from "zod";
import { isServiceSlug, serviceSlugs } from "@content/services";

// Zod otherwise tests for eval, which the Content-Security-Policy blocks and reports.
z.config({ jitless: true });

export const NOT_SURE = "not-sure";

/** Checks the form in the browser. public/contact.php repeats the same rules on the server. */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(100, "Keep your name under 100 characters.")
    .regex(/^[^\r\n<>]*$/, "Remove the < and > characters from your name."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your work email so we can reply.")
    .max(200, "Keep your email under 200 characters.")
    .email("Enter an email address like name@company.com."),
  company: z
    .string()
    .trim()
    .max(150, "Keep the company name under 150 characters.")
    .regex(/^[^\r\n]*$/, "Keep the company name on one line."),
  service: z.enum([...serviceSlugs, NOT_SURE], "Choose a service, or “Not sure yet”."),
  message: z
    .string()
    .trim()
    .min(1, "Tell us a little about what you need.")
    .min(20, "Add a little more detail, at least 20 characters.")
    .max(5000, "Keep your message under 5,000 characters."),
});

export type ContactValues = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactValues;

export type ContactState = {
  status: "idle" | "sent" | "invalid" | "limited" | "failed";
  errors?: Partial<Record<ContactField, string>>;
};

export const serviceFromQuery = (search: string) => {
  const v = new URLSearchParams(search).get("service");
  return isServiceSlug(v) ? v : null;
};

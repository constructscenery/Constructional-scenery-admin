import { z } from "zod";

const destination = z.string().trim().max(254).refine(v => z.string().email().safeParse(v).success || (/^(?:\+|00)?[0-9][0-9 ()-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15), "Enter a valid telephone number or email address");


export const contactSchema = z.object({
  headline: z.string().min(1),
  bodyText: z.string().min(1),
  cta1Label: z.string().min(1),
  cta1Email: destination,
  cta2Label: z.string().min(1),
  cta2Email: destination,
});

import { z } from "zod";

const line = z.string().trim().min(1).max(300);
const award = z.object({
  organisation: line,
  category: line,
  distinction: line,
  year: z.string().trim().regex(/^\d{4}$/),
});
const production = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,100}$/),
  title: line,
  subtitle: z.string().trim().max(300),
  year: z.string().trim().max(20),
  designer: line,
  constructionCredit: line,
  imageUrl: z.string().trim().max(2048),
  imageAlt: z.string().trim().max(300),
  visible: z.boolean(),
  awards: z.array(award).max(30),
}).superRefine((p, ctx) => {
  if (p.visible && (!p.awards.length || (p.imageUrl && !p.imageAlt))) {
    ctx.addIssue({ code: "custom", message: "Published entries need at least one award and alt text for any photograph." });
  }
});

export const recognitionContentSchema = z.object({
  enabled: z.boolean(),
  eyebrow: line,
  headline: line,
  intro: z.string().trim().min(1).max(2500),
  otherHeading: line,
  gratitude: z.string().trim().min(1).max(2500),
  note: z.string().trim().min(1).max(1000),
  productions: z.array(production).max(100),
}).superRefine((value, ctx) => {
  if (new Set(value.productions.map(p => p.id)).size !== value.productions.length)
    ctx.addIssue({ code: "custom", message: "Production IDs must be unique." });
  if (value.enabled && !value.productions.some(p => p.visible))
    ctx.addIssue({ code: "custom", message: "Enable at least one reviewed production before publishing the section." });
});

export const recognitionSaveSchema = z.object({
  revision: z.number().int().nonnegative(),
  content: recognitionContentSchema,
});
export type RecognitionContent = z.infer<typeof recognitionContentSchema>;
export function publicRecognition(content: RecognitionContent): RecognitionContent | null {
  if (!content.enabled) return null;
  const productions = content.productions.filter(p => p.visible);
  return productions.length ? { ...content, productions } : null;
}

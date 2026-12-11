import { Router, Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { recognitionContentSchema, recognitionSaveSchema, publicRecognition } from "../schemas/recognition.schema";
import { defaultRecognition } from "../lib/recognitionDefaults";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const row = await prisma.recognitionSection.findUnique({ where: { id: 1 } });
    const data = row ? publicRecognition(recognitionContentSchema.parse(row.content)) : null;
    res.set("Cache-Control", "no-store").json({ success: true, data, message: "OK" });
  } catch (err) { next(err); }
});

router.get("/admin", requireAuth, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const row = await prisma.recognitionSection.findUnique({ where: { id: 1 } });
    const data = row ? { revision: row.revision, content: recognitionContentSchema.parse(row.content) } : { revision: 0, content: defaultRecognition };
    res.set("Cache-Control", "no-store").json({ success: true, data, message: "OK" });
  } catch (err) { next(err); }
});

router.put("/admin", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = recognitionSaveSchema.safeParse(req.body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      res.status(400).json({ success: false, data: null, message: issue.message + (issue.path.length ? " (" + issue.path.join(".") + ")" : "") });
      return;
    }
    const { revision, content } = parsed.data;
    // Accept only images uploaded to the existing company media library.
    const urls = [...new Set(content.productions.map(p => p.imageUrl).filter(Boolean))];
    if (urls.length) {
      const media = await prisma.mediaFile.findMany({ where: { url: { in: urls }, mimeType: { startsWith: "image/" } }, select: { url: true } });
      const allowed = new Set(media.map(m => m.url));
      if (urls.some(url => !allowed.has(url))) {
        res.status(400).json({ success: false, data: null, message: "Choose photographs from the company media library." });
        return;
      }
    }
    const json = content as Prisma.InputJsonValue;
    // Compare-and-swap prevents a stale admin tab from overwriting a newer save.
    if (revision === 0) {
      await prisma.recognitionSection.create({ data: { id: 1, revision: 1, content: json } });
    } else {
      const result = await prisma.recognitionSection.updateMany({ where: { id: 1, revision }, data: { content: json, revision: { increment: 1 } } });
      if (result.count !== 1) {
        res.status(409).json({ success: false, data: null, message: "Another admin saved changes. Reload before saving again." });
        return;
      }
    }
    res.json({ success: true, data: { revision: revision + 1, content }, message: "Recognition saved" });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      res.status(409).json({ success: false, data: null, message: "Another admin saved changes. Reload before saving again." });
      return;
    }
    next(err);
  }
});
export default router;

import { test } from "node:test";
import assert from "node:assert/strict";
import { recognitionContentSchema, recognitionSaveSchema, publicRecognition } from "./recognition.schema";
import { defaultRecognition } from "../lib/recognitionDefaults";

test("draft defaults parse and never appear publicly", () => {
  assert.equal(recognitionContentSchema.safeParse(defaultRecognition).success, true);
  assert.equal(publicRecognition(defaultRecognition), null);
});
test("only visible entries appear and retain order", () => {
  const content = structuredClone(defaultRecognition);
  content.enabled = true;
  content.productions[0].visible = true;
  content.productions[2].visible = true;
  const parsed = recognitionContentSchema.parse(content);
  assert.deepEqual(publicRecognition(parsed)?.productions.map(p => p.id), ["unavailable", "one-to-one"]);
});
test("empty published section is rejected", () => {
  assert.equal(recognitionContentSchema.safeParse({ ...defaultRecognition, enabled: true }).success, false);
});
test("incomplete hidden drafts can be saved but not published", () => {
  const content = structuredClone(defaultRecognition);
  content.productions[0].title = "";
  content.productions[0].awards = [];
  assert.equal(recognitionContentSchema.safeParse(content).success, true);
  content.productions[0].visible = true;
  assert.equal(recognitionContentSchema.safeParse(content).success, false);
});
test("photograph alt text required before publishing", () => {
  const content = structuredClone(defaultRecognition);
  content.productions[0].visible = true;
  content.productions[0].imageUrl = "https://example.com/photo.jpg";
  assert.equal(recognitionContentSchema.safeParse(content).success, false);
});
test("duplicate IDs and invalid revisions are rejected", () => {
  const content = structuredClone(defaultRecognition);
  content.productions.push(content.productions[0]);
  assert.equal(recognitionContentSchema.safeParse(content).success, false);
  assert.equal(recognitionSaveSchema.safeParse({ revision: -1, content: defaultRecognition }).success, false);
});

import type { RecognitionContent } from "../schemas/recognition.schema";

// Imported from the approved visual proof; all claims are draft, not independently verified here.
export const defaultRecognition: RecognitionContent = {
  enabled: false,
  eyebrow: "A little recognition",
  headline: "It’s nice to be recognised.",
  intro: "We’re fortunate to work alongside some incredibly talented people. From time to time, the productions we help bring to life receive recognition for their design and art direction. We’re grateful to have played a small part.",
  otherHeading: "A few more we’re proud to have worked on",
  gratitude: "A huge thank you to our exceptional team, and to the designers and productions who continue to put their trust in us. It’s a privilege to do what we do.",
  note: "Recognition shown is awarded to the productions and their creative teams.",
  productions: [
    { id: "unavailable", title: "Unavailable", subtitle: "Squarespace · Super Bowl LX", year: "2026", designer: "James Price", constructionCredit: "Construct Scenery Limited", imageUrl: "", imageAlt: "", visible: false, awards: [
      { organisation: "Cannes Lions", distinction: "Silver Lion", category: "Production Design / Art Direction", year: "2026" },
      { organisation: "ADC Awards", distinction: "Gold Cube", category: "Art Direction / Motion – Single", year: "2026" },
      { organisation: "The One Show", distinction: "Silver Pencil", category: "Craft / Art Direction", year: "2026" },
    ] },
    { id: "the-father", title: "The Father", subtitle: "Feature film", year: "2020", designer: "Peter Francis", constructionCredit: "Construct Scenery Limited", imageUrl: "", imageAlt: "", visible: false, awards: [
      { organisation: "British Film Designers Guild", distinction: "Winner", category: "Production Design — Independent Feature Film, Contemporary", year: "2021" },
      { organisation: "Academy Awards", distinction: "Nominee", category: "Production Design", year: "2021" },
      { organisation: "BAFTA", distinction: "Nominee", category: "Production Design", year: "2021" },
    ] },
    { id: "one-to-one", title: "One to One: John & Yoko", subtitle: "Documentary", year: "2024", designer: "Kevin Timon Hill", constructionCredit: "Construct Scenery Limited", imageUrl: "", imageAlt: "", visible: false, awards: [
      { organisation: "Emmy Awards", distinction: "Nominee", category: "Art Direction / Set Decoration / Scenic Design", year: "2026" },
    ] },
    { id: "enola-holmes", title: "Enola Holmes", subtitle: "Netflix · Feature film", year: "2020", designer: "Michael Carlin", constructionCredit: "Construct Scenery Limited", imageUrl: "", imageAlt: "", visible: false, awards: [
      { organisation: "British Film Designers Guild", distinction: "Finalist", category: "Production Design — International Studio Feature Film, Period", year: "2020" },
    ] },
  ],
};

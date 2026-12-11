export type RecognitionAward = { organisation: string; category: string; distinction: string; year: string };
export type RecognitionProduction = {
  id: string; title: string; subtitle: string; year: string; designer: string; constructionCredit: string;
  imageUrl: string; imageAlt: string; visible: boolean; awards: RecognitionAward[];
};
export type RecognitionContent = {
  enabled: boolean; eyebrow: string; headline: string; intro: string; otherHeading: string;
  gratitude: string; note: string; productions: RecognitionProduction[];
};
export type RecognitionDocument = { revision: number; content: RecognitionContent };

export type BriefingType = "home" | "news" | "world" | "english";

export type NewsItem = {
  title: string;
  whyItMatters: string;
  sourceName: string;
  url: string;
  publishedAt?: string;
};

export type WorldIssue = {
  title: string;
  region: string;
  situation: string;
  whyWatch: string;
  keywords: string[];
  sourceName: string;
  url: string;
};

export type VocabItem = {
  word: string;
  meaning: string;
};

export type EnglishLesson = {
  title: string;
  sourceUrl: string;
  excerptEn: string;
  translationKo: string;
  vocab: VocabItem[];
  pattern: {
    name: string;
    explanation: string;
    exampleEn: string;
    exampleKo: string;
  };
};

export type HomePayload = {
  newsTop: NewsItem[];
  worldHighlights: WorldIssue[];
  englishLesson: EnglishLesson | null;
  generatedAt: string;
};

export type NewsPayload = {
  items: NewsItem[];
  generatedAt: string;
};

export type WorldPayload = {
  issues: WorldIssue[];
  generatedAt: string;
};

export type EnglishPayload = {
  lesson: EnglishLesson;
  generatedAt: string;
};

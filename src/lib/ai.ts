import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { EnglishLesson, NewsItem, WorldIssue } from "./types";

export type AiProvider = "gemini" | "openai";

export function resolveProvider(): AiProvider | null {
  const prefer = (process.env.AI_PROVIDER ?? "gemini").toLowerCase();
  if (prefer === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (prefer === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";

async function completeJsonGemini<T>(system: string, user: string): Promise<T | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: { responseMimeType: "application/json" },
      systemInstruction: system,
    });
    const result = await model.generateContent(user);
    const content = result.response.text();
    if (!content) return null;
    return JSON.parse(content) as T;
  } catch (e) {
    console.error("Gemini failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

async function completeJsonOpenAI<T>(system: string, user: string): Promise<T | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  try {
    const client = new OpenAI({ apiKey: key });
    const res = await client.chat.completions.create({
      model: OPENAI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });
    const content = res.choices[0]?.message?.content;
    if (!content) return null;
    return JSON.parse(content) as T;
  } catch (e) {
    console.error("OpenAI failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

async function completeJson<T>(system: string, user: string): Promise<T | null> {
  const provider = resolveProvider();
  if (provider === "gemini") return completeJsonGemini<T>(system, user);
  if (provider === "openai") return completeJsonOpenAI<T>(system, user);
  return null;
}

export type RawFeedItem = {
  title: string;
  excerpt: string;
  url: string;
  sourceName: string;
  publishedAt?: string;
};

export async function buildNewsBriefing(items: RawFeedItem[]): Promise<NewsItem[]> {
  const ai = await completeJson<{ items: NewsItem[] }>(
    [
      "당신은 개인용 아침 시사 비서입니다.",
      "주어진 RSS 제목·발췌·링크만 바탕으로 한국어 브리핑을 만드세요.",
      "원문 전문을 복제하지 마세요. 사실을 지어내지 마세요.",
      '반드시 JSON: {"items":[{"title":"...","whyItMatters":"1~2문장","sourceName":"...","url":"...","publishedAt":"...?"}]}',
      "items는 중요도 순 5~8개.",
    ].join("\n"),
    JSON.stringify({ candidates: items.slice(0, 20) }),
  );

  if (ai?.items?.length) {
    return ai.items.map((item, i) => ({
      title: item.title || items[i]?.title || "제목 없음",
      whyItMatters: item.whyItMatters || "오늘 확인해 볼 만한 이슈입니다.",
      sourceName: item.sourceName || items[i]?.sourceName || "",
      url: item.url || items[i]?.url || "#",
      publishedAt: item.publishedAt || items[i]?.publishedAt,
    }));
  }

  return items.slice(0, 8).map((item) => ({
    title: item.title,
    whyItMatters: item.excerpt
      ? `요약: ${item.excerpt.slice(0, 140)}${item.excerpt.length > 140 ? "…" : ""}`
      : "AI 키가 없어 원문 요약을 생성하지 못했습니다. 링크에서 확인하세요.",
    sourceName: item.sourceName,
    url: item.url,
    publishedAt: item.publishedAt,
  }));
}

export async function buildWorldBriefing(items: RawFeedItem[]): Promise<WorldIssue[]> {
  const ai = await completeJson<{ issues: WorldIssue[] }>(
    [
      "당신은 국제정세 브리핑 에디터입니다.",
      "RSS 제목·발췌만으로 이슈 카드를 만드세요. 원문 복제 금지, 사실 날조 금지.",
      'JSON: {"issues":[{"title":"...","region":"지역","situation":"한 줄 상황","whyWatch":"왜 지켜볼지","keywords":["k1","k2","k3"],"sourceName":"...","url":"..."}]}',
      "issues는 4~6개.",
    ].join("\n"),
    JSON.stringify({ candidates: items.slice(0, 20) }),
  );

  if (ai?.issues?.length) {
    return ai.issues.map((issue, i) => ({
      title: issue.title || items[i]?.title || "이슈",
      region: issue.region || "Global",
      situation: issue.situation || items[i]?.excerpt?.slice(0, 120) || "",
      whyWatch: issue.whyWatch || "국제 정세 흐름을 파악하는 데 도움이 됩니다.",
      keywords: Array.isArray(issue.keywords) ? issue.keywords.slice(0, 3) : ["geopolitics"],
      sourceName: issue.sourceName || items[i]?.sourceName || "",
      url: issue.url || items[i]?.url || "#",
    }));
  }

  return items.slice(0, 6).map((item) => ({
    title: item.title,
    region: "Global",
    situation: item.excerpt?.slice(0, 120) || "상세는 원문 링크에서 확인하세요.",
    whyWatch: "AI 키 미설정 — 원문 기반 플레이스홀더입니다.",
    keywords: ["world", "news", "update"],
    sourceName: item.sourceName,
    url: item.url,
  }));
}

export async function buildEnglishLesson(input: {
  title: string;
  excerpt: string;
  url: string;
}): Promise<EnglishLesson> {
  const ai = await completeJson<EnglishLesson>(
    [
      "당신은 시사 영어 학습 코치입니다.",
      "발췌 영문을 바탕으로 학습 카드를 만드세요. 전문 복제 금지.",
      'JSON: {"title":"...","sourceUrl":"...","excerptEn":"2~4문장","translationKo":"...","vocab":[{"word":"...","meaning":"..."}],"pattern":{"name":"SVO|passive|relative clause 등","explanation":"...","exampleEn":"...","exampleKo":"..."}}',
      "vocab는 정확히 5개.",
    ].join("\n"),
    JSON.stringify(input),
  );

  if (ai?.excerptEn && ai?.translationKo && Array.isArray(ai.vocab)) {
    return {
      title: ai.title || input.title,
      sourceUrl: ai.sourceUrl || input.url,
      excerptEn: ai.excerptEn,
      translationKo: ai.translationKo,
      vocab: ai.vocab.slice(0, 5),
      pattern: ai.pattern ?? {
        name: "SVO",
        explanation: "주어-동사-목적어 기본 구조",
        exampleEn: ai.excerptEn.split(/[.!?]/)[0] || input.excerpt.slice(0, 80),
        exampleKo: ai.translationKo.split(/[.。]/)[0] || "",
      },
    };
  }

  const excerpt = input.excerpt.slice(0, 400) || input.title;
  return {
    title: input.title,
    sourceUrl: input.url,
    excerptEn: excerpt,
    translationKo:
      "AI 키가 없어 자동 번역을 만들지 못했습니다. GEMINI_API_KEY 또는 OPENAI_API_KEY를 설정하세요.",
    vocab: [
      { word: "briefing", meaning: "브리핑, 요약 보고" },
      { word: "headline", meaning: "헤드라인" },
      { word: "conflict", meaning: "갈등, 분쟁" },
      { word: "policy", meaning: "정책" },
      { word: "summit", meaning: "정상회담" },
    ],
    pattern: {
      name: "SVO",
      explanation: "Subject + Verb + Object 기본 어순",
      exampleEn: excerpt.split(/[.!?]/)[0]?.trim() || excerpt,
      exampleKo: "(번역 대기)",
    },
  };
}

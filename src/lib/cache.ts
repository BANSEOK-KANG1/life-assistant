import type {
  EnglishPayload,
  HomePayload,
  NewsPayload,
  WorldPayload,
} from "./types";

export type CachedBriefingBundle = {
  date: string;
  homePayload: HomePayload;
  newsPayload: NewsPayload;
  worldPayload: WorldPayload;
  englishPayload: EnglishPayload;
  englishItems: {
    id: string;
    word: string;
    meaning: string;
    status: string;
    exampleEn: string | null;
    exampleKo: string | null;
  }[];
};

type CacheStore = {
  byDate: Map<string, CachedBriefingBundle>;
};

const globalForCache = globalThis as unknown as { __lifeAssistantCache?: CacheStore };

function store(): CacheStore {
  if (!globalForCache.__lifeAssistantCache) {
    globalForCache.__lifeAssistantCache = { byDate: new Map() };
  }
  return globalForCache.__lifeAssistantCache;
}

export function cacheGet(date: string): CachedBriefingBundle | null {
  return store().byDate.get(date) ?? null;
}

export function cacheSet(bundle: CachedBriefingBundle) {
  store().byDate.set(bundle.date, bundle);
}

export function cacheUpdateEnglishStatus(date: string, id: string, status: string) {
  const bundle = store().byDate.get(date);
  if (!bundle) return false;
  const item = bundle.englishItems.find((i) => i.id === id);
  if (!item) return false;
  item.status = status;
  return true;
}

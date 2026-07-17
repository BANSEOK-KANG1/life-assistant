import Parser from "rss-parser";
import type { RawFeedItem } from "./ai";

type RssItem = {
  link?: string;
  title?: string;
  contentSnippet?: string;
  content?: string;
  summary?: string;
  isoDate?: string;
};

const parser = new Parser({ timeout: 15000 });

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchFeedItems(
  feedUrl: string,
  sourceName: string,
  limit = 8,
): Promise<RawFeedItem[]> {
  try {
    const feed = await parser.parseURL(feedUrl);
    const items: RawFeedItem[] = [];
    for (const item of (feed.items as RssItem[]) ?? []) {
      if (!item.title || !item.link) continue;
      const raw = item.contentSnippet || item.summary || item.content || "";
      items.push({
        title: item.title.trim(),
        excerpt: stripHtml(raw).slice(0, 500),
        url: item.link,
        sourceName,
        publishedAt: item.isoDate,
      });
      if (items.length >= limit) break;
    }
    return items;
  } catch (e) {
    console.error(`RSS fetch failed (${sourceName}):`, e instanceof Error ? e.message : e);
    return [];
  }
}

export function dedupeByUrl(items: RawFeedItem[]): RawFeedItem[] {
  const seen = new Set<string>();
  const out: RawFeedItem[] = [];
  for (const item of items) {
    const key = item.url.split("?")[0];
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

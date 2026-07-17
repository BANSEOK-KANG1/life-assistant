export type SeedSource = {
  name: string;
  feedUrl: string;
  category: "news" | "world";
  outlet: string;
};

/** Official RSS feeds only. Titles/summaries/links — no full-text republish. */
export const SEED_SOURCES: SeedSource[] = [
  // Korea / general news
  {
    name: "BBC News World",
    feedUrl: "https://feeds.bbci.co.uk/news/world/rss.xml",
    category: "news",
    outlet: "BBC",
  },
  {
    name: "NPR News",
    feedUrl: "https://feeds.npr.org/1001/rss.xml",
    category: "news",
    outlet: "NPR",
  },
  {
    name: "The Guardian World",
    feedUrl: "https://www.theguardian.com/world/rss",
    category: "news",
    outlet: "The Guardian",
  },
  {
    name: "TechCrunch",
    feedUrl: "https://techcrunch.com/feed/",
    category: "news",
    outlet: "TechCrunch",
  },
  // International affairs
  {
    name: "BBC World",
    feedUrl: "https://feeds.bbci.co.uk/news/world/rss.xml",
    category: "world",
    outlet: "BBC",
  },
  {
    name: "Al Jazeera",
    feedUrl: "https://www.aljazeera.com/xml/rss/all.xml",
    category: "world",
    outlet: "Al Jazeera",
  },
  {
    name: "Foreign Policy",
    feedUrl: "https://foreignpolicy.com/feed/",
    category: "world",
    outlet: "Foreign Policy",
  },
  {
    name: "UN News",
    feedUrl: "https://news.un.org/feed/subscribe/en/news/all/rss.xml",
    category: "world",
    outlet: "UN News",
  },
];

import Firecrawl from "@mendable/firecrawl-js";

let client: Firecrawl | null = null;

export const getFirecrawl = () => {
  if (client) return client;

  const apiKey = process.env.FIRECRAWL_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Firecrawl is not configured. Set FIRECRAWL_API_KEY to enable URL scraping.",
    );
  }

  client = new Firecrawl({ apiKey });
  return client;
};

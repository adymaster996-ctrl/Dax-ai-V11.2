// Build 50,000 genuine encyclopedia entries from Wikipedia's public MediaWiki API.
// Existing generated/template entries are deliberately not reused as source facts.
// Wikipedia text is CC BY-SA 4.0; every entry retains its article URL and attribution.
import fs from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve("public");
const TARGET = 50000;
const API = "https://en.wikipedia.org/w/api.php";
const normalize = value => String(value || "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const clean = value => String(value || "").replace(/\s+/g, " ").trim();
const shardFor = title => {
  const first = normalize(title)[0] || "x";
  return /^[a-z]$/.test(first) ? first : "x";
};
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const topics = new Map();

let continuation = null;
let requests = 0;
let consecutiveEmpty = 0;
while (topics.size < TARGET && requests < 1200) {
  const params = new URLSearchParams({
    action: "query",
    generator: "allpages",
    gapnamespace: "0",
    gapfilterredir: "nonredirects",
    gaplimit: "max",
    prop: "extracts",
    exintro: "1",
    explaintext: "1",
    exsentences: "5",
    redirects: "1",
    format: "json",
    formatversion: "2"
  });
  if (continuation?.gapcontinue) params.set("gapcontinue", continuation.gapcontinue);
  if (continuation?.continue) params.set("continue", continuation.continue);

  let data;
  let lastError;
  for (let attempt = 0; attempt < 7; attempt++) {
    try {
      const response = await fetch(`${API}?${params}`, {
        headers: {
          "Accept": "application/json",
          "User-Agent": "DaxAIOfflineEncyclopedia/2.0 (educational offline knowledge project)"
        },
        signal: AbortSignal.timeout(90000)
      });
      if (!response.ok) {
        const error = new Error(`Wikipedia API HTTP ${response.status}`);
        error.retryDelay = Math.max(Number(response.headers.get("retry-after") || 0) * 1000, Math.min(60000, 4000 * (attempt + 1)));
        throw error;
      }
      data = await response.json();
      if (!Array.isArray(data?.query?.pages)) throw new Error("Unexpected Wikipedia API response format");
      break;
    } catch (error) {
      lastError = error;
      if (attempt === 6) throw lastError;
      const delay = error.retryDelay || Math.min(30000, 3000 * (attempt + 1));
      console.warn(`Wikipedia API request failed: ${error.message}; retrying in ${Math.ceil(delay / 1000)}s.`);
      await pause(delay);
    }
  }

  let added = 0;
  for (const page of data.query.pages) {
    const title = clean(page.title);
    const description = clean(page.extract);
    const key = normalize(title);
    // Reject pages without useful factual text and exact duplicate article extracts.
    if (!title || !key || description.length < 80 || topics.has(key)) continue;
    if (/^(?:may refer to|can refer to|is a disambiguation page)/i.test(description)) continue;
    const sourceUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
    topics.set(key, {
      title,
      text: description,
      definition: description,
      keywords: key,
      source: "Wikipedia (CC BY-SA 4.0)",
      sourceUrl
    });
    added++;
    if (topics.size >= TARGET) break;
  }

  requests++;
  consecutiveEmpty = added === 0 ? consecutiveEmpty + 1 : 0;
  console.log(`Collected ${topics.size.toLocaleString()} / ${TARGET.toLocaleString()} genuine article entries (batch ${requests}, added ${added}).`);
  continuation = data.continue || null;
  if (!continuation) break;
  if (consecutiveEmpty >= 30) throw new Error("Wikipedia pagination returned 30 consecutive batches without usable article extracts.");
  await pause(700);
}

if (topics.size < TARGET) {
  throw new Error(`Only ${topics.size} genuine Wikipedia article entries were collected; ${TARGET} required. No completion manifest will be written.`);
}

const shards = Object.fromEntries("abcdefghijklmnopqrstuvwxyz".split("").map(letter => [letter, []]));
for (const entry of topics.values()) shards[shardFor(entry.title)].push(entry);
for (const [letter, entries] of Object.entries(shards)) {
  entries.sort((a, b) => a.title.localeCompare(b.title));
  await fs.writeFile(path.join(PUBLIC, `encyclopedia-${letter}.json`), JSON.stringify({ topics: entries }));
}
const manifest = {
  target: TARGET,
  uniqueTopics: topics.size,
  generatedAt: new Date().toISOString(),
  source: "Wikipedia (CC BY-SA 4.0)",
  attribution: "Article extracts are from Wikipedia contributors and are available under the Creative Commons Attribution-ShareAlike 4.0 license. Every entry retains its Wikipedia source URL.",
  quality: "Freshly collected non-redirect main-namespace articles with non-empty introductory factual extracts; previously generated template entries are not counted."
};
await fs.writeFile(path.join(PUBLIC, "encyclopedia-manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Done: wrote ${topics.size.toLocaleString()} genuine Wikipedia article entries across A–Z shards.`);

// Build a distinct offline encyclopedia from Wikipedia's public MediaWiki API.
// Wikipedia content is CC BY-SA; source URLs and attribution are retained per entry.
// Run: npm run encyclopedia:build
import fs from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve("public");
const TARGET = 50000;
const API = "https://en.wikipedia.org/w/api.php";
const normalize = s => String(s || "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const shardFor = title => {
  const c = normalize(title)[0] || "x";
  return /^[a-z]$/.test(c) ? c : "x";
};
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const topics = new Map();

for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  const file = path.join(PUBLIC, `encyclopedia-${letter}.json`);
  try {
    const data = JSON.parse(await fs.readFile(file, "utf8"));
    for (const entry of data.topics || []) {
      const title = String(entry.title || "").trim();
      const key = normalize(title);
      if (key && !topics.has(key)) topics.set(key, entry);
    }
  } catch { /* Missing shards are populated below. */ }
}
console.log(`Retained ${topics.size.toLocaleString()} existing encyclopedia topics.`);

let continuation = null;
let requests = 0;
while (topics.size < TARGET && requests < 500) {
  const params = new URLSearchParams({
    action: "query",
    generator: "allpages",
    gapnamespace: "0",
    gaplimit: "max",
    prop: "extracts",
    exintro: "1",
    explaintext: "1",
    exsentences: "5",
    redirects: "1",
    format: "json",
    formatversion: "2"
  });
  if (continuation) {
    params.set("gapcontinue", continuation.gapcontinue);
    if (continuation.continue) params.set("continue", continuation.continue);
  }
  let data;
  let lastError;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const response = await fetch(`${API}?${params}`, {
        headers: {
          "Accept": "application/json",
          "User-Agent": "DaxAIOfflineEncyclopedia/1.2 (educational offline knowledge project)"
        },
        signal: AbortSignal.timeout(90000)
      });
      if (response.status === 429 || response.status === 503) {
        const retryAfter = Number(response.headers.get("retry-after") || 0);
        const delay = Math.max(retryAfter * 1000, Math.min(30000, 3000 * (attempt + 1)));
        throw Object.assign(new Error(`Wikipedia API HTTP ${response.status}`), { retryDelay: delay });
      }
      if (!response.ok) throw new Error(`Wikipedia API HTTP ${response.status}`);
      data = await response.json();
      if (!Array.isArray(data?.query?.pages)) throw new Error("Unexpected Wikipedia API response format");
      break;
    } catch (error) {
      lastError = error;
      if (attempt === 5) throw lastError;
      const delay = error.retryDelay || Math.min(20000, 2000 * (attempt + 1));
      console.warn(`Wikipedia API request failed: ${error.message}; retrying in ${Math.ceil(delay / 1000)}s.`);
      await pause(delay);
    }
  }

  for (const page of data.query.pages) {
    const title = String(page.title || "").trim();
    const description = String(page.extract || "").replace(/\s+/g, " ").trim();
    const key = normalize(title);
    if (!title || !key || topics.has(key)) continue;
    const entry = {
      title,
      text: description,
      definition: description,
      keywords: key,
      source: "Wikipedia (CC BY-SA)",
      sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`
    };
    topics.set(key, entry);
    if (topics.size >= TARGET) break;
  }

  requests++;
  console.log(`Collected ${topics.size.toLocaleString()} / ${TARGET.toLocaleString()} unique topics (API batch ${requests}).`);
  continuation = data.continue || null;
  if (!continuation) break;
  await pause(1000);
}

if (topics.size < TARGET) {
  throw new Error(`Only ${topics.size} unique topics were collected; ${TARGET} required. Refusing to report the target as complete.`);
}

const shards = Object.fromEntries("abcdefghijklmnopqrstuvwxyz".split("").map(c => [c, []]));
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
  attribution: "Article text is from Wikipedia contributors and is available under the Creative Commons Attribution-ShareAlike 4.0 license. Each entry retains its Wikipedia source URL."
};
await fs.writeFile(path.join(PUBLIC, "encyclopedia-manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Done: wrote ${topics.size.toLocaleString()} distinct topic titles across A–Z shards.`);

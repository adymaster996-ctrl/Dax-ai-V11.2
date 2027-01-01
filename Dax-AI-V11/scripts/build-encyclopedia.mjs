// Build a genuinely distinct offline encyclopedia from Wikidata's CC0 knowledge graph.
// Run: npm run encyclopedia:build
// Existing hand-written entries are retained; generated template variants are excluded.
// The builder writes the same encyclopedia-{a-z}.json format used by Dax's offline search.
import fs from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve("public");
const TARGET = 50000;
const BATCH = 1000;
const APIS = ["https://query.wikidata.org/sparql", "https://qlever.cs.uni-freiburg.de/api/wikidata"];
const templateSections = new Set([
  "connections", "everyday examples", "examples", "features", "history and development",
  "how it works", "importance", "key features", "key ideas", "overview and definition",
  "parts and structure", "processes and behaviour", "questions for further learning",
  "real-world connections", "related concepts", "types and examples", "overview", "importance and uses", "key characteristics", "uses and applications", "basic facts and characteristics"
]);
const templateEndings = /\s*[—–-]\s*(?:how it works|importance and uses|key characteristics|overview|basic facts and characteristics|history and development|importance|key features|parts and structure|uses and applications|connections|everyday examples|examples|features|key ideas|questions for further learning|real-world connections|related concepts|types and examples)$/i;
function isGeneratedTemplateTitle(title) {
  const value = String(title || "").trim();
  if (templateEndings.test(value)) return true;
  const colon = value.indexOf(":");
  if (colon < 0) return false;
  const tail = value.slice(colon + 1).trim().replace(templateEndings, "").trim().toLowerCase();
  return templateSections.has(tail);
}
const normalize = s => String(s || "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const shardFor = title => {
  const c = normalize(title)[0] || "x";
  return /^[a-z]$/.test(c) ? c : "x";
};
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function sparql(offset) {
  const query = `SELECT ?item ?label ?description WHERE {
    ?item <http://www.w3.org/2000/01/rdf-schema#label> ?label ;
          <http://schema.org/description> ?description .
    FILTER(LANG(?label) = "en" && LANG(?description) = "en")
  } ORDER BY ?item LIMIT ${BATCH} OFFSET ${offset}`;
  let last;
  for (let attempt = 0; attempt < 10; attempt++) {
    for (const api of APIS) {
      try {
        const url = api + "?query=" + encodeURIComponent(query) + "&format=json";
        const response = await fetch(url, {
          headers: { "Accept": "application/sparql-results+json", "User-Agent": "DaxAI-OfflineEncyclopedia/1.1 (educational project)" },
          signal: AbortSignal.timeout(120000)
        });
        if (!response.ok) throw new Error(`${api} HTTP ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data?.results?.bindings)) throw new Error("Unexpected SPARQL response format");
        return data.results.bindings;
      } catch (error) {
        last = error;
        console.warn(`Knowledge-source request failed (${last?.message || "unknown error"}); trying the next endpoint.`);
      }
    }
    const retryDelay = Math.min(30000, 3000 * (attempt + 1));
    console.warn(`Both knowledge endpoints failed; retrying in ${retryDelay / 1000}s (${attempt + 1}/10).`);
    await pause(retryDelay);
  }
  throw last;
}

const topics = new Map();
for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  const file = path.join(PUBLIC, `encyclopedia-${letter}.json`);
  try {
    const data = JSON.parse(await fs.readFile(file, "utf8"));
    for (const entry of data.topics || []) {
      const title = String(entry.title || "").trim();
      if (!title || isGeneratedTemplateTitle(title)) continue;
      const key = normalize(title);
      if (key && !topics.has(key)) topics.set(key, entry);
    }
  } catch { /* A missing shard is created below. */ }
}
console.log(`Retained ${topics.size.toLocaleString()} existing non-template titles.`);

for (let offset = 0; topics.size < TARGET && offset < 1000000; offset += BATCH) {
  const rows = await sparql(offset);
  if (!rows.length) break;
  for (const row of rows) {
    const title = row.label?.value?.trim();
    const description = row.description?.value?.trim();
    if (!title || !description || title.length > 140 || description.length < 18) continue;
    const key = normalize(title);
    if (!key || topics.has(key)) continue;
    const url = "https://www.wikidata.org/wiki/" + (row.item?.value?.split("/").pop() || "");
    topics.set(key, {
      title,
      text: description,
      definition: description,
      keywords: key,
      source: "Wikidata (CC0)",
      sourceUrl: url
    });
    if (topics.size >= TARGET) break;
  }
  console.log(`Collected ${topics.size.toLocaleString()} / ${TARGET.toLocaleString()} unique topics.`);
  await pause(1200);
}
if (topics.size < TARGET) throw new Error(`Only ${topics.size} unique topics were collected; refusing to report the target as complete.`);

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
  source: "Wikidata, CC0",
  attribution: "Wikidata contributors; data is available under CC0 1.0."
};
await fs.writeFile(path.join(PUBLIC, "encyclopedia-manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Done: wrote ${topics.size.toLocaleString()} distinct topic titles across A–Z shards.`);

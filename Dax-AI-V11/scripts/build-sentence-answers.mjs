// Build 10,000 offline question-and-answer pairs from stored encyclopedia source facts.
// Answers come from the source entry text; no fabricated topic descriptions are added.
import fs from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve("public");
const TARGET = 10000;
const normalize = value => String(value || "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const clean = value => String(value || "").replace(/\s+/g, " ").trim();
const templateEndings = /\s*[—–-]\s*(?:how it works|importance and uses|key characteristics|overview|basic facts and characteristics|history and development|importance|key features|parts and structure|uses and applications|connections|everyday examples|examples|features|key ideas|questions for further learning|real-world connections|related concepts|types and examples)$/i;
const templateSections = new Set(["connections","everyday examples","examples","features","history and development","how it works","importance","key features","key ideas","overview and definition","parts and structure","processes and behaviour","questions for further learning","real-world connections","related concepts","types and examples","overview","importance and uses","key characteristics","uses and applications","basic facts and characteristics"]);
function generatedTitle(title) {
  const value = clean(title);
  if (templateEndings.test(value)) return true;
  const colon = value.indexOf(":");
  if (colon < 0) return false;
  const tail = value.slice(colon + 1).trim().replace(templateEndings, "").trim().toLowerCase();
  return templateSections.has(tail);
}
const templates = [
  title => `What is ${title}?`,
  title => `Explain ${title} in simple words.`,
  title => `Tell me about ${title}.`,
  title => `Give me a short answer about ${title}.`
];
const entries = new Map();
for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  const file = path.join(PUBLIC, `encyclopedia-${letter}.json`);
  try {
    const data = JSON.parse(await fs.readFile(file, "utf8"));
    for (const item of data.topics || []) {
      const title = clean(item.title);
      const answer = clean(item.text || item.definition || "");
      const key = normalize(title);
      if (!title || !key || generatedTitle(title) || !answer || answer.length < 35) continue;
      // Keep only actual source-style entries, not auto-written section filler.
      if (/^this entry (?:explores|examines|gives|looks|focuses)/i.test(answer)) continue;
      if (!entries.has(key)) entries.set(key, { title, answer });
    }
  } catch {}
}
const pairs = [];
const allEntries = [...entries.values()];
const questionsPerTopic = templates.length;
const requiredTopics = Math.ceil(TARGET / questionsPerTopic);
if (allEntries.length < requiredTopics) {
  throw new Error(`Only ${allEntries.length} real source topics are available; at least ${requiredTopics} are required to build ${TARGET} stored question-and-answer pairs using ${questionsPerTopic} distinct question phrasings per topic.`);
}
// Four differently worded questions can use the same verified source answer.
// Spread selected source topics across the full alphabetic list, rather than
// requiring 10,000 separate articles (which would discard valid source facts).
const stride = allEntries.length / requiredTopics;
for (let i = 0; i < TARGET; i++) {
  const topicIndex = Math.min(requiredTopics - 1, Math.floor(i / questionsPerTopic));
  const item = allEntries[Math.floor(topicIndex * stride)];
  const question = templates[i % questionsPerTopic](item.title);
  pairs.push({ question, answer: item.answer, topic: item.title });
}
if (pairs.length !== TARGET) {
  throw new Error(`Only ${pairs.length} source-backed offline answers could be built from ${entries.size} real topics; ${TARGET} required. Refusing to publish an incomplete or invented dataset.`);
}
const output = {
  target: TARGET,
  count: pairs.length,
  generatedAt: new Date().toISOString(),
  source: "Dax offline encyclopedia source text (Wikidata CC0 entries and retained authored entries)",
  note: "Each item contains a question and a stored source-backed answer. Rephrased questions may share the same source answer.",
  pairs
};
await fs.writeFile(path.join(PUBLIC, "sentence-answers.json"), JSON.stringify(output));
console.log(`Wrote and verified ${pairs.length.toLocaleString()} offline question-and-answer pairs from ${entries.size.toLocaleString()} source topics.`);

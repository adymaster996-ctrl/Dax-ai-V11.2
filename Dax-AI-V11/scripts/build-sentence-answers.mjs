// Build 10,000 individually matched offline questions and unique source-backed answers.
// One distinct Wikipedia article supplies each pair; answers are never shared or rephrased.
// The strict uniqueness checks below are intentionally a build gate, not a warning.
import fs from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve("public");
const TARGET = 10000;
const clean = value => String(value || "").replace(/\s+/g, " ").trim();
const normalize = value => clean(value).normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const entries = new Map();

for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  const file = path.join(PUBLIC, `encyclopedia-${letter}.json`);
  const data = JSON.parse(await fs.readFile(file, "utf8"));
  for (const item of data.topics || []) {
    const title = clean(item.title);
    const answer = clean(item.text || item.definition || "");
    const sourceUrl = clean(item.sourceUrl);
    const key = normalize(title);
    const answerKey = normalize(answer);
    if (!title || !key || answer.length < 80 || !sourceUrl.startsWith("https://en.wikipedia.org/wiki/")) continue;
    if (!entries.has(key)) entries.set(key, { title, answer, sourceUrl, answerKey });
  }
}

const pairs = [];
const usedAnswers = new Set();
for (const item of entries.values()) {
  if (usedAnswers.has(item.answerKey)) continue;
  usedAnswers.add(item.answerKey);
  pairs.push({
    id: `offline-${String(pairs.length + 1).padStart(5, "0")}`,
    question: `What is ${item.title}?`,
    answer: item.answer,
    topic: item.title,
    source: "Wikipedia (CC BY-SA 4.0)",
    sourceUrl: item.sourceUrl
  });
  if (pairs.length === TARGET) break;
}

const uniqueQuestions = new Set(pairs.map(pair => normalize(pair.question))).size;
const uniqueAnswers = new Set(pairs.map(pair => normalize(pair.answer))).size;
if (pairs.length !== TARGET || uniqueQuestions !== TARGET || uniqueAnswers !== TARGET) {
  throw new Error(`Refusing to publish: expected ${TARGET} individually matched pairs with unique questions and unique answers; got ${pairs.length} pairs, ${uniqueQuestions} unique questions, and ${uniqueAnswers} unique answers from ${entries.size} source articles.`);
}
if (pairs.some(pair => !pair.sourceUrl || pair.answer.length < 80 || !pair.topic)) {
  throw new Error("A generated Q&A pair is missing its source, topic, or usable factual answer.");
}

const output = {
  target: TARGET,
  count: pairs.length,
  uniqueQuestions,
  uniqueAnswers,
  generatedAt: new Date().toISOString(),
  source: "Wikipedia (CC BY-SA 4.0)",
  note: "Every question has its own individually matched answer from a different source article. No answer is reused across questions. Each pair includes its source URL.",
  pairs
};
await fs.writeFile(path.join(PUBLIC, "sentence-answers.json"), JSON.stringify(output));
console.log(`Verified ${pairs.length.toLocaleString()} distinct questions with ${uniqueAnswers.toLocaleString()} individually matched, unique source-backed answers.`);

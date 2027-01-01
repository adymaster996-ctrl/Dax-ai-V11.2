// Build 20,000 distinct offline question ideas from the real encyclopedia topic titles.
// Run after the encyclopedia has been built: npm run sentence-ideas:build
// These are example questions, not extra facts or extra encyclopedia topics.
import fs from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve("public");
const TARGET = 20000;
const templates = [
  title => `What is ${title}?`,
  title => `How does ${title} work?`,
  title => `Why is ${title} important?`,
  title => `What caused ${title}?`,
  title => `What are the main features of ${title}?`,
  title => `What is the history of ${title}?`,
  title => `How has ${title} changed over time?`,
  title => `What are some examples of ${title}?`,
  title => `How is ${title} connected to other subjects?`,
  title => `What happens when ${title} is involved?`,
  title => `Where can ${title} be found or observed?`,
  title => `When did ${title} first become known or important?`,
  title => `Who are the important people or groups linked to ${title}?`,
  title => `What problems or challenges are associated with ${title}?`,
  title => `How can ${title} affect everyday life?`,
  title => `What are the benefits and limitations of ${title}?`,
  title => `How can ${title} be compared with related topics?`,
  title => `What should a beginner know about ${title}?`,
  title => `What are the main causes and effects related to ${title}?`
];
const clean = value => String(value || "").replace(/\s+/g, " ").trim();
const normalize = value => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const topics = new Map();

for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  const file = path.join(PUBLIC, `encyclopedia-${letter}.json`);
  try {
    const data = JSON.parse(await fs.readFile(file, "utf8"));
    for (const topic of data.topics || []) {
      const title = clean(topic.title);
      const key = normalize(title);
      if (title && key && !topics.has(key)) topics.set(key, title);
    }
  } catch {
    // A missing shard is skipped; the final count check prevents a false success.
  }
}

if (topics.size < 1000) {
  throw new Error(`Only ${topics.size} topic titles were found. Build the encyclopedia first.`);
}

const ideas = [];
const seen = new Set();
for (const title of topics.values()) {
  for (const makeQuestion of templates) {
    const question = makeQuestion(title);
    const key = normalize(question);
    if (!seen.has(key)) {
      seen.add(key);
      ideas.push({ question, topic: title });
      if (ideas.length === TARGET) break;
    }
  }
  if (ideas.length === TARGET) break;
}

if (ideas.length !== TARGET) {
  throw new Error(`Created ${ideas.length} distinct sentence ideas; ${TARGET} required. No incomplete file written.`);
}

const output = {
  target: TARGET,
  count: ideas.length,
  generatedAt: new Date().toISOString(),
  source: "Dax offline encyclopedia topic titles",
  note: "Example questions for exploring stored topics; these are not additional factual entries.",
  ideas
};
await fs.writeFile(path.join(PUBLIC, "sentence-ideas.json"), JSON.stringify(output));
console.log(`Wrote ${ideas.length.toLocaleString()} distinct offline sentence ideas.`);

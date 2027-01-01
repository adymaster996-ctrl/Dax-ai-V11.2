// Build 50,000 distinct offline question ideas from the real encyclopedia topic titles.
// Run after the encyclopedia has been built: npm run sentence-ideas:build
// These are example questions, not extra facts or extra encyclopedia topics.
import fs from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.resolve("public");
const TARGET = 50000;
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
  title => `What are the main causes and effects related to ${title}?`,
  title => `Can you explain ${title} in simple words?`,
  title => `What are the key facts about ${title}?`,
  title => `What are common misconceptions about ${title}?`,
  title => `How do experts study or investigate ${title}?`,
  title => `What tools or methods are used to understand ${title}?`,
  title => `What are the different types of ${title}?`,
  title => `What is a real-world example of ${title}?`,
  title => `How does ${title} relate to science and technology?`,
  title => `How does ${title} relate to people and society?`,
  title => `What are the important dates or milestones for ${title}?`,
  title => `What changed because of ${title}?`,
  title => `What might happen if ${title} changes?`,
  title => `How can someone learn more about ${title}?`,
  title => `What vocabulary is useful when learning about ${title}?`,
  title => `What are three things to remember about ${title}?`,
  title => `How would you describe ${title} to a beginner?`,
  title => `Which related topics should be explored after ${title}?`,
  title => `What questions do people commonly ask about ${title}?`,
  title => `What is still uncertain or debated about ${title}?`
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
const allTitles = [...topics.values()];

// Spread prompts across the complete A–Z topic list before creating second
// questions for any topic. This avoids filling all 50,000 slots with only
// the earliest alphabetic topics when the encyclopedia already has 50,000.
for (const makeQuestion of templates) {
  for (const title of allTitles) {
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

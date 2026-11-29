// Gate: internal strategy documents must never be committed to this repo.
//
// This repository is PUBLIC. Audits, gap analyses, roadmaps, competitor
// research, sprint plans and other internal strategy writing belong in the
// private workspace (or in the git-ignored `internal/` folder for local
// scratch), never in a tracked file. Two such documents leaked here in 2026
// (a July gap analysis and a November ChatGPT audit) and had to be purged from
// history, so this check fails CI before the next one can merge.
//
// Rules, applied to every git-tracked file:
//   1. name     - document files whose name signals strategy work
//                 (audit, gap analysis, strategy, roadmap, competitor, ...).
//   2. root     - every top-level Markdown/text document must be on
//                 ROOT_DOCS below. Both leaks were top-level files, so adding a
//                 new one is a deliberate, reviewed decision.
//   3. binary   - office documents and PDFs (decks, memos, spreadsheets).
//   4. marker   - explicit internal markers (INTERNAL ONLY, CONFIDENTIAL,
//                 `visibility: internal`, `tg:internal`).
//   5. heading  - Markdown headings typical of strategy docs (verdict,
//                 prioritized plan, sprint N, go-to-market, SWOT, ...).
//   6. rival    - competitor names. Public copy never names competitors.
//
// A genuine public file that trips a rule goes on ALLOW with a reason.
//
// Usage: node scripts/check-internal-docs.mjs [--self-test]

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Top-level documents that are intentionally public.
const ROOT_DOCS = new Set([
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  "OPERATIONS.md",
  "README.md",
  "README.zh-CN.md",
  "RELEASE.md",
  "llms-install.md",
]);

// path -> reason. Only for public files that legitimately trip a rule.
const ALLOW = new Map([
  ["scripts/check-internal-docs.mjs", "defines the rules themselves"],
  ["package-lock.json", "dependency metadata, not prose"],
  [
    "content/mcp-data/site-urls.json",
    "mirror of live tempguru.co URLs, incl. its public comparison pages",
  ],
]);

const DOC_EXT = new Set([
  ".md", ".mdx", ".markdown", ".txt", ".rst", ".adoc", ".org", ".html", ".htm",
]);
const BINARY_DOC_EXT = new Set([
  ".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".key",
  ".pages", ".numbers", ".rtf", ".odt", ".odp", ".ods",
]);
const TEXT_EXT = new Set([
  ...DOC_EXT, ".json", ".jsonl", ".yaml", ".yml", ".toml", ".csv", ".tsv",
  ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py", ".sh", ".xml", ".svg",
]);

const NAME_RE =
  /(gap[-_ .]?analysis|audit|strateg|roadmap|competit|rival|post[-_ ]?mortem|retro(spective)?\b|\bokrs?\b|\bgtm\b|go[-_ ]to[-_ ]market|swot|internal|confidential|\bmemo\b|business[-_ ]plan|board[-_ ]deck|pitch[-_ ]deck|investor|sprint[-_ ]?plan|win[-_ ]?loss)/i;

const MARKER_RE =
  /\bINTERNAL[ -]ONLY\b|\bCONFIDENTIAL\b|^\s*visibility:\s*internal\b|tg:internal\b/m;

const HEADING_RE =
  /^#{1,4}\s.*\b(gap analysis|the verdict|bottom line|prioritized (plan|action)|sprint \d|what only megan|workstreams?|roadmap|go-to-market|competitive (landscape|analysis|intel)|swot|okrs?|stop the bleeding|win rate|our moat|pipeline review|board update)\b/im;

// Direct competitors in US/Canada event and gig staffing. Extend as needed.
const RIVALS = [
  "Instawork", "Qwick", "Wonolo", "Shiftsmart", "GigSmart", "Jitjatjo",
  "Bluecrew", "Veryable", "Traba", "Indeed Flex", "ShiftPixy", "Snagajob",
  "Gigpro", "Pared",
];
const RIVAL_RE = new RegExp(
  `\\b(${RIVALS.map((r) => r.replace(/ /g, "\\s+")).join("|")})\\b`,
  "i",
);

/** Returns a list of {file, rule, detail} violations for one path + content. */
export function inspect(file, content) {
  if (ALLOW.has(file)) return [];
  const out = [];
  const ext = extname(file).toLowerCase();
  const name = basename(file);
  const isDoc = DOC_EXT.has(ext);

  if ((isDoc || BINARY_DOC_EXT.has(ext)) && NAME_RE.test(name)) {
    out.push({ file, rule: "name", detail: `name matches ${name.match(NAME_RE)[0]}` });
  }
  if (isDoc && !file.includes("/") && !ROOT_DOCS.has(file)) {
    out.push({ file, rule: "root", detail: "new top-level document is not on ROOT_DOCS" });
  }
  if (BINARY_DOC_EXT.has(ext)) {
    out.push({ file, rule: "binary", detail: `${ext} documents are not allowed` });
  }
  if (content == null) return out;

  const marker = content.match(MARKER_RE);
  if (marker) out.push({ file, rule: "marker", detail: `contains "${marker[0].trim()}"` });
  if (ext === ".md" || ext === ".mdx" || ext === ".markdown") {
    const heading = content.match(HEADING_RE);
    if (heading) out.push({ file, rule: "heading", detail: `strategy heading "${heading[0].trim()}"` });
  }
  const rival = content.match(RIVAL_RE);
  if (rival) out.push({ file, rule: "rival", detail: `names competitor "${rival[0]}"` });
  return out;
}

function trackedFiles() {
  return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
    .split("\0")
    .filter(Boolean);
}

function read(file) {
  if (!TEXT_EXT.has(extname(file).toLowerCase())) return null;
  try {
    return readFileSync(join(root, file), "utf8");
  } catch {
    return null; // deleted in the working tree
  }
}

function selfTest() {
  const cases = [
    ["GAP-ANALYSIS-2026-07.md", "# AI Discovery Gap Analysis", ["name", "root", "heading"]],
    ["CHATGPT-AUDIT-2026-11.md", "## Bottom line", ["name", "root", "heading"]],
    ["docs/plan.md", "### Sprint 2 (weeks 2-6)", ["heading"]],
    ["docs/notes.md", "The Instawork gap", ["rival"]],
    ["docs/q3.md", "visibility: internal\n# Q3", ["marker"]],
    ["deck.pptx", null, ["binary"]],
    ["pitch-deck.pdf", null, ["name", "binary"]],
    ["NOTES.md", "hello", ["root"]],
    ["README.md", "# TempGuru\nDo not publish 1.7.4.", []],
    ["skills/x/SKILL.md", "Never name competitors.", []],
    ["src/app/api/internal/route.ts", "export {}", []],
  ];
  let failed = 0;
  for (const [file, content, want] of cases) {
    const got = inspect(file, content).map((v) => v.rule).sort();
    const exp = [...want].sort();
    if (JSON.stringify(got) !== JSON.stringify(exp)) {
      failed++;
      console.error(`self-test FAIL ${file}: got [${got}] want [${exp}]`);
    }
  }
  if (failed) process.exit(1);
  console.log(`check-internal-docs self-test: ${cases.length} cases passed`);
}

function main() {
  if (process.argv.includes("--self-test")) return selfTest();
  const violations = trackedFiles().flatMap((f) => inspect(f, read(f)));
  if (violations.length === 0) {
    console.log("check-internal-docs: no internal strategy documents tracked");
    return;
  }
  console.error("check-internal-docs: internal strategy content found in this PUBLIC repo:\n");
  for (const v of violations) console.error(`  ${v.file}  [${v.rule}]  ${v.detail}`);
  console.error(
    "\nMove internal docs out of the repo (or into the git-ignored internal/ folder)." +
      "\nIf a file is genuinely public, add it to ROOT_DOCS or ALLOW in" +
      "\nscripts/check-internal-docs.mjs with a reason, in a reviewed PR.",
  );
  process.exit(1);
}

main();

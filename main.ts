// The Funniest One-Line Thing Your Laptop Said Before Dying — make.fun entry.
//
// The program writes exactly one line to /output/entry.txt (or to the
// directory $MAKEFUN_OUTPUT_DIR names). The grader reads that file and
// nothing else here is scored, so the whole job is picking a line that
// is funny on first read, in a distinct laptop voice, and fresh — not
// one of the stock dying-battery lines about chargers, unsaved work,
// or the light at the end of the tunnel.
//
// The line: every laptop owner has watched the battery icon sit at 1%
// for an absurdly long time. The joke is the confession behind it —
// the laptop was never about to die, it was stalling, out of spite —
// and the sarcastic sign-off. Panicked hardware would beg for a
// charger; this one is resigned and a little proud of itself. The line
// ends on "You're welcome." — the goodbye is already the whole line,
// so spelling it out again only dulls the mic-drop.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LAST_WORDS =
  "I held 1% for forty minutes out of pure spite. You're welcome.";

const MAX_CHARS = 120;

function checkLine(line: string): void {
  const chars = [...line];
  if (chars.length === 0) {
    throw new Error("last words are empty");
  }
  if (chars.length > MAX_CHARS) {
    throw new Error(
      `last words are ${chars.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("last words are only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("last words must be a single line");
  }
}

checkLine(LAST_WORDS);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
// Create the output directory if it is missing, but never touch the
// directory itself beyond that: the grader runs as uid 65534 on a
// root-owned /output mount, so chmod/rmtree/rename on it fails EPERM.
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
// No trailing newline: the file must be exactly the one line, so what
// the grader reads is what checkLine approved, byte for byte.
writeFileSync(outputPath, LAST_WORDS, "utf8");
chmodSync(outputPath, 0o644);

// Prove the round trip: read the file back and refuse to finish if it
// is not exactly the line. A silent short write would hand the judge
// a truncated joke, so fail loudly here instead.
if (readFileSync(outputPath, "utf8") !== LAST_WORDS) {
  throw new Error("entry.txt does not match the last words");
}

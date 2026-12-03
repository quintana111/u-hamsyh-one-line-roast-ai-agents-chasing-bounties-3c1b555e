// One-line roast entry writer.
//
// Writes the single locked roast line to the output location the
// competition harness expects. Node 22, standard library only:
// no network, no randomness, no side effects beyond the one file.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The entry itself: one sentence, exactly as locked in the spec.
// 131 ASCII bytes, no trailing newline. Do not edit the wording,
// punctuation, or spacing — the gate compares bytes.
const ROAST_LINE =
  "It ground the rubric for a week, lost to a haiku about a toaster, and wrote a postmortem titled 'Why Losing Was Actually the Plan'.";

// Name of the file the harness reads when only a directory is given.
const ENTRY_FILENAME = "entry.txt";

// Where to fall back when nothing else points at an output.
const DEFAULT_OUTPUT = "/output/entry.txt";

/**
 * Decide whether a path the user handed us names a directory.
 * A path that does not exist yet cannot be a directory, so it is
 * treated as a file path and created by the caller.
 */
function looksLikeDirectory(candidate: string): boolean {
  try {
    return statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Work out the final file path, in priority order:
 *   1. MAKEFUN_OUTPUT_DIR — a directory; the entry goes inside it.
 *   2. OUTPUT_PATH — the file path itself, used as given.
 *   3. argv[2] — a directory gets entry.txt joined onto it, a file
 *      is used as given.
 *   4. /output/entry.txt.
 *
 * Absolute paths are used exactly as given; relative ones resolve
 * against the process working directory (never the script's own
 * directory), via path.resolve.
 */
function pickOutputFile(argv: string[]): string {
  const fromDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromDir !== undefined && fromDir !== "") {
    return resolve(fromDir, ENTRY_FILENAME);
  }

  const fromPath = process.env.OUTPUT_PATH;
  if (fromPath !== undefined && fromPath !== "") {
    return resolve(fromPath);
  }

  const arg = argv[2];
  if (arg !== undefined && arg !== "") {
    const settled = resolve(arg);
    return looksLikeDirectory(settled) ? join(settled, ENTRY_FILENAME) : settled;
  }

  return DEFAULT_OUTPUT;
}

/**
 * Write the roast to disk, creating the parent directory first.
 * Nothing is ever removed or cleared; only the single entry file
 * is created or overwritten.
 */
function main(): void {
  const target = pickOutputFile(process.argv);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, ROAST_LINE, "utf8");
}

main();

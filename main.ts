// CSV column count: one integer per input line.
//
// The scanner, exactly as the brief states it:
//   - A double-quote toggles the in-quotes flag wherever it stands,
//     EXCEPT a double-quote immediately followed by another
//     double-quote while inside quotes: that pair is one literal
//     quote, both bytes are consumed, and the flag stays on.
//   - A comma while the flag is off starts a new field, so a line's
//     field count is one more than its outside-quote commas. An
//     empty line has one field.
//   - A quote that is never closed keeps the flag on to the end of
//     its line; the next line starts with the flag off.
//   - Only comma (U+002C), double-quote (U+0022) and LF (U+000A)
//     mean anything. A backslash escapes nothing, single quotes and
//     backticks quote nothing, and look-alike commas, quotation
//     marks and line separators (VT, FF, U+0085, U+2028, U+2029)
//     are ordinary characters. A line ends at an LF and nowhere
//     else, nothing is trimmed, and a trailing empty line (the
//     file ending in two LFs) is kept.
//
// The scan is a single pass over the raw bytes, so no multi-byte
// UTF-8 character can be mistaken for one of the three ASCII bytes
// that matter, and a byte-order mark or NULs are inert. A final
// self-check asserts one answer per input line before writing.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 10;
const QUOTE = 34;
const COMMA = 44;

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (inputName === undefined) {
  throw new Error(`no .in file in ${inputDir}`);
}
const id = inputName.slice(0, -".in".length);
const data = readFileSync(join(inputDir, inputName));

const answers: string[] = [];
let fields = 1;
let inQuotes = false;
let lineStarted = false;
let lfCount = 0;

for (let i = 0; i < data.length; i++) {
  const byte = data[i];
  if (byte === LF) {
    lfCount++;
    answers.push(fields + "\n");
    fields = 1;
    inQuotes = false;
    lineStarted = false;
    continue;
  }
  lineStarted = true;
  if (byte === QUOTE) {
    if (inQuotes && data[i + 1] === QUOTE) {
      i++; // doubled quote inside quotes: literal, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (byte === COMMA && !inQuotes) {
    fields++;
  }
}
if (lineStarted) {
  answers.push(fields + "\n");
}

const expectedLines = lfCount + (lineStarted ? 1 : 0);
if (answers.length !== expectedLines) {
  throw new Error(`answer count ${answers.length} != input lines ${expectedLines}`);
}

const output = answers.join("");
writeFileSync(join(outputDir, `${id}.out`), output);

// Read-back self-check: the file on disk holds exactly the answers.
const written = readFileSync(join(outputDir, `${id}.out`), "utf8");
if (written !== output) {
  throw new Error("output read-back does not match the answers");
}

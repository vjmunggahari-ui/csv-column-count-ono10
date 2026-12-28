// CSV column count.
//
// Reads the single input file the harness hands over
// (/input/<id>.in, or $MAKEFUN_INPUT_DIR/<id>.in) and writes one
// integer per input line to the matching output file
// (/output/<id>.out, or $MAKEFUN_OUTPUT_DIR/<id>.out): how many
// CSV fields the line holds by the brief's scanner.
//
// The scanner, exactly as the brief states it:
//   - A double-quote toggles the in-quotes flag, EXCEPT a
//     double-quote immediately followed by another double-quote
//     while inside quotes consumes both as one literal quote and
//     leaves the flag on.
//   - A comma while the flag is off ends the current field and
//     starts the next, so a line's field count is one more than
//     its outside-quote commas. An empty line has one field.
//   - A double-quote counts wherever it stands, not only at the
//     start of a field, and one that is never closed keeps the
//     flag on to the end of its line; the next line starts with
//     the flag off again.
//   - Only the comma (U+002C) and the double-quote (U+0022) mean
//     anything. A backslash escapes nothing, a single quote and a
//     backtick quote nothing, and look-alike commas and quotation
//     marks of other scripts are ordinary characters.
//   - A line ends at an LF and nowhere else, so the scan works on
//     raw bytes: no splitlines-style separators (vertical tab,
//     form feed, U+0085, U+2028, U+2029 are part of their line),
//     no trimming, and a trailing empty line (file ending in two
//     LFs) is kept. Comma, double-quote and LF are ASCII, so no
//     byte of a multi-byte UTF-8 character can be mistaken for
//     one, and a byte-order mark or NULs pass through harmlessly.
//
// The scan is a single pass over the bytes with no recursion and
// no per-field or per-quote work beyond the flag, so a
// 12,000,000-byte / 500,000-line file, a 1,000,000-byte line, and
// lines with tens of thousands of commas and double-quotes are
// all handled well inside the time cap.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 10;
const QUOTE = 34; // "
const COMMA = 44; // ,

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const inputName = readdirSync(inputDir).find((name) =>
    name.endsWith(".in"),
  );
  if (inputName === undefined) {
    throw new Error(`no .in file in ${inputDir}`);
  }
  const id = inputName.slice(0, -".in".length);
  const data = readFileSync(join(inputDir, inputName));

  const answers: string[] = [];
  // Fields on the current line so far: one empty field to start,
  // plus one for every outside-quote comma.
  let fields = 1;
  let inQuotes = false;
  // Whether any byte of a further line has been seen since the
  // last LF. The brief ends every line with an LF, so a well
  // formed file leaves this false at end of file; it only matters
  // for a final line with no LF, which still gets its count.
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
        // A doubled double-quote inside quotes is one literal
        // quote: consume both, flag stays on. (data[i + 1] is
        // undefined past the end, which never equals QUOTE, and
        // an LF there is not a quote either, so a quote at the
        // very end of a line simply toggles.)
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (byte === COMMA && !inQuotes) {
      fields++;
    }
    // Every other byte is part of the current field and changes
    // nothing, wherever it stands.
  }
  if (lineStarted) {
    answers.push(fields + "\n");
  }

  // Read-back self-check: one answer per input line, no line lost
  // or invented. A line is ended by each LF, plus a final partial
  // line when the file does not end with one.
  const expectedLines = lfCount + (lineStarted ? 1 : 0);
  if (answers.length !== expectedLines) {
    throw new Error(
      `answer count ${answers.length} != input lines ${expectedLines}`,
    );
  }

  writeFileSync(join(outputDir, `${id}.out`), answers.join(""));
}

main();

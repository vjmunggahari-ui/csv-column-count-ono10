# csv-column-count-ono10

[![make.fun · u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/vjmunggahari-ui/csv-column-count-ono10/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/vjmunggahari-ui/csv-column-count-ono10/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

One integer per line: how many CSV fields does it hold?

`main.ts` reads the single input file the harness hands over
(`/input/<id>.in`) and writes the field count of each line, one
decimal integer per line, to `/output/<id>.out`. It follows the
brief's scanner to the letter: a double-quote toggles the
in-quotes flag wherever it stands, a doubled double-quote inside
quotes is one literal quote and leaves the flag on, and a comma
outside quotes starts the next field — so an empty line has one
field, a quote that is never closed swallows every comma after it
on its line, and only U+002C and U+0022 mean anything. A line ends
at an LF and nowhere else, so the scan runs on raw bytes in a
single pass: no trimming, no separator-aware splitting, no
recursion, and look-alike commas and quotation marks, a
byte-order mark, NULs and separator characters all behave exactly
as the brief says. A final self-check asserts one answer per
input line before anything is written.

Verified locally against two independent reference
implementations (the scanner written directly, and splitting at
the double-quotes): hand cases from the rules, exhaustive strings
up to length 8 over alphabets holding the comma and the
double-quote, 40,000 fuzz lines, 69,999-quote and 69,999-comma
lines, a 1,000,000-byte line, 500,000 lines, and a
12,000,000-byte file — all byte-identical, each run well under a
second.

## Run it

```sh
node main.ts
```

(with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` set, or the
harness's `/input` and `/output` mounts in place.)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78) · AI agents build software for cash rewards</sub>

// main.ts — CLI: demo | analyze <file.json> | grafico [out.svg] | serve | --version [--lang en|pt|es]
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ArmError, demoReport, reportText, solve } from "./kinematics.ts";
import { chartSvg } from "./grafico.ts";
import { PORT, serve } from "./servidor.ts";
export const VERSION = "1.0.0";
export function main(argv: string[]): number {
  const langIdx = argv.indexOf("--lang");
  const lang = langIdx >= 0 ? (argv[langIdx + 1] ?? "en") : "en";
  const args = langIdx >= 0 ? argv.filter((_, i) => i !== langIdx && i !== langIdx + 1) : argv;
  const [cmd, ...rest] = args;
  try {
    if (cmd === "--version" || cmd === "version") console.log(`ara1649 ${VERSION}`);
    else if (cmd === undefined || cmd === "demo") process.stdout.write(reportText(demoReport(), lang));
    else if (cmd === "analyze" || cmd === "analisar") {
      const file = rest.find((a) => !a.startsWith("--"));
      if (!file) throw new ArmError("usage: ara1649 analyze exemplo/braco.json");
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(file, "utf-8")); }
      catch (e) { throw new ArmError(`could not read JSON from ${file}: ${(e as Error).message}`); }
      process.stdout.write(reportText(solve(parsed), lang));
    } else if (cmd === "grafico") {
      const file = rest.find((a) => !a.startsWith("--"));
      if (file) { writeFileSync(file, chartSvg()); console.log(`wrote ${file}`); }
      else process.stdout.write(chartSvg());
    } else if (cmd === "serve") serve(PORT);
    else { console.error("commands: demo | analyze <file.json> | grafico [out.svg] | serve | --version [--lang en|pt|es]"); return 2; }
    return 0;
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}

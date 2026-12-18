import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analyze, chartSvg, DEMO } from "./core.ts";
import { servir } from "./servidor.ts";
const TITLES: Record<string, string> = { en: "ARA 1533 — Construction Dispute Log (demo, 2026-12-18)", pt: "ARA 1533 — Registro de Disputa de Obra (demo, 2026-12-18)", es: "ARA 1533 — Registro de Disputa de Obra (demo, 2026-12-18)" };
function show(s: ReturnType<typeof analyze>, lang = "en"): void {
  console.log(TITLES[lang] ?? TITLES.en);
  for (const i of s.items) console.log(`- ${i.name} · ${i.detail} [${i.status}]`);
  console.log(s.metrics.map((m) => m.value).join(" · ") + ` · score ${s.score}/100`);
  for (const w of s.warnings) console.log("! " + w);
}
export function main(argv: string[]): number {
  const langIdx = argv.indexOf("--lang"); const lang = langIdx >= 0 ? argv[langIdx + 1] : "en";
  const cmd = argv[0] ?? "demo";
  try {
    if (cmd === "--version" || cmd === "version") console.log("ara1533 1.0.0");
    else if (cmd === "demo") show(analyze(DEMO), lang);
    else if (cmd === "log") { if (!argv[1]) throw new Error("usage: ara1533 log exemplo/obra.json"); show(analyze(JSON.parse(readFileSync(argv[1], "utf-8"))), lang); }
    else if (cmd === "grafico") { const out = argv[1] ?? "assets/grafico.svg"; writeFileSync(out, chartSvg()); console.log("wrote " + out); }
    else if (cmd === "serve") servir();
    else { console.error("commands: demo | log <file.json> | grafico [out.svg] | serve | --version [--lang en|pt|es]"); return 2; }
    return 0;
  } catch (e) { console.error("error: " + (e instanceof Error ? e.message : String(e))); return 1; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));

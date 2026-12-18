import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyze, chartSvg, DEMO } from "../src/core.ts";
import { PAGE } from "../src/pagina.ts";
import { criarServidor } from "../src/servidor.ts";

test("demo totals exclude owner-attributed cost/delay", () => {
  const s = analyze(DEMO);
  assert.equal(s.metrics[0].value, 27);
  assert.equal(s.metrics[1].value, "8300.00");
  assert.equal(s.metrics[2].value, "75%");
  assert.equal(s.score, 75);
});
test("chronology sorted and validation", () => {
  const s = analyze({ events: [{ date: "2026-02-01", type: "delay", title: "b" }, { date: "2026-01-01", type: "delay", title: "a" }] });
  assert.ok(s.items[0].name.startsWith("2026-01-01"));
  assert.throws(() => analyze({ events: [] }));
});
test("chart deterministic", () => { assert.equal(chartSvg(), chartSvg()); assert.ok(chartSvg().includes("<svg")); });
test("i18n keys equal + localStorage", () => {
  const m = PAGE.match(/const I18N=(\{.*?\});\nlet lang/s); assert.ok(m);
  const d = JSON.parse(m[1]);
  assert.deepEqual(Object.keys(d.pt).sort(), Object.keys(d.en).sort());
  assert.deepEqual(Object.keys(d.es).sort(), Object.keys(d.en).sort());
  assert.ok(PAGE.includes("localStorage"));
});
test("readmes link each other", () => {
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) {
    const txt = readFileSync(new URL("../" + f, import.meta.url), "utf-8");
    for (const o of ["README.md", "README.pt-BR.md", "README.es.md", "demo.gif"]) assert.ok(txt.includes(o), f + " " + o);
  }
});
test("health endpoint", async () => {
  const srv = criarServidor(); await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const port = (srv.address() as { port: number }).port;
  const body = await (await fetch(`http://127.0.0.1:${port}/api/health`)).json();
  assert.deepEqual(body, { ok: true, agente: "ara1533", porta: 15330 });
  srv.close();
});

// Core of ARA 1533 Construction Dispute Log — stdlib only, offline.
export interface Evento { date: string; type: string; title: string; delayDays?: number; cost?: number; evidence?: boolean; responsible?: string }
export const DEMO = {"events": [{"date": "2026-09-04", "type": "delay", "title": "Foundation delivered 18 days late", "delayDays": 18, "cost": 4200, "evidence": true, "responsible": "builder"}, {"date": "2026-10-11", "type": "defect", "title": "Bathroom leak after handover", "delayDays": 0, "cost": 2600, "evidence": true, "responsible": "builder"}, {"date": "2026-11-02", "type": "delay", "title": "Facade painting stopped for 9 days", "delayDays": 9, "cost": 1500, "evidence": false, "responsible": "builder"}, {"date": "2026-11-20", "type": "change", "title": "Owner requested extra outlets", "delayDays": 3, "cost": 900, "evidence": true, "responsible": "owner"}]} as { events: Evento[] };
export function analyze(data: unknown) {
  const events = (data as { events?: Evento[] })?.events;
  if (!Array.isArray(events) || events.length === 0) throw new Error("events must be a non-empty list");
  const sorted = [...events].sort((x, y) => x.date.localeCompare(y.date));
  let delay = 0, cost = 0, withEvidence = 0; const warnings: string[] = [];
  const items = sorted.map((e) => {
    const d = Number(e.delayDays ?? 0), c = Number(e.cost ?? 0);
    if (!(d >= 0) || !(c >= 0)) throw new Error("delayDays/cost must be >= 0");
    if ((e.responsible ?? "builder") === "builder") { delay += d; cost += c; }
    if (e.evidence) withEvidence++; else warnings.push(`No evidence attached: ${e.title} (${e.date}) — add photos, messages or protocol.`);
    return { name: `${e.date} · ${e.title}`, detail: `${e.type} · +${d}d · R$ ${c.toFixed(2)} · ${e.responsible ?? "builder"}`, status: e.evidence ? "evidence" : "no-evidence", value: c };
  });
  const coverage = Math.round(100 * withEvidence / sorted.length);
  const score = coverage;
  if (delay > 0) warnings.push(`Builder-attributed delay totals ${delay} days — compare with the contract deadline and penalty clause.`);
  return { count: sorted.length, score, metrics: [{ key: "delay", value: delay }, { key: "cost", value: cost.toFixed(2) }, { key: "coverage", value: coverage + "%" }], items, warnings };
}
export function chartSvg(): string {
  const s = analyze(DEMO); const mx = Math.max(1, ...s.items.map((i) => Math.abs(i.value)));
  const bars = s.items.map((it, i) => { const w = Math.max(8, 560 * Math.abs(it.value) / mx); const y = 70 + i * 64;
    const label = it.name.slice(0, 44).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return `<text x="30" y="${y + 22}" fill="#dbeafe" font-size="17">${label}</text><rect x="30" y="${y + 30}" width="${w.toFixed(1)}" height="18" rx="9" fill="${i % 2 ? "#38bdf8" : "#fb923c"}"/><text x="${(40 + w).toFixed(1)}" y="${y + 45}" fill="#fff" font-size="16">${it.value}</text>`; }).join("\n");
  const h = 110 + s.items.length * 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${h}" viewBox="0 0 760 ${h}"><rect width="760" height="${h}" fill="#070b14"/><text x="30" y="42" fill="#fff" font-size="24" font-weight="bold">ARA 1533 — Construction Dispute Log</text>\n${bars}\n</svg>\n`;
}

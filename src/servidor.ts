import { createServer } from "node:http";
import type { Server } from "node:http";
import { analyze, DEMO } from "./core.ts";
import { PAGE } from "./pagina.ts";
export const PORTA = 15330;
export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const json = (code: number, body: unknown) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
    try {
      if (req.method === "GET" && url.pathname === "/") { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(PAGE); }
      else if (req.method === "GET" && url.pathname === "/api/health") json(200, { ok: true, agente: "ara1533", porta: PORTA });
      else if (req.method === "GET" && url.pathname === "/api/demo") json(200, analyze(DEMO));
      else if (req.method === "POST" && url.pathname === "/api/log") {
        const chunks: Buffer[] = []; for await (const c of req) chunks.push(c as Buffer);
        json(200, analyze(JSON.parse(Buffer.concat(chunks).toString("utf-8"))));
      } else json(404, { error: "not found" });
    } catch (e) { json(400, { error: e instanceof Error ? e.message : String(e) }); }
  });
}
export function servir(porta = PORTA): Server {
  const s = criarServidor();
  s.listen(porta, "127.0.0.1", () => console.log(`ARA 1533 Construction Dispute Log at http://127.0.0.1:${porta}`));
  return s;
}

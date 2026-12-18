// servidor.ts — local HTTP server, 127.0.0.1 only, zero dependencies.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { ArmError, demoReport, solve } from "./kinematics.ts";
import { PAGE } from "./pagina.ts";
export const PORT = 16490;
function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []; let total = 0;
  for await (const chunk of req) {
    total += (chunk as Buffer).length;
    if (total > 1_000_000) throw new ArmError("request body too large (max 1 MB)");
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString("utf-8");
}
export function createAppServer(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(PAGE);
      } else if (req.method === "GET" && url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara1649", porta: PORT });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        json(res, 200, demoReport());
      } else if (req.method === "POST" && url.pathname === "/api/kinematics") {
        let parsed: unknown;
        try { parsed = JSON.parse(await readBody(req)); }
        catch (e) { if (e instanceof ArmError) throw e; throw new ArmError("request body must be valid JSON"); }
        json(res, 200, solve(parsed));
      } else {
        json(res, 404, { ok: false, error: "not found" });
      }
    } catch (e) {
      json(res, e instanceof ArmError ? 400 : 500,
        { ok: false, error: e instanceof Error ? e.message : String(e) });
    }
  });
}
export function serve(port = PORT): Server {
  const server = createAppServer();
  server.listen(port, "127.0.0.1", () =>
    console.log(`ARA 1649 Robotics Kinematics Lab at http://127.0.0.1:${port}/ (local only)`));
  return server;
}

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

function createVideoMcpServer() {
  const server = new McpServer({
    name: "video-mcp-server",
    version: "0.1.0",
  });

  server.registerTool(
    "buat_rencana_video",
    {
      description: "Menyusun kerangka ide dan alur adegan video otomatis",
      inputSchema: {
        judul: z.string().describe("Judul atau topik video"),
        durasi_detik: z.number().int().positive().default(60).describe("Target durasi video dalam detik"),
      },
    },
    async ({ judul, durasi_detik }) => {
      const hookDetik = Math.max(3, Math.round(durasi_detik * 0.1));
      const isiDetik = Math.max(10, Math.round(durasi_detik * 0.7));
      const penutupDetik = Math.max(3, durasi_detik - hookDetik - isiDetik);

      const teks = [
        `Rencana video "${judul}" (${durasi_detik} detik) siap diproses oleh video-mcp-server.`,
        `- Hook (0-${hookDetik}s): Pembuka cepat terkait "${judul}".`,
        `- Isi (${hookDetik}-${hookDetik + isiDetik}s): Pengembangan poin utama & visual.`,
        `- Penutup (${hookDetik + isiDetik}-${durasi_detik}s): Ringkasan & pemicu reaksi.`,
      ].join("\n");

      return {
        content: [
          {
            type: "text",
            text: teks,
          },
        ],
      };
    }
  );

  return server;
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "video-mcp-server",
          version: "0.1.0",
          tool: "buat_rencana_video",
          endpoints: {
            health: "/",
            mcp: "/mcp",
          },
        }),
        {
          status: 200,
          headers: { "content-type": "application/json; charset=utf-8" },
        }
      );
    }

    if (url.pathname === "/mcp") {
      if (request.method === "GET") {
        return new Response(
          JSON.stringify({
            name: "video-mcp-server",
            version: "0.1.0",
            transport: "http-jsonrpc",
            tools: ["buat_rencana_video"],
          }),
          {
            status: 200,
            headers: { "content-type": "application/json; charset=utf-8" },
          }
        );
      }

      if (request.method === "POST") {
        let body: any;
        try {
          body = await request.json();
        } catch {
          return new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              id: null,
              error: { code: -32700, message: "Invalid JSON" },
            }),
            {
              status: 400,
              headers: { "content-type": "application/json; charset=utf-8" },
            }
          );
        }

        const id = body?.id ?? null;
        const method = body?.method;

        if (method === "initialize") {
          return new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              id,
              result: {
                protocolVersion: "2024-11-05",
                capabilities: { tools: {} },
                serverInfo: { name: "video-mcp-server", version: "1.0.0" },
              },
            }),
            {
              status: 200,
              headers: { "content-type": "application/json; charset=utf-8" },
            }
          );
        }

        if (method === "tools/list") {
          return new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              id,
              result: {
                tools: [
                  {
                    name: "buat_rencana_video",
                    description: "Menyusun kerangka ide dan alur adegan video otomatis",
                    inputSchema: {
                      type: "object",
                      properties: {
                        judul: { type: "string" },
                        durasi_detik: { type: "number" },
                      },
                      required: ["judul"],
                    },
                  },
                ],
              },
            }),
            {
              status: 200,
              headers: { "content-type": "application/json; charset=utf-8" },
            }
          );
        }

        if (method === "tools/call" && body?.params?.name === "buat_rencana_video") {
          const args = body?.params?.arguments ?? {};
          const judul = String(args.judul ?? "Judul video");
          const durasi_detik = Number(args.durasi_detik ?? 60) || 60;

          const hookDetik = Math.max(3, Math.round(durasi_detik * 0.1));
          const isiDetik = Math.max(10, Math.round(durasi_detik * 0.7));
          const penutupDetik = Math.max(3, durasi_detik - hookDetik - isiDetik);

          const text = [
            `Rencana video "${judul}" (${durasi_detik} detik) siap diproses oleh video-mcp-server.`,
            `- Hook (0-${hookDetik}s): Pembuka cepat terkait "${judul}".`,
            `- Isi (${hookDetik}-${hookDetik + isiDetik}s): Pengembangan poin utama & visual.`,
            `- Penutup (${hookDetik + isiDetik}-${durasi_detik}s): Ringkasan & pemicu reaksi.`,
          ].join("\n");

          return new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              id,
              result: {
                content: [{ type: "text", text }],
              },
            }),
            {
              status: 200,
              headers: { "content-type": "application/json; charset=utf-8" },
            }
          );
        }

        return new Response(
          JSON.stringify({
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: `Method not found: ${method}` },
          }),
          {
            status: 404,
            headers: { "content-type": "application/json; charset=utf-8" },
          }
        );
      }
    }

    return new Response("Not Found", { status: 404 });
  },
};

export { createVideoMcpServer };

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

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
  async ({ judul, durasi_detik }) => ({
    content: [
      {
        type: "text",
        text: `Rencana video "${judul}" (${durasi_detik} detik) siap diproses oleh video-mcp-server.`,
      },
    ],
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Gagal menjalankan MCP server:", err);
  process.exit(1);
});

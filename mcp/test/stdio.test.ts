import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const serverPath = fileURLToPath(new URL("../src/index.ts", import.meta.url));

async function rpc(
  child: ReturnType<typeof spawn>,
  lines: ReturnType<typeof createInterface>,
  message: unknown,
): Promise<Record<string, unknown>> {
  child.stdin?.write(`${JSON.stringify(message)}\n`);
  const [line] = (await once(lines, "line")) as [string];
  return JSON.parse(line) as Record<string, unknown>;
}

describe("stdio transport", () => {
  it("initializes and lists tools", async () => {
    const child = spawn(process.execPath, ["--import", "tsx", serverPath], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    const lines = createInterface({ input: child.stdout! });

    try {
      const initialized = await rpc(child, lines, {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "xswap-stdio-test", version: "1.0.0" },
        },
      });
      expect(initialized.result).toMatchObject({
        serverInfo: { name: "xswap" },
      });

      child.stdin?.write(
        `${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`,
      );

      const listed = await rpc(child, lines, {
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
        params: {},
      });
      const tools = (listed.result as { tools: Array<{ name: string }> }).tools.map((tool) => tool.name);
      expect(tools).toEqual(
        expect.arrayContaining([
          "search_currencies",
          "get_quote",
          "create_swap",
          "get_swap_status",
          "create_payment_link",
          "get_payment_link",
        ]),
      );
    } finally {
      lines.close();
      child.kill("SIGTERM");
      await once(child, "exit").catch(() => undefined);
    }
  });
});

import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport } from "@modelcontextprotocol/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createServer } from "../src/server.ts";
import { jsonResponse, quote } from "./helpers.ts";

const TOOL_NAMES = [
  "search_currencies",
  "get_quote",
  "create_swap",
  "get_swap_status",
  "create_payment_link",
  "get_payment_link",
];

describe("MCP server", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists the six xswap tools over an in-memory session", async () => {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const server = createServer({
      fetchImpl: vi.fn(async () => jsonResponse({ total: 0, currencies: [] })) as unknown as typeof fetch,
    });
    await server.connect(serverTransport);

    const client = new Client({ name: "xswap-test", version: "1.0.0" });
    await client.connect(clientTransport);

    const listed = await client.listTools();
    expect(listed.tools.map((tool) => tool.name).sort()).toEqual([...TOOL_NAMES].sort());
    const search = listed.tools.find((tool) => tool.name === "search_currencies");
    expect(search?.inputSchema).toMatchObject({
      type: "object",
      required: ["query"],
    });

    await client.close();
    await server.close();
  });

  it("calls get_quote and returns the API payload", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse(quote)),
    );

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const server = createServer();
    await server.connect(serverTransport);
    const client = new Client({ name: "xswap-test", version: "1.0.0" });
    await client.connect(clientTransport);

    const result = await client.callTool({
      name: "get_quote",
      arguments: { from: "btc", to: "eth", amount: "0.01" },
    });
    const text = result.content.find((block) => block.type === "text");
    expect(text && "text" in text ? JSON.parse(text.text).estimatedAmount : null).toBe("0.294195");

    await client.close();
    await server.close();
  });

  it("rejects invalid tool arguments before calling the API", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(quote));
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const server = createServer({ fetchImpl: fetchImpl as unknown as typeof fetch });
    await server.connect(serverTransport);
    const client = new Client({ name: "xswap-test", version: "1.0.0" });
    await client.connect(clientTransport);

    const result = await client.callTool({
      name: "get_quote",
      arguments: { from: "btc", to: "eth", amount: "not-a-number" },
    });
    expect(result.isError).toBe(true);
    expect(fetchImpl).not.toHaveBeenCalled();

    await client.close();
    await server.close();
  });
});

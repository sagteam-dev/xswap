# XSwap MCP Docker image

stdio-to-HTTP bridge for `https://xswap.to/mcp`.

```bash
docker build -f packages/docker/Dockerfile -t xswap-mcp .
docker run --rm -i xswap-mcp
```

The image label `io.modelcontextprotocol.server.name` is `io.github.sagteam-dev/xswap`.

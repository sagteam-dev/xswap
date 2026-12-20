FROM node:22-alpine

LABEL org.opencontainers.image.title="xswap-mcp" \
      org.opencontainers.image.description="stdio-to-HTTP bridge for the hosted xswap.to MCP server" \
      org.opencontainers.image.source="https://github.com/sagteam-dev/xswap" \
      org.opencontainers.image.url="https://xswap.to/developers/" \
      org.opencontainers.image.documentation="https://xswap.to/developers/" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="xswap.to" \
      io.modelcontextprotocol.server.name="io.github.sagteam-dev/xswap"

WORKDIR /app
COPY packages/npm/package.json /app/package.json
COPY packages/npm/bin/xswap-mcp.js /app/bin/xswap-mcp.js

ENV NODE_ENV=production
USER node
ENTRYPOINT ["node", "/app/bin/xswap-mcp.js"]

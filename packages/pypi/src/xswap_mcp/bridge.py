"""Forward MCP JSON-RPC from stdio to https://xswap.to/mcp."""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from typing import Any

ENDPOINT = os.environ.get("XSWAP_MCP_URL", "https://xswap.to/mcp")
USER_AGENT = "xswap-mcp-bridge/1.0.0 (+https://github.com/sagteam-dev/xswap)"


class Bridge:
    def __init__(self, endpoint: str = ENDPOINT) -> None:
        self.endpoint = endpoint
        self.session_id: str | None = None
        self.protocol_version = "2025-03-26"

    def forward(self, message: dict[str, Any]) -> Any:
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "User-Agent": USER_AGENT,
            "MCP-Protocol-Version": self.protocol_version,
        }
        if self.session_id:
            headers["Mcp-Session-Id"] = self.session_id

        request = urllib.request.Request(
            self.endpoint,
            data=json.dumps(message).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        try:
            with urllib.request.urlopen(request) as response:
                session = response.headers.get("Mcp-Session-Id")
                if session:
                    self.session_id = session
                if response.status in (202, 204):
                    return None
                body = response.read().decode("utf-8")
                content_type = response.headers.get("Content-Type", "")
        except urllib.error.HTTPError as error:
            session = error.headers.get("Mcp-Session-Id") if error.headers else None
            if session:
                self.session_id = session
            if error.code in (202, 204):
                return None
            body = error.read().decode("utf-8")
            content_type = error.headers.get("Content-Type", "") if error.headers else ""
            if not body:
                raise RuntimeError(f"HTTP {error.code} from {self.endpoint}") from error

        if not body:
            return None
        payload = parse_sse(body) if "text/event-stream" in content_type else json.loads(body)
        if isinstance(payload, dict):
            result = payload.get("result")
            if isinstance(result, dict) and result.get("protocolVersion"):
                self.protocol_version = str(result["protocolVersion"])
        return payload


def parse_sse(text: str) -> Any:
    events: list[Any] = []
    for block in text.split("\n\n"):
        data = "".join(
            line[5:].strip() for line in block.splitlines() if line.startswith("data:")
        )
        if data:
            events.append(json.loads(data))
    if not events:
        return None
    return events[0] if len(events) == 1 else events


def write(message: Any) -> None:
    sys.stdout.write(json.dumps(message, separators=(",", ":")) + "\n")
    sys.stdout.flush()


def main() -> None:
    bridge = Bridge()
    for raw in sys.stdin:
        line = raw.strip()
        if not line:
            continue
        try:
            message = json.loads(line)
        except json.JSONDecodeError:
            write({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}})
            continue
        try:
            response = bridge.forward(message)
        except Exception as error:  # noqa: BLE001 - bridge must stay alive and report the failure
            request_id = message.get("id") if isinstance(message, dict) else None
            if request_id is None:
                continue
            write(
                {
                    "jsonrpc": "2.0",
                    "id": request_id,
                    "error": {"code": -32000, "message": str(error)},
                }
            )
            continue
        if response is None:
            continue
        if isinstance(response, list):
            for item in response:
                write(item)
        else:
            write(response)


if __name__ == "__main__":
    main()

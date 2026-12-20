import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"


class BridgeTest(unittest.TestCase):
    def test_initialize_and_list_tools(self) -> None:
        proc = subprocess.Popen(
            [sys.executable, "-m", "xswap_mcp"],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            cwd=ROOT,
            env={**dict(**{k: v for k, v in __import__("os").environ.items()}), "PYTHONPATH": str(SRC)},
        )
        assert proc.stdin and proc.stdout
        try:
            proc.stdin.write(
                json.dumps(
                    {
                        "jsonrpc": "2.0",
                        "id": 1,
                        "method": "initialize",
                        "params": {
                            "protocolVersion": "2025-03-26",
                            "capabilities": {},
                            "clientInfo": {"name": "xswap-pypi-bridge-test", "version": "1.0.0"},
                        },
                    }
                )
                + "\n"
            )
            proc.stdin.flush()
            initialized = json.loads(proc.stdout.readline())
            self.assertEqual(initialized["result"]["serverInfo"]["name"], "xswap")

            proc.stdin.write(json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}) + "\n")
            proc.stdin.write(json.dumps({"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}) + "\n")
            proc.stdin.flush()
            listed = json.loads(proc.stdout.readline())
            names = [tool["name"] for tool in listed["result"]["tools"]]
            for name in [
                "search_currencies",
                "get_quote",
                "create_swap",
                "get_swap_status",
                "create_payment_link",
                "get_payment_link",
            ]:
                self.assertIn(name, names)
        finally:
            if proc.stdin:
                proc.stdin.close()
            if proc.stdout:
                proc.stdout.close()
            if proc.stderr:
                proc.stderr.close()
            proc.kill()
            proc.wait(timeout=5)


if __name__ == "__main__":
    unittest.main()

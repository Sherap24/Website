# /// script
# requires-python = ">=3.12"
# dependencies = ["mcp>=2.4,<3"]
# ///
"""Records the MCP calls replayed on the homepage: uv run scripts/record-mcp-session.py

It starts the published NotADegen server the way an assistant would, makes the calls below and saves
exactly what comes back. No AI takes part. The record is pinned to one commit, so a new run returns
the same answers.
"""

import asyncio
import json
import os
from datetime import UTC, datetime
from pathlib import Path

from mcp import Client, StdioServerParameters
from mcp.client.stdio import stdio_client

REF = "b6d96557998bea9bcc82d62c3525f35db69f72ca"
SERVER = "https://raw.githubusercontent.com/Sherap24/NotADegen/main/mcp_server/server.py"
OUT = Path(__file__).resolve().parent.parent / "public/projects/notadegen/mcp-session.json"
CALLS = {
    "forecast": ("find_forecasts", {"club": "Fulham", "opponent": "Arsenal"}),
    "verdict": ("model_scores", {"window": "T-24h"}),
    "unknown": ("find_forecasts", {"club": "Arsenal", "kickoff_from": "2027-05-01"}),
    "missing": ("record_status", {}),
}


async def main() -> None:
    server = StdioServerParameters(command="uv", args=["run", SERVER, "--ref", REF], env=dict(os.environ))
    session = {"server": SERVER, "record_ref": REF, "recorded_at_utc": datetime.now(UTC).isoformat(), "calls": {}}
    async with Client(stdio_client(server)) as client:
        for name, (tool, args) in CALLS.items():
            result = await client.call_tool(tool, args)
            assert not result.is_error, result.content
            session["calls"][name] = {"tool": tool, "args": args, "result": result.structured_content}
    OUT.write_text(json.dumps(session, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


asyncio.run(main())

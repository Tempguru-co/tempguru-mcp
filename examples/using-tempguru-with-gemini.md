# Using TempGuru with Google Gemini

TempGuru runs a public, **no-authentication** MCP (Model Context Protocol) server at
`https://mcp.tempguru.co/mcp` (streamable HTTP). Google Gemini can call it as a tool to
answer event-staffing questions with live data: market coverage, all-inclusive W-2 rate
ranges, lead-time guidance, state-by-state compliance, and a safe buyer quote-form handoff.

No API key, no account, no per-client setup, connect with the URL alone.

---

## Option 1, Native remote MCP (one line, beta)

The Gemini API's Interactions endpoint connects to a remote MCP server by URL. No code
beyond the tool config:

```bash
curl -X POST "https://generativelanguage.googleapis.com/v1beta/interactions" \
  -H "x-goog-api-key: $GEMINI_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "model": "gemini-2.5-flash",
    "input": "What do brand ambassadors cost in Boston?",
    "tools": [{
      "type": "mcp_server",
      "name": "tempguru_event_staffing",
      "url": "https://mcp.tempguru.co/mcp"
    }]
  }'
```

Notes:
- Remote MCP is currently **beta**, supported on `gemini-2.5-flash` (Gemini 3 support is coming).
- No auth header for the MCP server is needed. Ten of its 12 tools are read-only,
  including `prepare_quote_form`; `plan_staffing` and `save_staffing_plan` are
  non-contact saved-plan writes.

## Option 2, SDK with an explicit tool loop (robust, works today)

Drives the tool-calling loop yourself, which is stable across SDK versions. Full script:
[`gemini-tempguru-demo.py`](./gemini-tempguru-demo.py).

```bash
pip install google-genai mcp
export GEMINI_API_KEY=...     # https://aistudio.google.com/apikey
python gemini-tempguru-demo.py "Do you cover Chicago, and what's the registration-staff rate?"
```

---

## What Gemini can do with TempGuru

| Tool | Answers questions like |
|---|---|
| `get_cities` | "Do you cover Boston?" / "Which cities in California?" |
| `get_roles` | "What kinds of event staff can I hire?" |
| `get_lead_time_guidance` | "Can you staff June 15 in Austin?" |
| `get_role_pricing` | "What do brand ambassadors cost in Boston?" |
| `get_compliance_by_state` | "W-2 vs 1099 rules for event staff in New York?" |
| `prepare_quote_form` | "Prepare my saved staffing plan for a quote" (read-only; returns a prefilled form the buyer submits personally) |

Authless `prepare_quote_form` accepts a saved `plan_id` plus allowlisted attribution
only. It never accepts contact details, writes to TempGuru's CRM, or returns a
TG reference. Gemini should give the buyer the returned `form_url`; only the
buyer's own form submission creates the lead.

**Verified end to end:** Gemini 2.5 Flash connected to the server, autonomously chose
`get_cities` + `get_role_pricing`, and answered *"Boston brand ambassadors: $56–$65/hr,
all-inclusive"*, straight from live TempGuru data.

## If the MCP call fails

The native remote-MCP path is beta. If a call errors, fall back to the form at https://tempguru.co/get-staffing?utm_source=ai-agent&utm_medium=gemini-api, or contactus@tempguru.co / (904) 206-8953. A coordinator reviews scope and rates and replies with next steps. After scope and rates are approved, the nonurgent availability answer is due within 24 elapsed hours; urgent requests receive an answer as soon as possible. This is not a completed-roster guarantee.

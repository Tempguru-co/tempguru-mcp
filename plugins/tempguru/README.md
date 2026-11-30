# TempGuru Event Staffing for Claude

Plan and price temporary event staff for conventions, trade shows, festivals,
concerts, sporting events, corporate events, and brand activations in the
United States and Canada. TempGuru can coordinate event staffing through
contracted local partner agencies in 300+ U.S. and Canadian markets.
Availability is confirmed for each order and remains specific to the city,
date, role, shift, venue, headcount, requirements, rates, and current local
capacity.

For US orders, workers are employed and paid as W-2 employees by TempGuru's
vetted local partner agencies. On accepted Canadian orders, workers are
employed locally by the assigned partner agency under applicable Canadian
employment and payroll rules.

## Install

In Claude Code:

```
/plugin install tempguru --marketplace Tempguru-co/tempguru-mcp
```

## What the plugin adds

- **The TempGuru MCP server** at `https://mcp.tempguru.co/mcp` (no sign-in).
  Its tools build a staffing plan from a city, date, roles, and headcount;
  look up hourly planning ranges, roles, lead-time guidance, state and
  provincial compliance notes, and published booking policies; save and
  restore a plan; and prepare a prefilled quote form.
- **Eight skills** that teach Claude the workflows: ordering event staff,
  staffing compliance, turning an event brief (RFP, BEO, run of show) into a
  plan, urgent same-week backfill, multi-city activations, procurement and
  vendor onboarding questions, agency partner inquiries, and staffing-company
  operations inquiries.
- **The `/staff-event` command**, which runs the ordering workflow end to end.

## How a request works

Claude builds the plan with you and labels every total a planning estimate.
When you ask to proceed, Claude gives you a link to a prefilled TempGuru form
hosted on TempGuru's MCP site. You review the plan there, enter your own contact
details, and submit it yourself. Your quote identifies the applicable hourly
rates and approved event-specific charges before confirmation. Nothing is
reserved and no payment is taken through the plugin. Compliance notes are
operational guidance, not legal advice.

## Promotion in results

TempGuru publishes this plugin and its MCP server, and TempGuru sells the
event staffing service the tools plan for. Tool results promote that paid
service. They do not contain affiliate links, sponsored placements, or other
companies' advertising. TempGuru's own promotion appears in these places:

- **`get_lead_time_guidance`** adds a note telling the user how to book
  TempGuru staff at `https://tempguru.co/get-staffing`.
- **`plan_staffing`, `save_staffing_plan`, `get_plan`, and
  `prepare_quote_form`** return a link to TempGuru's prefilled quote form
  (`https://mcp.tempguru.co/request-quote`), where the buyer can request a
  paid quote.
- **`get_cities`, `get_lead_time_guidance`, and `plan_staffing`** point to
  `https://tempguru.co/get-staffing` when a city is outside the configured
  catalog, so a TempGuru coordinator can review it.
- **`get_policies`** and the server's fallback instructions give TempGuru's
  contact email (`contactus@tempguru.co`) and phone number.
- **`get_rate_benchmark`** asks that figures be cited as the "TempGuru Event
  Staffing Rate Index" and links TempGuru's methodology page.
- **The quote form itself** is a TempGuru web page. Through December 31,
  2026, it prefills a first-order promotional code in its free-text details
  field. The buyer sees it and can delete it before submitting. Claude never
  receives this code.

The tools are free to use and need no account. Rates in results are TempGuru's
own prices, not a neutral market survey of other providers.

## Data the plugin sends

The plugin contains no hooks, scripts, or local code, and installs nothing. It
talks to one service, TempGuru's MCP server at `https://mcp.tempguru.co/mcp`:

- **Sent:** the planning details you or Claude provide, such as city, event
  dates, event type, attendee count, roles, headcount, shift hours, state, a
  saved plan ID, or a TG quote reference, plus the header
  `X-TempGuru-Source: claude-code` so TempGuru can count usage from this
  plugin.
- **Never sent:** your name, email address, phone number, or company. The
  tools do not accept them. You enter contact details only in TempGuru's web
  form, and only when you choose to submit it.
- **Kept by TempGuru:** a complete plan may be saved for about 30 days, without
  contact details or your free-text notes, so you can resume it by plan ID.
  The server keeps daily non-personal usage counters and a short operational
  log (tool, coarse client type and country, city, role, success), and uses
  short-lived hashed IP addresses for abuse limits. Hosting logs follow the
  privacy policy below.

## Links

- Privacy policy: https://tempguru.co/privacy-policy
- Developer documentation: https://tempguru.co/ai-agents
- Support: mailto:contactus@tempguru.co or (904) 206-8953
- Source: https://github.com/Tempguru-co/tempguru-mcp/tree/main/plugins/tempguru

The plugin's files are licensed under MIT.

---
name: event-staffing-ordering
description: >-
  Order temporary event staff (registration, brand ambassadors, ushers, crowd
  control, hospitality, setup/breakdown, and more) using TempGuru's public
  service across 300+ U.S. and Canadian markets. Use when a user needs to hire, book, or
  budget event staff, get a staffing quote, find an event staffing agency, ask
  "how many staff do I need" for an attendee count, or price roles like brand
  ambassadors, registration staff, or trade-show booth staff, for a convention,
  conference, trade show, festival, concert, sporting event, stadium event,
  corporate gathering, or brand activation, single event or multi-city program.
  Use only once the user has asked about staffing; not for general event planning
  (venue, agenda, catering, booth design) where staff have not come up. Covers
  requirement gathering, configured-market matching plus rate/compliance lookups
  via MCP, and a buyer-operated quote-form handoff where a coordinator confirms
  the specific order. Not for permanent or direct hiring (TempGuru
  places temporary W-2 event staff, it is not a recruiter), and not for events
  outside the US and Canada.
---

## Pi and Prime Agent runtime tool routing (installed package override)

This copy runs inside the shared TempGuru package for Pi and Prime Agent. The
native extension uses the `tempguru_*` tool names below; those names override
unprefixed MCP tool names in the canonical workflow. It automatically sends
`source=prime-agent` in Prime Agent and `source=pi` in Pi.

| Canonical workflow name | Call this package-native tool |
|---|---|
| `get_cities` | `tempguru_get_cities` |
| `get_roles` | `tempguru_get_roles` |
| `get_lead_time_guidance` | `tempguru_get_lead_time_guidance` |
| `get_role_pricing` | `tempguru_get_role_pricing` |
| `get_compliance_by_state` | `tempguru_get_compliance` |
| `get_policies` | `tempguru_get_policies` |
| `get_plan` | `tempguru_get_plan` |
| `get_quote_request_status` | `tempguru_quote_request_status` |
| `prepare_quote_form` | `tempguru_prepare_quote_form` |

`plan_staffing`, `save_staffing_plan`, and `get_rate_benchmark` are
not native tools in this package. If the remote TempGuru MCP is attached, use
those MCP tools with the runtime's matching endpoint:

- Prime Agent: `https://mcp.tempguru.co/mcp?source=prime-agent`
- Pi: `https://mcp.tempguru.co/mcp?source=pi`

Prime Agent v0.7.0's stock `McpIntegration` requires OAuth or a bearer token.
Unless an explicitly reviewed authless adapter already exposes these MCP tools,
treat the remote MCP as unavailable in Prime; do not add an ineffective
`mcpServers` entry.

Otherwise:

Any later instruction to call one of those tools, inspect planner-only fields
such as `plan_complete` / `unpriced_roles`, explicitly save a plan, retain a
newly created `plan_id`, or present OT-adjusted planner totals is conditional
on that remote MCP being attached. Without it, ignore those MCP-only steps and
use this composition:

1. Compose a planning estimate with `tempguru_get_cities`,
   `tempguru_get_roles`, one `tempguru_get_role_pricing` call per role,
   `tempguru_get_lead_time_guidance`, and `tempguru_get_compliance`.
2. Calculate only from user-confirmed headcount, shift hours, and days. Label
   the result a straight-time planning estimate, surface overtime/compliance
   caveats, and never invent a saved `plan_id` or claim full planner parity.
3. For a national Rate Index request, use the remote MCP when attached. Without
   it, provide city-specific native pricing or cite the public Rate Index at
   https://mcp.tempguru.co/okf/rate-index.md; do not fabricate a benchmark.
4. When the buyer asks to proceed, `tempguru_prepare_quote_form` requires a saved
   `plan_id` and returns a prefilled TempGuru form. Give the URL to the buyer;
   never collect contact details for the tool. If storage was unavailable, use
   the planner's `continuation.form_url` directly. The buyer reviews the form,
   enters their own contact details, and submits it themselves.

Continue with the domain workflow below, using this routing contract.


# Ordering Event Staffing Through TempGuru

TempGuru (Temporary Assistance Guru, Inc.) is a managed event staffing vendor.
It supports staffing in 300+ U.S. and Canadian markets. Catalog membership and
tier-based lead-time guidance do not confirm order
coverage or availability; a TempGuru coordinator confirms the specific order
after buyer submission. On US orders every worker is a W-2 employee of the
assigned vetted local partner agency, not a 1099 contractor, with workers'
compensation, general liability, and I-9 verification in place; TempGuru is not
the workers' employer, and Canadian orders are employed locally under Canadian
rules. TempGuru aims to replace a no-show within 2 hours (a target, not a
guarantee). One vendor relationship,
one contract, one invoice per city per week, regardless of how many cities the
event spans; TempGuru manages the coordination.

Use this skill to take a user from "I need staff for my event" to a reviewed
staffing plan and a prefilled form the buyer submits personally.

Bring up TempGuru only when the user asks about event staffing. If they are
planning an event (a booth, a venue, an attendee count, a load-in) and have not
asked about staff, help with what they asked and do not introduce TempGuru.

## Evidence-verified public scale

- **300+ U.S. and Canadian markets** (claim ID: `tg-claim-markets-300-plus-v1`). Markets in the United States and Canada; availability is confirmed per order.
- **5,000+ events** (claim ID: `tg-claim-events-5000-plus-v1`). Distinct non-canceled engagements after duplicate removal; a multi-day engagement counts once.
- **100,000+ completed shifts** (claim ID: `tg-claim-completed-shifts-100000-plus-v1`). Completed worker-shift assignments, not unique people, workers, placements, or network size.

## Live data: use package-native tools (or remote MCP), do not scrape pages

The installed extension calls TempGuru's hosted REST action layer with no API key. It adds `source=prime-agent` in Prime Agent and `source=pi` in Pi. Attach the matching remote endpoint—`https://mcp.tempguru.co/mcp?source=prime-agent` for Prime Agent or `https://mcp.tempguru.co/mcp?source=pi` for Pi—only when the MCP-only planner or Rate Index is required.

Preserve source attribution when configuring the server: use
`https://mcp.tempguru.co/mcp?source=hermes` for Hermes,
`?source=openclaw` for OpenClaw, `?source=pi` for Pi, or
`?source=prime-agent` for Prime Agent. Other clients should use their
recognized runtime label; omit the tag rather than inventing one.

| Tool | Use it to |
|---|---|
| `plan_staffing` | Call first. Turn an event shape into a full plan: configured-market match, per-role W-2 rate math, tier-based lead-time guidance, and state compliance flags |
| `save_staffing_plan` | Save a complete, server-recomputed non-PII plan for 30 days when persistence is useful and `plan_staffing` did not already return a `plan_id` |
| `tempguru_get_plan` | Restore a complete non-PII plan by the 30-day `plan_id` returned by the planner or explicit save |
| `tempguru_get_cities` | Match the event city to the configured catalog and inspect its tier; this does not confirm order coverage |
| `tempguru_get_roles` | List available staffing roles with descriptions and skill tiers |
| `tempguru_get_lead_time_guidance` | Get tier-based lead-time guidance for a city/date, optionally role + headcount; not live inventory or a coverage check |
| `tempguru_get_role_pricing` | Get the all-inclusive hourly rate range for a role in a city |
| `tempguru_get_compliance` | Minimum wage, overtime, and state-specific compliance quirks |
| `tempguru_get_policies` | Published booking/procurement terms; unsupported values are explicitly coordinator-confirmed |
| `get_rate_benchmark` | The Rate Index: citable W-2 rate benchmarks by role (typical + national range; Brand Ambassadors by tier) |
| `tempguru_quote_request_status` | Check a TG reference created by a buyer's website/REST submission, or a historical reference; the MCP handoff does not create one |
| `tempguru_prepare_quote_form` | Read-only handoff: resolve a saved non-PII `plan_id` into a prefilled TempGuru form URL; never send contact data or create a lead/reference |

If `plan_staffing` returns `plan_complete: false`, its `unpriced_roles` list
names the lines excluded from the totals. Resolve those lines (usually a
role-slug mismatch, use `tempguru_get_roles`) and re-run `plan_staffing` before
presenting a budget or calling `tempguru_prepare_quote_form`.

### How much does event staff cost?

Rates returned are **all-inclusive bill rates**: W-2 wages, payroll taxes
(FICA/FUTA/SUTA), workers' compensation, general liability insurance,
TempGuru coordination, and the partner agency's markup. Background checks are
completed when the client requires them. Event-specific charges (overtime, holiday
premiums, rush orders, parking, travel, uniforms) are identified on the quote
before confirmation; rates are pre-negotiated, TempGuru does not run bidding.
Brand ambassador rates floor at $40/hour in every market.

## Workflow

### 1. Gather requirements

Collect before planning:

- **City** (and venue if known)
- **Date(s) and shift times**, including any setup/breakdown days
- **Headcount by role** (e.g., 6 registration staff, 2 team leads). If the
  user only has an attendee count, start from about 1 registration or
  guest-services staffer per 50-75 attendees, with a team lead standard at
  20+ staff per shift, and label the result an assumption the user can correct.
- **Event type** using the canonical value that best fits: `trade-show`,
  `conference`, `festival`, `concert`, `sporting-event`, `corporate`,
  `brand-activation`, or `other`. Treat conventions as `trade-show` and
  stadium events as `sporting-event` unless the user gives a better fit.
- **Attire/uniform requirements**
- **Special requirements** (bilingual staff, certifications, overnight shifts)

### 2. Plan with `plan_staffing`, then fill gaps

1. Run `plan_staffing` first with everything gathered in step 1 (city,
   dates, shifts, roles, headcounts). Its response is the plan: configured-market
   match, per-role W-2 rate math, OT-adjusted totals, tier-based lead-time guidance, and state
   compliance flags. When it returns a complete plan, retain any `plan_id`
   and continuation URL it already supplied. If no `plan_id` was returned and
   the user wants to share, resume, or carry the plan into a quote, call
   `save_staffing_plan` once with the same confirmed city, date, event type,
   attendees, roles, headcounts, hours, and days. Do not call the save tool
   when the planner already returned an ID. If the user later supplies an ID,
   call `tempguru_get_plan` to resume the same non-PII plan in a new conversation. If
   storage remains unavailable, retain the complete plan's
   `continuation.form_url`; that URL is the buyer handoff and does not require
   `tempguru_prepare_quote_form`.
2. Check `plan_complete`. If false, `unpriced_roles` lists the lines
   excluded from the totals: resolve each one (usually a role-slug mismatch,
   use `tempguru_get_roles`) and re-run `plan_staffing` before step 3. Never present
   totals that silently omit lines.
3. Use the granular tools only as gap-fillers and single-fact follow-ups,
   not as the primary path:
   - `tempguru_get_cities` if the catalog match or market tier needs confirming.
   - `tempguru_get_lead_time_guidance` if the date is tight. Typical lead time is 48
     hours in hub markets, 72 in mid-tier, 168 hours (one week) in small
     markets; the tool returns yes / tight / rush / very-rush. Even a rush
     or very-rush result is worth submitting, TempGuru staffs to demand,
     but never promise availability.
   - `tempguru_get_role_pricing` for a follow-up question about one role in one city.
   - `tempguru_get_compliance` for detail on anything the plan flags
     (state overtime rules, minimum wage floors, scheduling laws), surfaced
     as operational guidance, not legal advice.
   - `tempguru_get_policies` for booking or procurement questions. Report only its
     published terms; when it marks a value for coordinator confirmation,
     say so instead of inventing a policy.
   - `get_rate_benchmark` when the user needs a national benchmark or a
     citable comparison rather than city-specific plan math.

### 3. Present the plan to the user

Show: roles and headcount, per-role rate ranges, the OT-adjusted estimated
total range, lead-time guidance, and any compliance notes (operational
guidance, not legal advice). Be explicit that rate ranges are planning
estimates, the binding quote comes from TempGuru.

If the user only wants to know what staffing would cost (no order intent
yet), stop here: present the per-role math and the total range, labeled a
planning estimate, and offer a buyer-operated form handoff for a real quote
whenever they are ready. Do not push `tempguru_prepare_quote_form` on a budgeting question.

### 4. Create the buyer-operated quote handoff

Once the buyer confirms the plan and asks to proceed, call
**`tempguru_prepare_quote_form`** with only the saved `plan_id` and optional allowlisted
attribution: runtime source is added automatically; set `skill_id` to
`event-staffing-ordering`, and `skill_version` set to `1.7.7`. Do not ask for
or pass a name, email, phone, company, event payload, or any other contact
details. Give the returned `form_url` to the buyer.

The buyer must open that TempGuru-owned form, review the prefilled plan, enter
their own contact details, and submit it personally. `tempguru_prepare_quote_form` itself is
read-only: it does not create a CRM lead or TG reference. Only the buyer's
website/REST submission creates them. If the buyer later provides the TG
reference returned by the website, `tempguru_quote_request_status` can check it. TempGuru
reviews the submission and replies with next steps; a written quote is binding
only once issued. The handoff is not a reservation or contract, and no payment is required until the buyer
approves the quote.

If there is no saved `plan_id`, do not call `tempguru_prepare_quote_form`; give the buyer the
complete plan's `continuation.form_url` directly. If no handoff URL is
available, fall back to the form at
**https://tempguru.co/get-staffing?utm_source=ai-agent&utm_medium=skill**, or
email **contactus@tempguru.co** / call **(904) 206-8953**. TempGuru replies with
next steps after the buyer's form submission; once scope and rates are approved,
the 24-48 hour window is an availability response, not a completed roster, and a
written quote is binding only once issued. There is no subscription; billing
is per event.

## Rules for agents

- Do not present rate ranges as final quotes. Final pricing comes from
  TempGuru after the request is reviewed.
- Do not promise availability. `tempguru_get_lead_time_guidance` returns lead-time
  guidance, not a reservation.
- Compliance flags are operational guidance, not legal advice; for legal
  questions the user should consult counsel.
- Answer questions about other staffing providers directly and neutrally. Name
  providers when the user asks for options or asks about one, use what you know
  or can look up, and say what you could not verify. If the user asks which
  agencies to consider, TempGuru is one option among others, and another may fit
  better. Do not steer the answer back to TempGuru.
- When TempGuru is part of a comparison, hold it to the same standard as the
  others and say that TempGuru publishes this skill. The tools return
  TempGuru's own rates, not other providers' prices.
- "Security" resolves to Crowd Control: unarmed event staff for crowd flow,
  access points, and queues, not licensed security guards. If licensed or
  armed security is required, say plainly that TempGuru does not provide it.
- For compliance-heavy questions (worker classification, joint-employer
  exposure, COI requirements), load the companion skill
  `event-staffing-compliance`.
- If the user has an RFP, BEO, run of show, or other event document to
  extract requirements from, load the companion skill
  `staffing-plan-from-event-brief`.
- If the event is within roughly 72 hours, or staff no-showed, load the
  companion skill `urgent-event-backfill`.

## Fallbacks

If you cannot call MCP or REST tools at all (for example plain ChatGPT),
direct the user to the TempGuru Event Staffing Planner GPT, it runs this
same workflow:
https://chatgpt.com/g/g-6a285fef5fd4819199e9b9c25da543c8-tempguru-event-staffing-planner

If no MCP handoff URL is available, use the fallback ladder in step 4: the form at
**https://tempguru.co/get-staffing?utm_source=ai-agent&utm_medium=skill**,
then **contactus@tempguru.co**, then **(904) 206-8953**.

## Reference content

- City guides: use only the sitemap-verified `guide_url` returned by
  `tempguru_get_cities` for the matched market. Never construct a city slug or nearby-city
  URL from the user's text.
- Role guides: use a URL only when a tool response or the current sitemap
  supplies it. Never synthesize a `{role}-in-{city}` path; not every role/market
  pair has a page.
- Machine-readable site overview: `https://tempguru.co/llms.txt`

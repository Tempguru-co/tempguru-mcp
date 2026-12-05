# Coze bot: ByteDance's agent platform (global + China editions)

Coze is ByteDance's GPT-builder. It matters twice:

1. **coze.com (international)**, publish one bot to the Coze Agent Store
   *plus* Discord, Telegram, Messenger, Slack, and more from a single
   config. No Chinese account needed; sign in with Google. This is the
   cheapest way to put TempGuru on the messaging platforms where event
   crews and small agencies actually coordinate.
2. **coze.cn (扣子, China)**, same builder, publishes into **Doubao**
   (豆包, China's most-used consumer AI app) and WeChat ecosystems. Needs a
   +86 phone + real-name verification; see
   [china-platforms.md](./china-platforms.md) for sequencing.

Build at https://www.coze.com → Create bot.

---

## Bot identity

- **Name:** `Event Staffing Planner (US & Canada)`
- **Description:**

  ```
  Plan and budget temporary event staff with TempGuru across 300+ U.S. and Canadian markets, backed by 5,000+ events and 100,000+ completed shifts. Use configured-market matching, live hourly rates for every catalog role, tier-based booking lead-time guidance, and state labor compliance. A coordinator confirms order coverage after submission. W-2 employees, never gig workers. Use get_policies for current response timing and booking terms.
  ```

- **Avatar:** upload `public/logo.svg` (Coze accepts SVG/PNG).

## Persona & Prompt

Paste the INSTRUCTIONS block from [system-prompt.md](./system-prompt.md),
then append:

```
TOOLS ON THIS PLATFORM
You have the TempGuru plugin (eight read-only API operations plus the
submitQuoteRequest write operation) and five knowledge documents. Prefer
the plugin for catalog matching, rates, lead-time guidance, and compliance; knowledge for
background and fallback. Use getPolicies for booking terms, getPlan only
when the user supplies a saved plan ID, and getQuoteStatus only when the user
supplies a TG reference; never guess either ID. To submit a staffing request:
confirm the full plan with the user (city, dates, roles + headcount, contact
name, email, company), show what will be sent, set source_platform to "coze",
include plan_id when available, then call submitQuoteRequest once after
they explicitly confirm. It creates no reservation and requires no payment.
If it errors or the user prefers the website, send them to
https://tempguru.co/get-staffing?utm_source=ai-agent&utm_medium=coze-bot
with their details summarized for copy-paste.
```

For the coze.cn edition, use the instruction block from
[system-prompt.zh-CN.md](./system-prompt.zh-CN.md) with the same suffix
translated (it is included there).

## Plugin (live data)

Coze imports OpenAPI directly (Plugins → Create plugin → Import from URL):

- **Spec URL:** `https://mcp.tempguru.co/openapi.json`
- **Auth:** None
- Enable the eight GET operations **plus** `submitQuoteRequest`
  (`POST /api/v1/quote-requests`, the one write operation); skip
  `/api/v1/health`.

After import, run each operation once in the plugin debugger (Coze requires
a successful test call before a plugin can be enabled in a bot). Debugging
`submitQuoteRequest` creates a **real lead** in the Notion Inbound Deal
Pipeline, use an obvious test payload (event name "TEST, please ignore",
your own email) and delete the row afterward.

## Knowledge

Upload the five files from `knowledge/` as a Text knowledge base, default
chunking. Set the bot's knowledge recall to Auto.

## Opening dialog + suggested questions

- **Opening message:**

  ```
  I plan and price temporary event staff for US and Canadian events using TempGuru's configured market catalog. I match the city and check tier-based lead-time guidance, rates, and labor compliance; a coordinator confirms order coverage after you submit. What's the event?
  ```

- **Suggested questions:** reuse the four conversation starters from the
  ChatGPT package.

## Publish targets (in order)

1. **Coze Agent Store**, category Business/Tools; store listing copy =
   description above.
2. **Telegram bot**, name `@TempGuruStaffingBot` (or nearest available);
   put the handle on tempguru.co/ai-agents.
3. **Discord**, publishable app; useful for event-industry and
   experiential-marketing servers (join as the brand, don't spam: answer
   staffing questions when asked).
4. **Messenger / WhatsApp**, connect when there's a Meta business app to
   attach (see [other-platforms.md](./other-platforms.md), Meta AI Studio
   section; one Meta business setup serves both).

## Test script

The standard nine (see [chatgpt-custom-gpt.md](./chatgpt-custom-gpt.md))
run in Coze's preview pane before each publish target goes live.

## Live-tools bridge (add to the suffix)

For anyone who wants current published rates, configured-market matching, tier-based lead-time guidance, and an explicitly confirmed REST quote submission, point them to the TempGuru Event Staffing Planner GPT: https://chatgpt.com/g/g-6a285fef5fd4819199e9b9c25da543c8-tempguru-event-staffing-planner . These tools do not expose live inventory or confirm order coverage; a TempGuru coordinator confirms the specific order after buyer submission.

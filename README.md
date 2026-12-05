# Transcodely MCP Server

**A video pipeline for AI agents, over the [Model Context Protocol](https://modelcontextprotocol.io) — with nothing on it that can delete your work.**

[![smithery badge](https://smithery.ai/badge/transcodely/video)](https://smithery.ai/servers/transcodely/video)
[![transcodely/mcp MCP server](https://glama.ai/mcp/servers/transcodely/mcp/badges/score.svg)](https://glama.ai/mcp/servers/transcodely/mcp)

Hand your agent a video URL and it comes back a playable link: transcoded into an ABR ladder, hosted, captioned if you ask. Then let it read back what it actually produced, what it cost, and why an upload did not become a job. No delete, no cancel, no key material. Connect with one OAuth click — no API key to create or paste.

- **Server URL (streamable HTTP):** `https://mcp.transcodely.com/mcp`
- **Product page:** https://www.transcodely.com/mcp
- **Connect guide:** https://www.transcodely.com/docs/guides/mcp
- **Registry identifier:** `com.transcodely/mcp`

> This is the public home of the hosted server: connect instructions, the tool surface, and the registry manifest. The server itself is a hosted service — there is nothing to install or run.

## Connect

**Claude Code**

```bash
claude mcp add --transport http transcodely https://mcp.transcodely.com/mcp
```

Then run `/mcp` inside Claude Code and pick **Authenticate** — your browser opens, you approve, and the tools are live. No Transcodely account yet? One is created for you during authorization.

**claude.ai / Claude desktop** — Settings → Connectors → Add custom connector → `https://mcp.transcodely.com/mcp`.

**Cursor** — add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "transcodely": { "type": "http", "url": "https://mcp.transcodely.com/mcp" }
  }
}
```

Any other client that supports remote MCP servers over streamable HTTP works the same way. For headless use (CI, server-side agents), attach a Transcodely API key as a bearer token instead — see the [connect guide](https://www.transcodely.com/docs/guides/mcp).

<!-- BEGIN GENERATED TOOLS — npm run readme:gen -->
## Tools (31)

Thirty-one tools: fifteen only read, ten create something — seven of those start work you are billed for, and saving a preset is free — and six overwrite something you already had (see below for exactly what each reaches). No tool on this surface deletes a video, a job, an output, a preset or an ingest rule, cancels running work, or rotates a secret.

| Tool | Effect | What it does |
|---|---|---|
| `create_import` | creates · free | Quote a bulk import of many videos into hosting — the tool for "bring my library in" (lessons on another host, a spreadsheet of links). |
| `create_job` | creates work · billable | Create a transcoding job. |
| `create_playback_token` | creates · free | Mint a playback token that lets one viewer watch a hosted video (vid_..., any visibility, private included) in the hosted player, and return the player link carrying it (player_url): hand that link to the viewer. |
| `create_preset` | creates · free | Create a custom encoding preset for this app: a named, reusable bundle of encoding settings that create_job can reference by slug. |
| `create_video_from_url` | creates work · billable | Ingest a remote https:// video and host it in one call — this is the tool for "transcode and host this, give me a link". |
| `generate_captions` | creates work · billable | Generate AI captions (subtitles) for a hosted video by id (vid_...). |
| `generate_highlights` | creates work · billable | Cut short highlight clips (MP4) from a hosted video by id (vid_...) around the quotable moments its ready AI insights picked. |
| `generate_insights` | creates work · billable | Generate AI insights (title suggestions, summary, key points, chapters, questions, key terms, quotable highlights, topics) for a hosted video by id (vid_...) from its existing AI captions; nothing is re-transcribed. |
| `get_import` | read | Fetch a bulk import by id (imp_...): status (draft, running, paused, completed, canceled), pause_reason when paused (spend_cap_reached: raise the cap; spend_limit_reached: the app's monthly limit; billing; hosting_unavailable; manual), item counts per status (pending, running, succeeded, failed, skipped, canceled), spent_eur, reserved_eur, max_spend_eur and the quote. |
| `get_ingest_rule` | read | Fetch one ingest rule by id (ing_...): its origin, enabled state, filters, the job it submits, and its event/job counts. |
| `get_job_status` | read | Get a concise status snapshot for a transcoding job by id (job_...): overall status and progress, any error code/message, and per-output status/progress with errors. |
| `get_output_report` | read | Get the full measurement report for one job output (job_... plus out_...): what the produced file turned out to BE, measured from the written file, and the verdict of comparing that against what the job asked for. |
| `get_pricing` | read | Return the prices this app pays, in EUR: every chargeable item (encoding per codec, the resolution, quality and feature multipliers, the captions, insights and processing fees, hosting storage, and delivery priced per GB for each delivery region, by the region that served the bytes) with its rate and unit, custom: true where this account has a custom rate, and the public list price beside it. |
| `get_seo_markup` | read | Get ready-to-paste SEO markup for showing a hosted video (vid_..., ready, public or unlisted) on your own web page at watch_url: schema.org VideoObject JSON-LD (with chapter key moments when the video has insights), a video sitemap entry, and an escaped HTML fragment with the summary, chapter links and full transcript. watch_url is only embedded in the output, never fetched. |
| `get_transcript` | read | Get the transcript of a hosted video (vid_...) produced by its AI captions, as txt (plain text, the default), md (Markdown with timestamp links) or json (paragraphs, sentences and words with timings). |
| `get_usage` | read | Return hosting usage and cost for a billing month: videos encoded, encoding minutes, average storage, egress, request counts, and per-line and total cost in EUR. |
| `get_video` | read | Fetch a hosted video by id (vid_...): status, visibility, title, duration, poster image, encoded renditions (resolution, codec, bitrate, dimensions), and — once status is "ready" — a playback block. |
| `get_viewer_progress` | read | Get one viewer's progress through one hosted video (vid_...): playhead position, seconds actually played, percent_played and whether it counts as completed. |
| `list_ingest_events` | read | List the storage deliveries this app's ingest rules received, newest first, with what became of each: the bucket and object key, the outcome (received, matched, created, skipped or failed), the REASON for a skip or failure, and the job id when one was created. |
| `list_ingest_rules` | read | List this app's ingest rules: the standing instructions that turn an object landing in a storage origin into a transcoding job. |
| `list_jobs` | read | List transcoding jobs for the authenticated app, newest first. |
| `list_presets` | read | List the encoding presets available to this app: the read-only ones the platform ships and the app's own custom ones. |
| `list_videos` | read | List the app's hosted videos (newest first unless order_by says otherwise): id (vid_...), status, visibility, title, tags, duration and, for a ready public or unlisted video, its durable player_url. |
| `restyle_captions` | overwrites | Re-cut a hosted video's existing AI captions (vid_...) into a new cue style without transcribing again: compact (one line of 42 characters, at most 4 s on screen), standard (two lines of 42, at most 7 s) or long (two lines of 50, at most 8 s), with optional explicit limits. |
| `set_default_caption_style` | overwrites | Make another of a language's existing AI caption styles (compact, standard or long; restyle_captions adds one) its default: the one the player selects for the language, labeled with the language name alone. |
| `set_spend_limit` | overwrites | Set or clear this app's monthly transcoding spend limit, in EUR. |
| `start_import` | creates work · billable | Start a draft bulk import (imp_...) — this spends money: each item becomes a billed hosted video, encoded exactly like create_video_from_url. |
| `translate_captions` | creates work · billable | Translate a hosted video's existing AI captions (vid_...) into other languages (ISO 639-2, e.g. eng, ger, spa; up to 10); nothing is re-transcribed. |
| `update_preset` | overwrites | Update a custom preset's settings by id (pst_...). |
| `update_video` | overwrites | Change a hosted video's metadata by id (vid_...): title, description, tags (an empty list removes them), visibility (public, unlisted or private), retain_source and guide_page (on, off or default). |
| `upload_captions` | overwrites | Attach a caption file you already have to a hosted video (vid_..., ready or processing) by URL. |

*Generated from [`tools.json`](./tools.json) by `npm run readme:gen` — do not edit by hand. Read-only: 15. Writing: 16. Billable: 7.*
<!-- END GENERATED TOOLS -->

## What the surface cannot do

The promise is narrow and literal, and it is checked rather than asserted: `test/vendored.mjs` re-derives it from `tools.json` on every CI run and fails if a future release adds a tool whose name begins with `delete`, `cancel`, `remove`, `purge`, `rotate` or `destroy`.

- **Nothing is deleted or cancelled.** No tool removes a video, a job, an output, a preset or a rule, and none stops work that is already queued or running. An agent that decides mid-task to "clean up" has no instrument for it.
- **Nothing reads key or secret material.** There is no tool for API keys, and the ingest tools deliberately withhold even the prefix-and-last-four hint the REST API exposes: a rule's inbound secret is shown once, at creation, and never by this server. A tool result lands in an agent transcript, so anything a transcript should not carry is not on the surface at all. The one credential a tool returns is the one you ask it for: `create_playback_token` mints a playback token for one viewer and one video, lasting at most 24 hours (4 by default), inside the player link it returns. It is not stored and cannot be revoked on its own, so hand the link to that viewer only.
- **Nothing reaches your organization.** Members, plans, invoices, team settings and the admin surface have no tools.
- **The overwriting tools replace a value; none removes a video, a job or an output.** `update_preset`, `set_spend_limit`, `restyle_captions`, `set_default_caption_style`, `upload_captions` and `update_video` carry `destructiveHint: true`, which in the protocol means "replaces a value" rather than "additive".
  - `update_preset` and `set_spend_limit` only ever reach forward. A preset is read and expanded when a job is *created*, so editing one never reaches a job that already exists; lowering a spend limit blocks the *next* job and never stops one in flight.
  - `restyle_captions` does reach an existing video: when the language already has the requested cue style, that style's caption file, transcript and player rendition are replaced when the restyle job completes. Otherwise the new style is added next to the existing one.
  - `set_default_caption_style` changes which of a language's existing caption styles the player selects. The previous default stays available.
  - `upload_captions` attaches a caption file you already have. It adds a track; only when you pass `replace: true` and the video already has an uploaded track of that language and kind does it replace that track (the new one gets a new track id). Without `replace`, a second one is refused with `already_exists`.
  - `update_video` changes a hosted video's title, description, tags, visibility, source retention and guide page. Nothing is deleted or re-encoded, but making a video `private` takes its public player page down, and `retain_source: true` bills the kept source as storage.

## Who can change the spend limit

`set_spend_limit` is the only tool with an authorization rule of its own, because it is the only one that moves money policy.

- It requires an **organization owner or admin**, signed in through the browser OAuth flow. That is the same membership check the REST API applies, plus one rule REST does not have.
- **API-key sessions are refused outright** — including the stdio bridge below, which authenticates with `ak_…`. The refusal says so in words rather than failing as a generic permission error. This surface is deliberately stricter than REST here: over REST, a key can manage its own app's limit.
- It reads the limit back instead of echoing what it was given: a limit set above a plan or platform ceiling stores fine and changes nothing, because the lower ceiling still binds. The result carries the previous and the new *effective* limit and the rung it comes from.

## Auth and guardrails

- OAuth 2.1 with PKCE via browser consent; the server implements RFC 9728 Protected Resource Metadata and RFC 8707 resource indicators.
- **Every tool call is scoped to one Transcodely app**, resolved from the session, never from a tool argument. An agent cannot widen its own scope by passing a different id: a job, video, preset or rule belonging to another app reads back as *not found* rather than as a permission error, which would confirm it exists. Connect to `https://mcp.transcodely.com/mcp/app_…` to pin a specific app; the bare URL resolves to your organization's oldest active app.
- An `ak_…` key presented at a different app's URL is rejected outright.
- Every call writes the same audit trail as the equivalent REST call.
- The MCP server is free to connect. Seven tools start billable work — `create_job`, `create_video_from_url`, `generate_captions`, `generate_insights`, `generate_highlights`, `translate_captions` and `start_import` — charged at [the ordinary Transcodely rates](https://www.transcodely.com/pricing). Every other tool is free to call, including the ones that write: saving a preset, setting a spend limit, restyling captions, changing the default caption style, uploading a caption file, updating a video or minting a playback token costs nothing (a source kept with `retain_source` is billed as storage).
- A bulk import is two steps. `create_import` only quotes: nothing is fetched or encoded.
- `start_import` is the step that spends: each item of the draft becomes a hosted video, billed under the spend cap you set, so show the quote and agree the cap first.
- `create_video_from_url` deletes the original source file 7 days after the video is ready unless you pass `retain_source`; a retained source is billed as storage and appears on the invoice as "Retained source videos".
- For a signed-in (browser OAuth) user, every tool that writes needs the organization **member** role or above, and `set_spend_limit` needs owner or admin. A viewer keeps the read-only tools.

## Try it

1. *"Transcode and host this video and give me a link: https://www.transcodely.com/videos/bbb-30s.mp4"*
2. *"Generate English captions for that video."*
3. *"Generate insights for that video, then cut highlight clips from it."*
4. *"What's the status of my last job?"*
5. *"Did that 1080p output actually come out as 1080p h264? Show me the measured report."*
6. *"I uploaded a file to my bucket and no job appeared — what happened?"*
7. *"How much have I spent on video this month, and which day cost the most?"*

## Run locally (stdio bridge)

Remote-capable clients should connect straight to the hosted endpoint above — that's the
one-click OAuth path. For stdio-only clients, sandboxes, and headless use, this repo is
also a runnable bridge that serves the same tools over stdio and forwards calls to the
hosted server:

```bash
# with an API key (create one in the Transcodely dashboard):
TRANSCODELY_API_KEY=ak_... npx github:transcodely/mcp

# or via Docker:
docker build -t transcodely-mcp .
docker run -i --rm -e TRANSCODELY_API_KEY=ak_... transcodely-mcp
```

Without `TRANSCODELY_API_KEY` the bridge still starts and answers introspection
(`initialize`, `tools/list`); tool calls return an error pointing at the two auth paths.
`set_spend_limit` is listed but always refused over this path — see the rule above.

## How `tools.json` is kept honest

[`tools.json`](./tools.json) is **generated, not written**: it is the byte-exact stdout of
the Transcodely API's own export, `go run ./cmd/mcp --dump-tools`, run in a checkout of the
release pinned in [`api-pin.json`](./api-pin.json). The README table above is generated from
it in turn. Two checks hold that chain:

| Check | Command | Runs |
|---|---|---|
| Vendored consistency — counts, annotations, the "nothing deletes" promise, manifest versions, the README naming every tool | `node test/vendored.mjs` | every push and PR |
| The bridge serves exactly the vendored surface, keyless calls guide | `node test/introspect.mjs` | every push and PR |
| The README table and the `server.json` description are regenerated from `tools.json` | `node scripts/gen-readme.mjs --check` | every push and PR |
| `tools.json` is byte-exact with the pinned api release | `npm run tools:check` | when a token is available — see below |

To land a tool-surface change:

```bash
# 1. point api-pin.json's "ref" at the release you are vendoring
# 2. read a DETACHED WORKTREE at that tag — never the shared api checkout,
#    which other sessions commit to and which sits on master
git -C ~/git/transcodely/api worktree add --detach /tmp/api-pin v5.X.0
TRANSCODELY_API_PATH=/tmp/api-pin npm run tools:sync
npm run readme:gen
git -C ~/git/transcodely/api worktree remove /tmp/api-pin
# 3. bump the version in server.json + package.json, in the same commit
npm test
```

Or skip step 2 entirely: with `API_REPO_TOKEN` set and no `TRANSCODELY_API_PATH`, the script
clones the pinned tag itself. That is the only mode that verifies the pin, so prefer it.

**The honest limitation:** `transcodely/api` is a private repository, so the parity job needs
a read token in `API_REPO_TOKEN` and cannot run on a pull request from a fork. When the token
is absent the script exits 78 and the job reports *not armed* rather than passing — it never
claims a parity it did not check. The always-on checks above still catch the drift that has
actually bitten here: an export that moved while the README, the manifest and the bridge kept
the old numbers.

## Manifest

[`server.json`](./server.json) is the manifest published to the official MCP registry. Its
`version` must be bumped for a republish to take effect — the registry serves the last
published version's description, so a description edit with an unchanged version is invisible.
The registry also refuses a version it already has, so every republish is a new version.
The description's counts are generated (`npm run readme:gen`), never typed.

To republish, from the repository root, after `npm test` passes on the commit being published:

```bash
mcp-publisher login dns --domain transcodely.com --private-key <hex seed of the Ed25519 key in the transcodely.com TXT record>
mcp-publisher publish
mcp-publisher logout
```

Success is the new `version` showing as `isLatest` in
`curl -s 'https://registry.modelcontextprotocol.io/v0/servers?search=transcodely'`.

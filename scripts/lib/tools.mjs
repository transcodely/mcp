// Shared reader for the vendored tool export.
//
// tools.json is generated — the byte-exact stdout of the api's
// `go run ./cmd/mcp --dump-tools` at the release pinned in api-pin.json.
// Nothing in this repo may edit it by hand; scripts/check-api-parity.mjs
// proves that it did not happen.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

/** Repository root, resolved from this file rather than the cwd. */
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export const TOOLS_PATH = join(ROOT, "tools.json");
export const PIN_PATH = join(ROOT, "api-pin.json");
export const README_PATH = join(ROOT, "README.md");
export const SERVER_JSON_PATH = join(ROOT, "server.json");

/** The export as written on disk, bytes included — parity compares these. */
export function readToolsRaw() {
	return readFileSync(TOOLS_PATH, "utf8");
}

/** The parsed export: `{ server, tools }`. */
export function readExport() {
	return JSON.parse(readToolsRaw());
}

/** Every tool, in the export's own order (the api sorts by name). */
export function readTools() {
	return readExport().tools;
}

/** The pinned api release. */
export function readPin() {
	return JSON.parse(readFileSync(PIN_PATH, "utf8"));
}

/**
 * The tools that put a charge on your bill, by name.
 *
 * This list is WRITTEN, not derived, and that is deliberate. MCP annotations
 * carry no billing dimension: `readOnlyHint` and `destructiveHint` describe
 * what a call does to your data, never what it costs. Reading "not read-only"
 * as "billed" published `create_preset` as billable on four public surfaces,
 * which is false — saving a preset writes a config row and nothing else.
 *
 * Verified against the api's charge path: the first three reach
 * `Jobs.Create` (`internal/mcpserver/tools_jobs.go:92`,
 * `tools_videos.go:75` via `Videos.CreateFromUrl`, and `tools_videos.go:216`);
 * `generate_insights` reaches `Videos.GenerateInsights`
 * (`tools_videos.go:288`), which fixes the two insights fees on the row and
 * settles them to the ledger when the pass is ready
 * (`internal/services/videos/insights.go`); `generate_highlights` reaches
 * `Videos.GenerateHighlights` (`tools_videos.go:383`), which creates one clip
 * job per highlight through `Jobs.Create`, billed on its clipped minutes at the
 * encoding rate with no processing fee (`internal/services/videos/highlights.go`).
 * `translate_captions` reaches `Videos.TranslateCaptions`
 * (`tools_videos.go:434`), which creates the translation job through
 * `Jobs.Create` and bills it as the captions_translation fee only
 * (`internal/services/videos/translate.go`). Its neighbours `restyle_captions`
 * and `set_default_caption_style` are free: a restyle re-cuts existing cues
 * with no ASR, no AI and no processing fee (`internal/services/videos/restyle.go`),
 * and changing the default style rewrites a playlist and charges nothing.
 * `start_import` reaches `Imports.Start`, which turns each item of a draft
 * import into a billed hosted video encoded like `create_video_from_url`
 * under a spend cap; its neighbours `create_import` (a quote only: nothing is
 * fetched, encoded or charged) and `get_import` (a read) are free, and
 * `upload_captions` attaches a caption file you already have and is free.
 * `internal/services/presets/` has no ledger, charge or invoice reference —
 * only a cost ESTIMATOR that computes a display figure for a future job.
 *
 * `assertBillableAreWrites` holds it to the export; `test/vendored.mjs` holds
 * every public surface to it.
 */
export const BILLABLE = new Set([
	"create_job",
	"create_video_from_url",
	"generate_captions",
	"generate_highlights",
	"generate_insights",
	"start_import",
	"translate_captions",
]);

/** Whether calling this tool costs money. Never inferred from annotations. */
export function isBillable(tool) {
	return BILLABLE.has(typeof tool === "string" ? tool : tool.name);
}

/**
 * What a tool does to your account, derived from its MCP annotations only.
 *
 * `overwrite` is the protocol's `destructiveHint`, which means "not additive" —
 * it replaces a value you already had. It is NOT a claim that something is
 * removed: no tool on this surface deletes or cancels anything, which
 * `assertNothingDeletes` re-proves from the export on every run.
 */
export function effectOf(tool) {
	const a = tool.annotations ?? {};
	if (a.readOnlyHint) return "read";
	if (a.destructiveHint) return "overwrite";
	return "create";
}

/** Counts by effect, for every sentence in the repo that states a number. */
export function toolCounts(tools = readTools()) {
	const counts = { read: 0, create: 0, overwrite: 0 };
	for (const tool of tools) counts[effectOf(tool)] += 1;
	return { total: tools.length, ...counts, billable: tools.filter(isBillable).length };
}

/**
 * Every billable tool must exist and must write; a read-only tool that bills
 * would be a contradiction, and a name that no longer exists would silently
 * shrink the list. Throws naming the offender.
 */
export function assertBillableAreWrites(tools = readTools()) {
	const byName = new Map(tools.map((t) => [t.name, t]));
	for (const name of BILLABLE) {
		const tool = byName.get(name);
		if (!tool) {
			throw new Error(`BILLABLE names ${name}, which the export does not carry`);
		}
		if (effectOf(tool) === "read") {
			throw new Error(`BILLABLE names ${name}, which the export marks read-only`);
		}
	}
}

/**
 * The first sentence of a tool's description, verbatim.
 *
 * Splits on a period followed by whitespace and a capital, and never inside an
 * ellipsis (`job_... plus`) — the README table is generated from this, so it
 * must be a deterministic cut of the api's own words, never a paraphrase.
 */
export function firstSentence(description) {
	return description.split(/(?<!\.\.)(?<=\.)\s+(?=[A-Z])/)[0].trim();
}

/**
 * The repo's central promise, re-derived from the export rather than asserted.
 *
 * Throws with the offending tool names, so a future api release that adds a
 * `delete_*` or `cancel_*` tool cannot land here behind a README that still
 * says nothing deletes.
 */
export function assertNothingDeletes(tools = readTools()) {
	const banned = tools
		.map((t) => t.name)
		.filter((name) => /^(delete|destroy|remove|cancel|purge|revoke|rotate)_/.test(name));
	if (banned.length > 0) {
		throw new Error(
			`the export carries tools that break the "nothing deletes or cancels" promise: ${banned.join(", ")}. ` +
				"Fix the promise in README.md and server.json before vendoring this export.",
		);
	}
}

/** Small English numerals, so prose reads like prose and still comes from the data. */
const UNITS = [
	"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
	"ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
	"seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** 0..99 in words ("twenty-three"); larger numbers stay digits. */
export function numberWord(n) {
	if (!Number.isInteger(n) || n < 0 || n > 99) return String(n);
	if (n < 20) return UNITS[n];
	const unit = n % 10;
	return unit === 0 ? TENS[Math.floor(n / 10)] : `${TENS[Math.floor(n / 10)]}-${UNITS[unit]}`;
}

/**
 * A regex alternation matching any count the prose could state: digits, or
 * numberWord(0..99). Longest words first, so "twenty-three" is read whole and
 * never as "twenty" — a stale "twenty tools" must not hide inside a fresh one.
 */
export const NUMERAL = [
	"\\d+",
	...Array.from({ length: 100 }, (_, i) => numberWord(i)).sort((a, b) => b.length - a.length),
].join("|");

export function capitalize(word) {
	return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * The registry manifest's description, derived from the export so the
 * listing cannot keep a stale count. scripts/gen-readme.mjs writes it into
 * server.json and its --check mode fails when it is out of date. The registry
 * caps descriptions at 100 characters; test/vendored.mjs holds that.
 */
export function serverDescription(counts = toolCounts()) {
	return (
		`Transcode, host and caption video from a prompt. ${counts.total} tools, ` +
		`${counts.read} read-only, nothing deletes.`
	);
}

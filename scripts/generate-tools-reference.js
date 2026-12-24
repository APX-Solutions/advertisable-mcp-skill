#!/usr/bin/env node
"use strict";

// Refreshes references/mcp-tools.md from the page the live server publishes. No API key needed.

const fs = require("node:fs");
const path = require("node:path");

const DEFAULT_URL = "https://mcp.advertisable.ai/mcp-tools.md";
const DEFAULT_OUT = path.join(__dirname, "..", "references", "mcp-tools.md");
const TITLE = "# Advertisable MCP Tools";
const MIN_TOOLS = 30;
const MAX_BYTES = 2 * 1024 * 1024;

// Exit codes
const BAD_PAGE = 1; // the server answered with something that is not the tool page
const NOT_AVAILABLE = 2; // not published yet, or unreachable: try again later
const BAD_USAGE = 3;

class Failure extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function usage() {
  return [
    "Usage: node scripts/generate-tools-reference.js [--url <url>] [--out <file>]",
    "",
    `  --url  page to fetch (default ${DEFAULT_URL})`,
    "  --out  file to write (default references/mcp-tools.md)",
    "",
    "Exit codes: 0 written or unchanged, 1 the page failed its checks,",
    "2 the page is not available (404, 401, 429, any 5xx or unreachable), 3 bad arguments.",
  ].join("\n");
}

function parseArgs(argv) {
  const args = { url: DEFAULT_URL, out: DEFAULT_OUT, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") args.help = true;
    else if (arg === "--url" || arg === "--out") {
      i += 1;
      if (!argv[i]) throw new Failure(BAD_USAGE, `${arg} requires a value`);
      args[arg.slice(2)] = argv[i];
    } else {
      throw new Failure(BAD_USAGE, `Unknown argument: ${arg}`);
    }
  }
  return args;
}

async function fetchPage(url) {
  let response;
  let body;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    body = Buffer.from(await response.arrayBuffer());
  } catch (error) {
    const reason = (error.cause && error.cause.message) || error.message;
    throw new Failure(NOT_AVAILABLE, `Could not reach ${url}: ${reason}`);
  }
  if ([401, 404, 429].includes(response.status) || response.status >= 500) {
    throw new Failure(NOT_AVAILABLE, `${url} is not available (HTTP ${response.status})`);
  }
  if (response.status !== 200) throw new Failure(BAD_PAGE, `${url} answered HTTP ${response.status}`);
  return { body, contentType: response.headers.get("content-type") || "" };
}

function checkPage({ body, contentType }) {
  const fail = (why) => {
    throw new Failure(BAD_PAGE, `Page rejected: ${why}`);
  };
  if (body.length >= MAX_BYTES) fail(`${body.length} bytes, the limit is ${MAX_BYTES}`);
  const text = body.toString("utf8").replace(/\r\n/g, "\n");
  if (contentType.includes("text/html") || /<(!doctype|html|head|body|script|iframe)\b/i.test(text)) {
    fail("it contains HTML");
  }
  if (!text.startsWith(`${TITLE}\n`)) fail(`it does not start with "${TITLE}"`);
  const tools = (text.match(/^## [a-z0-9_]+$/gm) || []).length;
  if (tools < MIN_TOOLS) fail(`${tools} tool sections, at least ${MIN_TOOLS} expected`);
  const stated = text.match(/^Tools: (\d+)$/m);
  if (!stated) fail('it has no "Tools: N" line');
  if (Number(stated[1]) !== tools) fail(`${tools} tool sections, but it says "${stated[0]}"`);
  return { text, tools };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(usage());
    return;
  }

  const { text, tools } = checkPage(await fetchPage(args.url));
  const current = fs.existsSync(args.out) ? fs.readFileSync(args.out, "utf8") : null;
  if (current === text) {
    console.log(`Unchanged: ${tools} tools, ${args.out} left as it is`);
    return;
  }
  fs.writeFileSync(args.out, text, "utf8");
  console.log(`Wrote ${tools} tools to ${args.out}`);
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  if (error.code === BAD_USAGE) console.error(usage());
  process.exitCode = typeof error.code === "number" ? error.code : BAD_PAGE;
});

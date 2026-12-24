#!/usr/bin/env node
"use strict";

// Every tool the hand-written pages name must exist in references/mcp-tools.md.
//
// Looked at: `inline code` and fenced blocks (flow diagrams) in SKILL.md, README.md and
// references/*.md. A word there counts as a tool name when it is snake_case, starts with the
// same verb as some tool (create_, get_, list_ ...) or is "ping", and the reference never writes it
// in double quotes (argument names, enum values, statuses). So config keys
// (bearer_token_env_var), answer fields (needs_confirm), arguments (upload_key), statuses
// (choose_photos) and patterns (create_*) pass.

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const REFERENCE = "references/mcp-tools.md";
// Verbs of removed tools, so a page still naming one fails even when no current tool starts so.
const OLD_VERBS = ["apply", "check", "finalize", "recreate", "retry", "start", "use"];

function readReference(root) {
  const text = fs.readFileSync(path.join(root, REFERENCE), "utf8").replace(/\r\n/g, "\n");
  const tools = new Set([...text.matchAll(/^## ([a-z0-9_]+)$/gm)].map((match) => match[1]));
  if (!tools.size) throw new Error(`${REFERENCE} has no "## <tool>" sections`);

  // Argument names, enum values and statuses are all written in double quotes there.
  const notTools = new Set([...text.matchAll(/"([a-z0-9_]+)"/g)].map((match) => match[1]));
  return { tools, notTools };
}

// The parts of each line that are code: whole lines inside a fence, backtick spans outside.
function codeParts(text) {
  const parts = [];
  let fence = null;
  text.split(/\r?\n/).forEach((line, index) => {
    const mark = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (mark && mark[1].startsWith(fence)) fence = null;
      else parts.push([index + 1, line]);
    } else if (mark) {
      fence = mark[1];
    } else {
      for (const [, span] of line.matchAll(/`([^`]+)`/g)) parts.push([index + 1, span]);
    }
  });
  return parts;
}

function pages(root) {
  const references = fs
    .readdirSync(path.join(root, "references"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => `references/${name}`)
    .filter((name) => name !== REFERENCE);
  return ["SKILL.md", "README.md", ...references.sort()];
}

function findUnknown(root) {
  const { tools, notTools } = readReference(root);
  const verbs = new Set([...tools].filter((name) => name.includes("_")).map((name) => name.split("_")[0]));
  OLD_VERBS.forEach((verb) => verbs.add(verb));

  const looksLikeTool = (word) =>
    word === "ping" || (word.includes("_") && verbs.has(word.split("_")[0]) && !notTools.has(word));

  const unknown = [];
  for (const page of pages(root)) {
    for (const [line, part] of codeParts(fs.readFileSync(path.join(root, page), "utf8"))) {
      // Not part of a path, a longer identifier, a hyphenated name or a `create_*` pattern.
      for (const [word] of part.matchAll(/(?<![\w\-./$*])[a-z]+(?:_[a-z0-9]+)*(?![\w\-*/])/g)) {
        if (looksLikeTool(word) && !tools.has(word)) unknown.push(`${page}:${line}: ${word}`);
      }
    }
  }
  return unknown;
}

try {
  const unknown = findUnknown(ROOT);
  if (unknown.length) {
    console.log(unknown.join("\n"));
    console.error(`${unknown.length} tool name(s) that are not in ${REFERENCE}`);
    process.exitCode = 1;
  } else {
    console.log(`OK: every tool name in the hand-written pages is in ${REFERENCE}`);
  }
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 2;
}

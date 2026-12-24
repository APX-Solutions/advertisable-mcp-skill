---
name: advertisable-mcp
description: MUST READ BEFORE USING Advertisable MCP tools. Mandatory runtime protocols for creating and managing ads, including product selection memory, temp file handling, the price step and wallet checks before paid work, scene and preview approval, digestible brand/product outputs, and OAuth-first install handoff. Trigger on ANY Advertisable MCP usage, such as listing or creating brands, listing products, wallet balance or credits, making video, picture or carousel ads, hooks, ad status, changing, rendering, regenerating variations of or sharing ads, Instagram posting, Meta ad results, editing skills, or installing/configuring/verifying/troubleshooting the Advertisable MCP server, API key, bearer token, or OAuth device flow in any MCP-capable agent client.
homepage: https://advertisable.ai
repository: https://github.com/APX-Solutions/advertisable-mcp-skill
issues: https://github.com/APX-Solutions/advertisable-mcp-skill/issues
author:
  name: Advertisable
  url: https://advertisable.ai
license: Apache-2.0
metadata:
  tags: advertisable, mcp, streamable-http, ads, marketing, automation, api-key, bearer-token
  vendor: advertisable
  official: true
  requires:
    bins: [node]
  primaryEnv: ADVERTISABLE_API_KEY
  envVars:
    - name: ADVERTISABLE_API_KEY
      required: true
      description: Advertisable API key used as the Bearer token for the MCP Authorization header.
  endpoints:
    - https://api-adbot.advertisable.ai/mcp/
  mcp:
    name: advertisable
    transport: streamable-http
    url: https://api-adbot.advertisable.ai/mcp/
    authHeader: Authorization
---

# Advertisable MCP

> **MANDATORY BEFORE TOOL USE**
> Read this skill before using any Advertisable MCP tool, even if the tools are already visible. The price step, product memory, approval and digestible-output rules below are required.

Use this skill to install the Advertisable MCP connection into an agent's available tools, then guide the agent in using those tools well. The skill does not replace the MCP server; it teaches the agent how to mount it, reload the gateway, verify it, and read the bundled usage references.

## TL;DR

- Anything that spends credits needs the person's yes first (see The Price Step).
- Never pass `create_ad` a product ID from memory; read it from the selection file.
- Never approve scenes or a preview yourself.

## Core Model

The Advertisable MCP server is remote:

```json
{
  "url": "https://api-adbot.advertisable.ai/mcp/",
  "transport": "streamable-http",
  "headers": {
    "Authorization": "Bearer <token>"
  }
}
```

The skill installs the connection. The MCP server provides the live tools. The reference docs teach the agent how to use the live tools safely and effectively.

## The Price Step

`create_ad`, `change_ad`, `render_ad` and `edit_video` ask before spending, except for the calls listed below:

1. Call without `confirm`. A paid call answers `needs_confirm` with the price and a `quote_id`.
2. Tell the person the price and what it makes. Wait for their yes.
3. Call again with the same arguments, `confirm=true` and that `quote_id`.

Never send `confirm=true` first, invent a `quote_id`, or reuse one after changing arguments.

These charge on the first call and give no price: say it spends credits, check `get_wallet_balance`, get a yes, then call.

- `create_ad`: `what=preview_video`; `what=freestyle` without `final_video`
- `change_ad`: `what=script`, `preview` or `redo_hooks`; `what=hook` with `change`
- `revise_preview_video`; `approve_preview_video` (use `render_ad` `what=video` instead)
- `generate_hook_scripts`, `create_avatar`, `generate_image_direct`
- `regenerate_variation` (only for ads whose id starts with `adbot-`; for any other ad make a new one with `create_ad`)
- `create_brand` (website import; the person's first is free)
- `analyze_product`; `add_product` or `update_product` when it reads new images, a page, or `reanalyze`
- `foreplay_search_ads`, `foreplay_competitor_ads`
- `get_brand_dna` and `meta_weekly_report` when they have to write a new one

## Mandatory Product Memory Protocol

1. Right after the product is chosen from `list_products`, save a temp file with `brand_id`, `brand_name`, `product_id`, `product_name` and `expires_at`, and tell the person which product it is.
2. Read the file before `create_ad` and take `product_id` from it, not from memory.
3. Add the returned job ids to the same file. Do not delete it.

If the file is missing or expired, call `list_products` again. Details: `references/video-ad-workflows.md`.

## Install Workflow

0. If this skill was installed after an initial website prompt that already told the agent to connect the Advertisable MCP server via OAuth device flow, treat MCP installation as already handled. Do not ask for an API key, do not run the bearer-token installer, and do not create a duplicate MCP entry. Verify the Advertisable tools are visible, then move on to the usage guidance in this skill.
1. Identify the user's agent client or gateway. If unknown, ask once.
2. If the Advertisable tools are not visible and no OAuth bootstrap was performed, use the fallback setup choices below. On first-time bearer-token setup, always ask the user which setup path they want before requesting or accepting any Advertisable connection key. Do not default to asking for the key in chat.
3. Offer exactly these setup modes in plain language:
   - **Private browser setup**: the agent starts a local setup page and sends the user a localhost link. The user enters their Advertisable connection key in the browser, not in chat.
   - **Quick chat setup**: the user pastes the Advertisable connection key into chat and the agent configures the connection.
   - **Manual setup**: the agent gives commands/config snippets and the user runs them.
4. Use this wording:

```text
How would you like to connect Advertisable?

1. Private browser setup: I give you a local link where you enter the key. The key is not pasted into chat.
2. Quick chat setup: you paste the key here and I configure it for you.
3. Manual setup: I show you the command/config and you run it yourself.
```

5. Read `references/auth.md` before handling tokens.
6. Read the relevant client reference:
   - OpenClaw: `references/openclaw.md`
   - Hermes: `references/hermes.md`
   - NemoClaw: `references/nemoclaw.md`
   - Claude Code: `references/claude-code.md`
   - Claude.ai, Claude Desktop remote connectors, Cowork, or mobile: `references/claude-connectors.md`
   - Cursor or Cursor CLI: `references/cursor.md`
   - Windsurf/Cascade: `references/windsurf.md`
   - VS Code with GitHub Copilot Agent Mode: `references/vscode.md`
   - Cline: `references/cline.md`
   - Continue: `references/continue.md`
   - Codex CLI or Codex IDE extension: `references/codex.md`
   - Gemini CLI: `references/gemini-cli.md`
   - OpenCode: `references/opencode.md`
   - Kiro: `references/kiro.md`
   - JetBrains AI Assistant or Junie: `references/jetbrains-junie.md`
   - Zed: `references/zed.md`
   - Other clients: start with `references/client-installation.md`, then use `references/generic-mcp.md`
7. Configure the MCP server using the selected setup path.
8. Tell the user to restart the gateway or begin a fresh agent session. This is required or commonly needed for gateway-style clients such as OpenClaw, Hermes, and NemoClaw.
9. Verify the MCP entry when the client exposes a verification command.
10. If tools are missing after setup, read `references/error-handling.md` before changing the token or config.

## Private Browser Setup Is A Live Process

When the user chooses private browser setup, the local setup script must stay running until the user finishes submitting the key.

Mandatory rules:

1. Start `node scripts/connect-local-ui.js --client openclaw` in a long-running/background terminal session, task, or process that the agent keeps alive.
2. Do not run the setup script as a one-shot command that the agent tool kills after printing `SETUP_URL`.
3. Do not close, cancel, interrupt, or let the command timeout while waiting for the user.
4. Send the printed `SETUP_URL` to the user and explicitly wait for them to submit the key and report that setup is done.
5. Keep the process alive until the browser shows the success page, the script exits on its own, or the user cancels.
6. If the browser shows a "page offline", "connection refused", or similar localhost error before the user submits the key, assume the agent killed the setup script too early. Restart the script in a persistent session and give the user the new localhost URL.

## Update Workflow

If the user already installed this skill from a git repository and asks to update, refresh, pull latest, or reinstall the latest version, update the skill checkout with git instead of reinstalling from scratch.

1. Locate the installed `advertisable-mcp` skill directory. It should contain this `SKILL.md` and a `.git` directory.
2. Run:

```bash
git pull
```

3. If the agent client caches skill contents, restart the agent session or reload skills after the pull.
4. If `git pull` fails because the directory is not a git repository, reinstall from the public skill repo link instead of editing files manually.

## OpenClaw Quick Path

Prefer the bundled installer when Node.js is available:

```bash
node scripts/install-openclaw-mcp.js
```

Environment-variable setup:

```bash
ADVERTISABLE_API_KEY=<token> node scripts/install-openclaw-mcp.js
```

Manual direct setup:

```bash
openclaw mcp set advertisable '{"url":"https://api-adbot.advertisable.ai/mcp/","transport":"streamable-http","headers":{"Authorization":"Bearer <the token>"}}'
```

Then restart the OpenClaw gateway or start a fresh session.

## Using Advertisable Tools

Once the gateway has reloaded, the tools appear in the live tool list. Before using them, read `references/mcp-tools.md` (its Tool index lists every tool by group). Before creating, changing or rendering ads, also read `references/video-ad-workflows.md`.

- Make any ad with `create_ad` (`what=` picks the kind); check any job with `get_status`; look at it with `show_ad`.
- Change an ad before its final video with `change_ad`, make pictures, clips and the video with `render_ad`, change a finished video with `edit_video`.
- Present brands and products as short lists, never raw payloads.

Maintainers only (publishing this repo): refresh the tool reference and check the hand-written pages. The generator edits a tracked file, which blocks a customer's next `git pull`; customers just update with `git pull`.

```bash
node scripts/generate-tools-reference.js
node scripts/check-tool-names.js
```

Use the live MCP schema as the source of truth if it differs from bundled references.

## Bundled Resources

- `scripts/install-openclaw-mcp.js`: Configures the OpenClaw MCP registry entry.
- `scripts/connect-local-ui.js`: Starts a localhost browser page for private, non-technical OpenClaw setup.
- `scripts/verify-openclaw-mcp.js`: Checks that OpenClaw has an `advertisable` MCP entry.
- `scripts/generate-tools-reference.js`: Refreshes the tool reference from the live server.
- `scripts/check-tool-names.js`: Checks that the pages only name existing tools.
- `scripts/print-mcp-config.js`: Prints generic Advertisable MCP config snippets.
- `references/auth.md`: Token handling, private setup, and agent-assisted setup.
- `references/client-installation.md`: Client selection index for major MCP-capable agents.
- `references/openclaw.md`: OpenClaw install, restart, and verification.
- `references/hermes.md`: Hermes install guidance and restart expectations.
- `references/nemoclaw.md`: NemoClaw install guidance and restart expectations.
- `references/claude-code.md`: Claude Code install commands and scopes.
- `references/claude-connectors.md`: Claude.ai/Claude Desktop remote connector guidance and limits.
- `references/cursor.md`: Cursor and Cursor CLI MCP configuration.
- `references/windsurf.md`: Windsurf/Cascade MCP configuration.
- `references/vscode.md`: VS Code GitHub Copilot MCP configuration.
- `references/cline.md`: Cline remote server setup.
- `references/continue.md`: Continue MCP server setup.
- `references/codex.md`: Codex CLI/IDE MCP configuration.
- `references/gemini-cli.md`: Gemini CLI MCP configuration.
- `references/opencode.md`: OpenCode MCP configuration.
- `references/kiro.md`: Kiro MCP configuration.
- `references/jetbrains-junie.md`: JetBrains AI Assistant and Junie MCP configuration.
- `references/zed.md`: Zed MCP configuration.
- `references/generic-mcp.md`: Generic `streamable-http` MCP config shape.
- `references/mcp-tools.md`: How to use mounted Advertisable tools.
- `references/video-ad-workflows.md`: Flows for making, checking, changing, rendering and sharing ads.
- `references/error-handling.md`: Missing tools, auth failures, transport failures, and stale gateways.
- `assets/server.json`: Registry-style metadata for the remote MCP server.

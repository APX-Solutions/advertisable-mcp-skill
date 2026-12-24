# Advertisable MCP Skill

Agent skill for installing, configuring, and using the Advertisable remote MCP server for video ad creation and management.

This repository is a **skill package**. It does not contain the Advertisable MCP server itself. Instead, it teaches MCP-capable agents how to connect to the hosted Advertisable MCP server, handle the API key safely, reload the client/gateway, and use the exposed tools with the right workflow rules.

## MCP Server

```json
{
  "url": "https://api-adbot.advertisable.ai/mcp/",
  "transport": "streamable-http",
  "headers": {
    "Authorization": "Bearer <token>"
  }
}
```

The user needs an Advertisable API key or connection key. The MCP client should attach it as the `Authorization` bearer token header.

## Install This Skill

Give your agent this repo URL:

```text
https://github.com/APX-Solutions/advertisable-mcp-skill
```

If your agent supports installing skills from git repositories, ask it to install the skill from that URL.

If installing manually, clone the repository into your agent's skills directory:

```bash
git clone https://github.com/APX-Solutions/advertisable-mcp-skill.git advertisable-mcp
```

Then restart or reload the agent's skills if your client caches skill contents.

## Update This Skill

If the skill was installed from git, update it in place:

```bash
cd path/to/advertisable-mcp
git pull
```

Then restart or reload the agent session if skills are cached.

## Supported Agent Clients

The skill includes setup references for:

- OpenClaw, Hermes, and NemoClaw gateway-style clients
- Claude Code
- Claude.ai / Claude Desktop remote connectors
- Cursor and Cursor CLI
- Windsurf / Cascade
- VS Code with GitHub Copilot Agent Mode
- Cline
- Continue
- Codex CLI / Codex IDE extension
- Gemini CLI
- OpenCode
- Kiro
- JetBrains AI Assistant / Junie
- Zed
- Generic MCP-capable clients

See `references/client-installation.md` for the client selection index.

## Recommended Website Install Prompt

For end users, the recommended initial prompt is:

```text
Connect the Advertisable MCP at https://api-adbot.advertisable.ai/mcp/ — it supports OAuth device flow, with discovery at https://api-adbot.advertisable.ai/.well-known/oauth-protected-resource.

Run the device flow and send me the authorization link like:

Authorize here: https://app.advertisable.ai/device?code=XXXXXXXX

Then poll the token endpoint until I authorize and confirm once it succeeds.
Afterwards, if that succeeded, install this skill: https://github.com/APX-Solutions/advertisable-mcp-skill
```

When an agent follows that prompt, the MCP connection is established before the skill is installed. After loading the skill, the agent should not run the skill's bearer-token/API-key installer again. It should verify that the Advertisable tools are visible and then use the skill's tool workflow guidance.

## API Key Fallback Setup Paths

The API-key setup paths are fallbacks for users who install this skill directly from GitHub without first connecting the MCP through OAuth device flow, or for clients where OAuth setup is unsupported or failed.

In those fallback cases, the skill instructs agents to ask the user which setup path they prefer before requesting a key:

1. **Private browser setup**: the agent starts a localhost setup page, keeps the setup script running, and sends the user a local URL. The user enters the key in the browser, not in chat.
2. **Quick chat setup**: the user pastes the key into chat and the agent configures the MCP connection.
3. **Manual setup**: the agent gives commands or config snippets and the user runs them.

For OpenClaw private setup:

```bash
node scripts/connect-local-ui.js --client openclaw
```

Important: the setup script must remain running until the user submits the key and sees the success page. If the process exits early, the localhost page will go offline.

## OpenClaw Quick Setup

With an API key in the environment:

```bash
ADVERTISABLE_API_KEY=<token> node scripts/install-openclaw-mcp.js
```

Manual command:

```bash
openclaw mcp set advertisable '{"url":"https://api-adbot.advertisable.ai/mcp/","transport":"streamable-http","headers":{"Authorization":"Bearer <the token>"}}'
```

After setup, restart the OpenClaw gateway or start a fresh agent session so the tools appear.

## Tools Documented By The Skill

The reference covers the customer tools: account and brands, products, making ads, changing and finishing them, status and sharing, avatars and pictures, hooks and ad research, editing skills, Meta ads and Instagram. For the full list, see the Tool index in `references/mcp-tools.md`.

## Important Runtime Rules

The skill contains mandatory workflow guidance for agents:

- Read `SKILL.md` before using any Advertisable MCP tool, even if the tools are already visible.
- `create_ad`, `change_ad`, `render_ad` and `edit_video` answer a paid call with `needs_confirm`, a price and a `quote_id`: tell the user the price, and only after their yes repeat the call with `confirm=true` and that `quote_id`.
- Some calls charge at once with no price (listed in `SKILL.md`): say it spends credits, check the balance and get a yes first.
- Never approve scenes or a preview for the user. Not every client stops at the scene list.
- Present brands/products as short, digestible lists instead of raw JSON payloads.
- Do not rely on chat memory for selected product IDs after `list_products`; store them in a compact OS temp file (`/tmp` or `%TEMP%`) and add the returned job IDs to it.
- Do not store API keys in the temp file.

## Repository Layout

```text
SKILL.md                         Main agent-facing skill instructions
agents/openai.yaml               Skill UI metadata
assets/server.json               Registry-style remote MCP metadata
scripts/connect-local-ui.js      Local private browser key entry flow
scripts/install-openclaw-mcp.js  OpenClaw MCP installer
scripts/verify-openclaw-mcp.js   OpenClaw config verifier
scripts/print-mcp-config.js      Client config snippet printer
scripts/generate-tools-reference.js  Refreshes the tool reference from the live server
scripts/check-tool-names.js      Checks the pages only name existing tools
references/                      Client setup and tool workflow docs
```

## Refreshing Tool References

The hosted server publishes its tool list at `https://mcp.advertisable.ai/mcp-tools.md`. A GitHub workflow copies it into `references/mcp-tools.md` every hour and fails when an update leaves a hand-written page naming a tool that no longer exists. Maintainers only, to do the same by hand (Node 18+, no API key; customers just `git pull`):

```bash
node scripts/generate-tools-reference.js
node scripts/check-tool-names.js
```

Do not edit `references/mcp-tools.md` by hand.

# Error Handling

Diagnose in this order.

## Tools Are Missing

Likely causes:

- The gateway has not restarted after MCP config changed.
- The current agent session was started before setup.
- The MCP entry is saved under the wrong name.
- The client does not support remote `streamable-http`.
- The config file or registry command wrote to a different profile/workspace.

Actions:

1. Restart the gateway or start a fresh agent session.
2. Verify the MCP entry exists.
   If only some tools are missing, call `ping`: a `tool_count` higher than what you see means the client holds an old list. Instagram posting tools appear only once a brand has Instagram connected.
3. Confirm the URL is `https://api-adbot.advertisable.ai/mcp/`.
4. Confirm the transport is `streamable-http`.
5. Confirm the header is present as `Authorization: Bearer <token>`.

## Auth Failures

Likely causes:

- Missing token.
- Expired or revoked token.
- Header says `Bearer Bearer <token>`.
- Token pasted with extra whitespace or quotes.
- The wrong user's key was configured.

Actions:

1. Reconfigure with a freshly copied key.
2. Normalize the token so there is exactly one `Bearer ` prefix.
3. Avoid printing the token while debugging.

## Brand Or Product Resolution

Likely causes:

- `list_brands` returned no brands.
- The user's brand wording matches multiple brands.
- `list_products` returned no products for the selected brand.
- The user named a product that is not in the returned product list.

Actions:

1. If there are no brands, offer to create one from their website with `create_brand` (spends credits; the first import is free).
2. If multiple brands match, show a compact numbered list of at most 5 brand names and ask the user to choose.
3. If there are no products (for a new brand, only after polling `list_products` for up to 3 minutes), offer to generate without product context and explain visuals may be less consistent.
4. If the product is not found, show up to 5 likely product alternatives with names and short distinguishing details instead of guessing.
5. Never invent `brand_id` or `product_id`.

## Lost Product Selection

Likely causes:

- `list_products` returned a large payload and the selected `product_id` was lost in later context.
- The user resumed the ad creation flow after another topic.
- The agent selected the right product once but did not preserve a compact working note.
- The agent waited until just before generation to save the product instead of saving immediately after product selection.

Actions:

1. Check the agent's temp directory for the session-scoped Advertisable selection file, such as `%TEMP%\advertisable-selection-<session>.json` or `/tmp/advertisable-selection-<session>.json`.
2. If present, read `brand_id`, `brand_name`, `product_id`, and `product_name` from that file before calling `create_ad`.
3. If the file is past `expires_at`, call `list_products` again and overwrite the file with the new selection.
4. If missing, call `list_products` again and recreate the compact selection file after choosing the product.
5. If the product was selected but the file was not created immediately, create it now and treat that as a protocol recovery.
6. Do not call `create_ad` with a product ID from memory.
7. Keep the file and add the job ids to it. Overwrite it when the user changes brand or product.
8. Never store the API key or full product payload in the selection file.

## Generation Jobs

Likely causes:

- The job is still running, or waits for the person (`needs_input`).
- A call returned an error or timed out, so it is unclear whether it ran.
- The user asks for status but does not know the job id.
- A job failed during generation.

Actions:

1. Use `get_status` with the `what` and `job_id` from the call that started the job.
2. After an error or timeout, call `get_request` before calling the same tool again.
3. Use `list_recent_ads` to find unknown recent jobs.
4. Do not resubmit a running job. Use `stop_ad` only if the user asks.
5. If a job failed, say why and offer a retry when `recoverable` allows it; a retry that costs needs a new yes.

## Wallet And Credits

Likely causes:

- Wallet status is `frozen` or `closed`.
- Available balance is too low.
- Funds are reserved by in-flight jobs.
- A tool reports insufficient credits.

Actions:

1. Call `get_wallet_balance`.
2. Quote `available_usd` in plain language.
3. If `reserved_usd` is nonzero, mention that some funds are reserved by in-flight work.
4. If wallet status is not `active`, do not start paid work.
5. If credits are insufficient, tell the user the available balance and ask them to add funds or reduce the request before retrying.

## Transport Failures

Likely causes:

- Network cannot reach the remote MCP server.
- Client lacks `streamable-http` support.
- Server returned an HTTP error.
- Proxy or firewall blocked outbound HTTPS.

Actions:

1. Confirm the client supports remote streamable HTTP MCP servers.
2. Confirm outbound HTTPS to `https://api-adbot.advertisable.ai/mcp/`.
3. Retry once after restart.
4. If the entry exists and network is reachable, ask the user whether the token may have been revoked.

## Stale References

If a tool name, parameter, or behavior differs from `references/mcp-tools.md`, prefer the live MCP schema and update the skill with `git pull`. `scripts/generate-tools-reference.js` is for maintainers only: it edits a tracked file, which blocks the next pull.

# Video Ad Workflows

Use this reference after the Advertisable MCP tools are visible in the live tool list. Every tool and input is in `references/mcp-tools.md` (start at its Tool index). The sections below cover the common flows.

## The Price Step

`create_ad`, `change_ad`, `render_ad` and `edit_video` ask before spending, except for the calls that charge at once (below):

1. Call without `confirm`. A paid call answers `needs_confirm` with the price and a `quote_id`.
2. Tell the person the price and what it makes, for example: "This makes 1 vertical UGC storyboard of <product> for $<price>. Shall I go ahead?"
3. After their yes, call again with the same arguments, `confirm=true` and that `quote_id`.

A yes covers one step. Each later paid step gets its own price and yes.

Some calls charge on the first call and give no price (the list is in `SKILL.md`, The Price Step): say it spends credits, check `get_wallet_balance`, get a yes, then call.

## New Ad

1. Call `list_brands` (pass `search` when the user names a brand). No match: ask, then `create_brand` with name and website (spends credits; the first import is free). Then poll `list_products` for up to 3 minutes before saying there are no products. Wrong website or a failed import: `create_brand` again with the right website and `existing_brand_id`, never a second brand.
2. Call `list_products` and match the user's wording. Unclear: show a short list and ask. No products: offer to go on without one.
3. Save the selection file (below).
4. Pick `what` from the table. Pass the brief in the person's words and only the arguments their request needs.
5. Say what you are about to make, read the selection file, and call `create_ad` through the price step (`preview_video`, and `freestyle` without `final_video`, charge at once).
6. Add the returned job ids to the file. Follow each entry of `status_checks` with `get_status`.

An ad from nothing but a website: `create_ad` with `what=ugc` and `website`, no `brand_id`. When done, `get_status` with `what=website_ad` answers `ad_job_id`: use that id for scenes, changes and the video.

| The user wants | `create_ad` `what=` |
|---|---|
| A creator talking to camera (UGC); `count` for several | `ugc` |
| Their version of a reference video or ad | `ugc` with `reference_url` or `slide_urls` |
| Product shots under a voiceover | `broll` |
| Pixar / claymation / anime style | `animated` |
| Motion graphics, no actors | `motion` |
| One tight 15-second idea | `shorts` |
| A free brief plus images | `freestyle` |
| To see a preview first (the preview itself costs credits) | `preview_video` |
| Image ads | `statics` |
| A carousel or LinkedIn document | `carousel` |
| A visual for a LinkedIn post | `post_visual` |

Ask one short question when the kind is unclear.

## Scenes And Previews

In Claude, Claude Code and ChatGPT a new UGC ad stops at its scene list, before any picture. In other clients, for remakes (`reference_url` / `slide_urls`) and with `final_video=true`, the pictures are drawn at once and the quote covers them. So read what the quote says it makes, tell the person, then follow `get_status`.

When it stops at the scenes:

1. `show_ad` with `view=scenes`. Show the scenes and wait.
2. Changes: `change_ad` with `what=scenes` or `what=script`.
3. After their yes: `render_ad` with `what=pictures`. Then `show_ad` and let them check the pictures.
4. Fix a picture with `change_ad` (`what=picture` keeps the rest, `what=redraw` starts again).
5. `render_ad` with `what=clips` to check clips first, or go straight to `what=final_video`.

Other video kinds stop at the storyboard unless `final_video=true`; ask which they want if they have not said. Motion films and shorts finish themselves.

A preview video costs credits to preview. Show it; change it with `revise_preview_video` (costs again). After their yes to that exact `preview_version`, call `render_ad` with `what=video` and `version=<that preview_version>`, which shows the price first. Do not use `approve_preview_video`: it charges without one.

Status `choose_photos`: the person picks product photos, then call `create_ad` again. `needs_style` / `needs_brand`: ask, then call again.

## Status

1. Call `get_status` with the job's `what` and `job_id`.
2. While queued or running, pass the last `rev` as `since_rev` with `wait` instead of sleeping.
3. `needs_input`: show the person what it asks about and wait.
4. `failed`: say why and offer a retry.

Never start a second job because the first is still running, and never promise a finish time. After an error or timeout, check `get_request` before calling again.

## Final Video And Sharing

1. `render_ad` with `what=final_video`, through the price step.
2. Poll `get_status` with `what=full_video` until it is done.
3. `show_ad` to see it. `create_video_share` (pass `brand_id`) gives a link anyone can watch without signing in (commenting needs a signed-in client); `create_watch_link` only plays the video. Send the link, never the raw file.

If a share link is refused for a b-roll, animated, motion or freestyle ad, run `render_ad` with `what=finalize` first.

## Change An Ad

- Before the final video: `change_ad` (script, scenes, pictures, beats, camera motion, music, references, hook, avatar).
- Finished video: `edit_video` with `what=change` for plain words, `what=exact` for precise cuts (read `get_video_edit` first), `what=undo` to go back.
- Image ads and carousels: `change_ad` with `what=picture` or `what=redraw`.
- A saved on-camera person: `list_avatars` or `create_avatar`, then `change_ad` with `what=avatar` before a UGC ad's scripts are written.

Never make a new ad to change one. The exception is another take on a video ad: `regenerate_variation` (ask whether to keep character and location) works only for ads whose id starts with `adbot-`; for any other ad it is a new `create_ad`.

## Client Comments

1. `list_client_comments` with the brand.
2. `change_ad` with `what=client_comments`, the client's words verbatim (or `what=picture` with the `comment_id`).
3. Redraw pictures first, then `render_ad` with `what=clips` for those scenes.
4. For a note on a finished video, `get_reviewed_cut` finds the cut and scene, then `edit_video`.

## Hooks, Instagram, Editing Skills

- Hooks: `generate_hook_scripts` writes a set (charges at once), `get_hook_sets` reads or downloads earlier ones (free). To film one, get its script with `get_hook_sets` (`hook_set_id`, `hook_ids`), split it into one or two sentences per scene, the hook first, word for word, and pass them to `create_ad` as `script_lines`.
- Instagram: check `instagram_connection_status` first. Not connected: the Advertisable team connects it. Call `post_to_instagram` only after the person confirmed the media, post type, time and caption.
- Editing preferences: `get_editing_skill` lists how the brand's videos are edited; `save_editing_skill` adds one. Confirm the text with the person first. A file from their computer goes through `upload_url` with `what=editing_skill`; imported skills stay drafts until activated.
- Files: `upload_url` with `what=file` for a file you have on disk; its other kinds give the person an upload link.

## Digestible Brand/Product Output

When showing brands or products to the user, never paste raw tool payloads, full JSON, or long unfiltered lists. Convert tool output into a short, scannable choice list.

Default format for brand choices:

```text
I found a few possible brands:

1. Brand Name
2. Another Brand
3. Third Brand

Which one should I use?
```

Default format for product choices:

```text
I found these matching products:

1. Product Name — short description or URL domain if useful
2. Another Product — short description or URL domain if useful
3. Third Product — short description or URL domain if useful

Which product should I use?
```

Rules:

- Show at most 5 options by default.
- If there are many results, show the best matches first and say there are more available.
- Use product names first; include descriptions only when they help distinguish similar products.
- Hide IDs by default. Include `brand_id`, `product_id`, or `job_id` only when the user asks for technical details or when confirming a precise selection would prevent ambiguity.
- Do not show the full `product_page_url` unless it helps the user distinguish products; prefer the domain or a short label.
- If one match is very likely, say which one you selected and ask for confirmation instead of listing many choices.
- Keep follow-up questions short: ask for brand choice or product choice, not every setting at once.

## Temporary Selection File

Required whenever a product is chosen from `list_products`, so the ID survives long chats. Write it right away, in the OS temp directory, not the project:

```text
/tmp/advertisable-selection-<session-id>.json
%TEMP%\advertisable-selection-<session-id>.json
```

If files are not available, keep the same object as a short visible note in the chat.

```json
{
  "brand_id": "<brand uuid>",
  "brand_name": "<brand name>",
  "product_id": "<product uuid or null>",
  "product_name": "<product name or null>",
  "jobs": [{ "what": "<kind>", "job_id": "<id>" }],
  "expires_at": "<about 2 hours from now>"
}
```

- Read it before every `create_ad` with a product and use its `product_id`.
- Add job ids after each start. Do not delete the file.
- Overwrite it when the brand or product changes. Past `expires_at`, select again.
- Never store the API key or a full tool payload in it.

## Safety Rules

- Never confirm a paid step or approve scenes or a preview on the person's behalf.
- Do not invent `brand_id`, `product_id`, `job_id` or `quote_id`, or guess among several matches.
- Do not include the API key in tool arguments.
- Ask one clear question at a time.

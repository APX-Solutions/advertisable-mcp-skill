# Advertisable MCP Tools

Generated from the live Advertisable MCP server at each release. Prefer the live MCP schema if it differs from this file.

The MCP client supplies `Authorization: Bearer <token>`; never put the API key in tool arguments. Read `references/video-ad-workflows.md` before creating, editing or rendering ads, and confirm with the user before any tool that spends credits.

Tools: 69

## Tool index

- Account and brands: ping, get_wallet_balance, list_brands, get_brand, create_brand, get_brand_dna, get_onboarding_form, fill_onboarding_form, onboarding_form_link, open_link, report_bug
- Products: list_products, add_product, update_product, analyze_product, choose_product_photos, show_product_photos
- Making ads: create_ad, upload_url, list_models
- Changing and finishing ads: change_ad, render_ad, edit_video, get_video_edit, regenerate_variation, revise_preview_video, approve_preview_video, stop_ad, delete_static_item
- Seeing, status and sharing: show_ad, get_status, get_request, list_recent_ads, get_batch, get_reviewed_cut, list_client_comments, create_video_share, create_watch_link
- Avatars and pictures: list_avatars, create_avatar, generate_image_direct, show_direct_generation, list_direct_models
- Hooks and ad research: generate_hook_scripts, get_hook_sets, foreplay_search_ads, foreplay_competitor_ads
- Editing skills: get_editing_skill, save_editing_skill, delete_editing_skill
- Meta ads: meta_connection_status, meta_connect_link, meta_campaigns, meta_adsets, meta_ad_detail, meta_top_ads, meta_daily, meta_performance, meta_weekly_report, meta_alerts, meta_competitor_ads
- Instagram: instagram_connection_status, add_organic_upload, cancel_scheduled_post, list_instagram_audio, list_organic_uploads, list_scheduled_posts, post_to_instagram, reschedule_post

## add_organic_upload

Listed only once one of your brands has Instagram connected.

Store a video for the brand's Instagram and get its media_key (for
post_to_instagram), from ONE of:
- upload_key: a file you sent with upload_url;
- video_url: a public https link to the video FILE (a CDN / S3 / direct
.mp4 link; a Google Drive or Dropbox share link works too). Not a web
page, not a link behind a login.
The video is checked like every Instagram upload (real MP4/MOV, up to
1 GB, 3 s to 15 min); a refusal comes back as {added: false, reason}.
Downloading a link can take a minute for a big file.

Args:
brand_id: Brand UUID.
upload_key: From upload_url, after the file was POSTed.
video_url: A public https link to the video file.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "upload_key": {
      "default": "",
      "title": "Upload Key",
      "type": "string"
    },
    "video_url": {
      "default": "",
      "title": "Video Url",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "add_organic_uploadArguments",
  "type": "object"
}
```

## add_product

Add a product to a brand — one that is not in its website catalog yet
(a new flavour, a redesigned pack) — so ads can be made with it.

Give its images as links: Google Drive or Dropbox files shared as
"anyone with the link", or any public image URL (first link = main image;
up to 12). Files attached in this chat cannot be sent from here — for
those, add the product by name and hand the person the link from upload_url (what=product_photos).
Or give only product_page_url and the page is imported (name,
description, images). The product is analyzed (AI vision, ~20–60 s) and
then ready for create_ad.

Links that could not be fetched come back in failed_images with why (most
often: a Drive file not shared publicly).

Args:
brand_id: Brand UUID (from list_brands).
name: Product name, e.g. "REDSALT Elite – Hawaiian Watermelon".
description: What it is: flavour, size, serving, claims — as on the pack.
image_urls: Links to its images.
product_page_url: Its page on the brand's site, to import from.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "name": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Name"
    },
    "description": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Description"
    },
    "image_urls": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Image Urls"
    },
    "product_page_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Product Page Url"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "add_productArguments",
  "type": "object"
}
```

## analyze_product

Analyzes one of the brand's products with AI vision so it can feature
in ad generation.

Not needed before an ad: the ad tools analyze their product themselves
when the ad starts. Use it to show a fresh product's photos
(show_product_photos), or when the person asks. Already-analyzed
products return immediately with cached=true. Takes ~10-30 seconds.

Args:
brand_id: Brand UUID (from list_brands).
product_id: Product id from list_products.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "product_id": {
      "title": "Product Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id",
    "product_id"
  ],
  "title": "analyze_productArguments",
  "type": "object"
}
```

## approve_preview_video

Approves one exact preview version of a preview video and makes the whole video from it: every
scene's clip with its pictures as references, the voiceover, the music and the edit (paid, about
10-25 minutes).

Call it ONLY after the person said yes to THIS preview_version in this chat, after you showed it.
Never on your own, never because the preview looks good, never after a change they have not seen.
If they want any change, use revise_preview_video instead and show the new version.

If you no longer have the job_id, call without it; the server finds this person's preview. Never ask
the person for an id. Without preview_version nothing is approved: the answer has the preview to show.

Args:
job_id: The preview video's job_id, when you have it.
brand_id: Its brand_id, when you have it.
preview_version: The version the person approved.
video_model: Only when the person names one (list_models shows them, e.g. "kling", "veo",
"omni"). Default: Seedance 2.0.
title: The preview's title the person named (status "which_preview").

status "preview_changed": show the preview again and ask before approving. "unknown_model": pick
one of `models` or ask.

Input schema:

```json
{
  "properties": {
    "job_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Job Id"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "preview_version": {
      "anyOf": [
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Preview Version"
    },
    "video_model": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Video Model"
    },
    "title": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Title"
    }
  },
  "title": "approve_preview_videoArguments",
  "type": "object"
}
```

## cancel_scheduled_post

Listed only once one of your brands has Instagram connected.

Take a post off the schedule before it goes out — only when the
person asked. Their own scheduled video is removed from the calendar; a
planned calendar post stays there without a time. A post already
publishing or live cannot be cancelled ({cancelled: false, reason}).

Args:
brand_id: Brand UUID.
post_id: From list_scheduled_posts.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "post_id": {
      "title": "Post Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id",
    "post_id"
  ],
  "title": "cancel_scheduled_postArguments",
  "type": "object"
}
```

## change_ad

Change an ad that exists, before its final video: script, scenes, a picture, beats, camera motion, a
short's references, animated music, a preview video, a hook, a client's notes, the avatar. One tool for
every kind of ad: the job's own kind decides how, and a change that kind doesn't have is refused with
the call that does it.

Never make a new ad (create_ad) to change one. A finished video is changed with edit_video; making
pictures, clips or the final video is render_ad. See the ad with show_ad.

Paid changes need the person's yes: call without confirm, tell them what it makes and its price, then call again with
confirm=true and the quote_id. Check the result with get_status (or show_ad).

Input schema:

```json
{
  "$defs": {
    "ChangeItem": {
      "additionalProperties": true,
      "description": "One entry of change_ad `items`. One flat shape; each key says which `what` uses it. Other keys pass\nthrough (a client_comments entry verbatim from list_client_comments); the backend ignores what it does not use.",
      "properties": {
        "segment_id": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "script, picture, client_comments, camera_motion: the frame's id.",
          "title": "Segment Id"
        },
        "scene": {
          "anyOf": [
            {
              "minimum": 1,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "scenes, camera_motion: the scene number (show_ad view=scenes).",
          "title": "Scene"
        },
        "line": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "script: the exact new spoken line, word for word. beats: the part of the scene's line said in this beat.",
          "title": "Line"
        },
        "change": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "script, picture: the change in the person's words.",
          "title": "Change"
        },
        "comment_id": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "picture: a client's comment id, instead of change.",
          "title": "Comment Id"
        },
        "include_product": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "picture: show the product in the redrawn picture.",
          "title": "Include Product"
        },
        "base_version_index": {
          "anyOf": [
            {
              "minimum": 0,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "picture: edit this earlier version of the picture.",
          "title": "Base Version Index"
        },
        "reference_image_urls": {
          "anyOf": [
            {
              "items": {
                "type": "string"
              },
              "maxItems": 6,
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "picture: pictures to use as references.",
          "title": "Reference Image Urls"
        },
        "product_photo_urls": {
          "anyOf": [
            {
              "items": {
                "type": "string"
              },
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "picture: product photos to draw from.",
          "title": "Product Photo Urls"
        },
        "shows": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "scenes: the scene's new description (one moment the camera sees). beats: what this beat shows.",
          "title": "Shows"
        },
        "motion": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "scenes: a new camera / movement line for the clip.",
          "title": "Motion"
        },
        "motion_prompt": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "camera_motion: the scene's complete new motion prompt, word for word.",
          "title": "Motion Prompt"
        },
        "camera_angle": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "camera_motion: the camera angle.",
          "title": "Camera Angle"
        },
        "mood": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "camera_motion: the mood.",
          "title": "Mood"
        },
        "text": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "client_comments: the client's note, verbatim from list_client_comments.",
          "title": "Text"
        },
        "seconds": {
          "anyOf": [
            {
              "exclusiveMinimum": 0,
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beats: how long the beat lasts; they sum to the scene's length.",
          "title": "Seconds"
        },
        "voiceover": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beats: the voice carries on over a cutaway.",
          "title": "Voiceover"
        },
        "cut": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beats: a hard cut into this beat.",
          "title": "Cut"
        },
        "references": {
          "anyOf": [
            {
              "items": {
                "type": "string"
              },
              "maxItems": 3,
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beats: up to 3 public https pictures for this beat.",
          "title": "References"
        },
        "hook_id": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "redo_hooks: a hook to redo.",
          "title": "Hook Id"
        }
      },
      "title": "ChangeItem",
      "type": "object"
    },
    "ChangeOptions": {
      "additionalProperties": false,
      "description": "Rare settings one change has; each key says which `what`.",
      "properties": {
        "keep_structure": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "script: keep every scene and its order (default true).",
          "title": "Keep Structure"
        },
        "headline": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "redraw (carousel): the slide's headline.",
          "title": "Headline"
        },
        "subhead": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "redraw (carousel): the slide's subhead.",
          "title": "Subhead"
        },
        "cta": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "redraw (carousel): the slide's call to action. hook: the new CTA.",
          "title": "Cta"
        },
        "draw_pictures": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beats: draw the later beats' pictures (paid).",
          "title": "Draw Pictures"
        },
        "redraw": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beats: with draw_pictures, redraw every later beat's picture.",
          "title": "Redraw"
        },
        "beat": {
          "anyOf": [
            {
              "minimum": 1,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beat_picture: the beat number.",
          "title": "Beat"
        },
        "image_model": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "beat_picture: the picture model.",
          "title": "Image Model"
        },
        "replace": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "references: replace the shot's references.",
          "title": "Replace"
        },
        "kind": {
          "anyOf": [
            {
              "enum": [
                "sung",
                "instrumental"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "music: sung (the script as lyrics) or instrumental. Omit to keep what the ad has.",
          "title": "Kind"
        },
        "preview_version": {
          "anyOf": [
            {
              "minimum": 1,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "preview: the preview version to change.",
          "title": "Preview Version"
        },
        "hook": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "hook: the new hook line.",
          "title": "Hook"
        },
        "on_screen_text": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "hook: the new on-screen text.",
          "title": "On Screen Text"
        },
        "opening_shot": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "hook: the new opening shot.",
          "title": "Opening Shot"
        },
        "script": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "hook: the new script.",
          "title": "Script"
        },
        "undo": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "hook: put the previous version back.",
          "title": "Undo"
        },
        "general_comments": {
          "anyOf": [
            {
              "items": {
                "type": "string"
              },
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "client_comments: notes on the whole storyboard.",
          "title": "General Comments"
        },
        "storyboard_name": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "client_comments: the storyboard's name, for context.",
          "title": "Storyboard Name"
        },
        "allow_structure": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "client_comments: may scenes be added or dropped (default true).",
          "title": "Allow Structure"
        }
      },
      "title": "ChangeOptions",
      "type": "object"
    }
  },
  "properties": {
    "job_id": {
      "description": "The ad's job id (a storyboard, static or carousel job, a short, a preview video). For hook and redo_hooks: the hook_set_id.",
      "title": "Job Id",
      "type": "string"
    },
    "what": {
      "description": "script: the spoken lines (change and/or items [{segment_id, line?, change?}]). scenes: rewrite scenes of a UGC storyboard waiting for approval (items [{scene, shows, motion?, camera?}]). picture: change a picture, keeping the rest (storyboard: segment_id + change, or items [{segment_id, change, comment_id?}]; statics: segment_id; carousel: number = the slide). redraw: draw a picture again from scratch (same; a storyboard without segment_id: the failed ones). beats: a scene's beats (number = the scene; change = what happens, or items = the exact beats). beat_picture: one beat's picture (number = the scene, options.beat, change or image_urls). camera_motion: scenes' motion prompts word for word (items [{scene, motion_prompt?, camera_angle?, mood?}]). references: a short's shot pictures (number = the shot, image_urls). music: an animated film's music (change = the style). preview: change a preview video before it is made. hook / redo_hooks: a hook set's hook (hook_id). client_comments: apply a client's notes (items [{segment_id, text}] verbatim from list_client_comments; change = a note for the whole storyboard). avatar: put a saved avatar on a UGC storyboard before its scripts (avatar_id).",
      "enum": [
        "script",
        "scenes",
        "picture",
        "redraw",
        "beats",
        "beat_picture",
        "camera_motion",
        "references",
        "music",
        "preview",
        "hook",
        "redo_hooks",
        "client_comments",
        "avatar"
      ],
      "title": "What",
      "type": "string"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Brand UUID. Optional: the job's own brand is used. Required for hook / redo_hooks.",
      "title": "Brand Id"
    },
    "change": {
      "anyOf": [
        {
          "maxLength": 2000,
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The change in the person's words, verbatim for a client's note.",
      "title": "Change"
    },
    "segment_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "picture, redraw on a storyboard or static ads: the picture id from get_status items[].id. redraw on a storyboard without it: every failed picture.",
      "title": "Segment Id"
    },
    "number": {
      "anyOf": [
        {
          "minimum": 1,
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "A number: picture / redraw on a carousel: the slide number. beats, beat_picture: the scene number. references: the shot number.",
      "title": "Number"
    },
    "hook_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "hook, redo_hooks: the hook_id.",
      "title": "Hook Id"
    },
    "avatar_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "avatar: the saved avatar's id (list_avatars).",
      "title": "Avatar Id"
    },
    "items": {
      "anyOf": [
        {
          "items": {
            "$ref": "#/$defs/ChangeItem"
          },
          "maxItems": 50,
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Several at once; each entry uses only the keys of its `what`. script: {segment_id, line?, change?}. scenes: {scene, shows, motion?, camera? (angle of the new picture)}. picture: {segment_id, change, comment_id?}. beats: the exact beats {shows, seconds, line?, voiceover?, cut?, references?}. camera_motion: {scene, motion_prompt?, camera_angle?, mood?}. client_comments: {segment_id, text}. redo_hooks: {hook_id}.",
      "title": "Items"
    },
    "image_urls": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "maxItems": 12,
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Pictures to use: references (a short's shot) or beat_picture (first one).",
      "title": "Image Urls"
    },
    "options": {
      "anyOf": [
        {
          "$ref": "#/$defs/ChangeOptions"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Rare settings one change has; each key says which `what` takes it. A key another `what` doesn't take is refused by name; a misspelled key is refused by the schema."
    },
    "confirm": {
      "default": false,
      "description": "Paid changes (picture, redraw, beat pictures, music, client_comments) run only with true, and only after the person said yes. Without it the answer is needs_confirm and nothing is spent.",
      "title": "Confirm",
      "type": "boolean"
    },
    "quote_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The quote_id of the needs_confirm answer that showed the person the price: pass it with confirm=true and the same arguments. Never invent one.",
      "title": "Quote Id"
    }
  },
  "required": [
    "job_id",
    "what"
  ],
  "title": "change_adArguments",
  "type": "object"
}
```

## choose_product_photos

Save which of a product's photos its ads are made from — remembered on
the product for every future ad made through the MCP. Numbers from
show_product_photos, best first; an empty list clears the choice (ads then
use the flow's default).

Args:
brand_id: Brand UUID.
product_id: From list_products.
photos: Photo numbers to use, e.g. [2, 5]; [] clears.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "product_id": {
      "title": "Product Id",
      "type": "string"
    },
    "photos": {
      "items": {
        "type": "integer"
      },
      "title": "Photos",
      "type": "array"
    }
  },
  "required": [
    "brand_id",
    "product_id",
    "photos"
  ],
  "title": "choose_product_photosArguments",
  "type": "object"
}
```

## create_ad

Start any ad: video, b-roll, animated, motion, shorts, freestyle, preview video, statics, carousel,
or LinkedIn post visual. An ad from nothing but a website is what=ugc with website. Makes a NEW ad: to
change one that exists, use its edit tools, never this again.

Pick `what`, pass the brief, and only the arguments the person's request needs. An argument the kind
doesn't take is refused by name, nothing is spent.

Before calling: say what you are about to make. Describe the product only as list_products shows it.

Answers immediately. `status_checks` lists {what, job_id} to pass to get_status. In a chat a video
stops for the person: at the scene list (show_ad view=scenes, render_ad what=pictures after their yes) or at the
preview (preview_video: approve_preview_video only after their yes to that preview_version). Status
"choose_photos": the person picks product photos in the picker, then call create_ad again with the same
arguments. "needs_style" / "needs_brand": ask the person, then call again.

Input schema:

```json
{
  "$defs": {
    "Attribution": {
      "additionalProperties": true,
      "properties": {
        "name": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Name"
        },
        "role": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Role"
        },
        "handle": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Handle"
        }
      },
      "title": "Attribution",
      "type": "object"
    },
    "CarouselSlide": {
      "additionalProperties": true,
      "properties": {
        "role": {
          "anyOf": [
            {
              "enum": [
                "hook",
                "point",
                "takeaway"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Role"
        },
        "headline": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Headline"
        },
        "title": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "Same as headline.",
          "title": "Title"
        },
        "subhead": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Subhead"
        },
        "body": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "Same as subhead.",
          "title": "Body"
        }
      },
      "title": "CarouselSlide",
      "type": "object"
    },
    "Character": {
      "additionalProperties": true,
      "properties": {
        "image_url": {
          "description": "https picture of the locked cast member.",
          "title": "Image Url",
          "type": "string"
        },
        "name": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Name"
        },
        "gender": {
          "anyOf": [
            {
              "enum": [
                "male",
                "female",
                "neutral"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Gender"
        },
        "description": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Description"
        }
      },
      "required": [
        "image_url"
      ],
      "title": "Character",
      "type": "object"
    },
    "CreateOptions": {
      "additionalProperties": false,
      "description": "Rare settings only one kind has; each key says which. A key the chosen kind doesn't take is refused by name.",
      "properties": {
        "broll_count": {
          "anyOf": [
            {
              "maximum": 4,
              "minimum": 0,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "video_ad: how many b-roll scenes (0-4).",
          "title": "Broll Count"
        },
        "custom_script": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "video_ad: the whole script as one text, word for word; it is split into scenes.",
          "title": "Custom Script"
        },
        "same_brief": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "video_ad with count>1: every storyboard follows the brief as written (takes of one script).",
          "title": "Same Brief"
        },
        "brand_name": {
          "anyOf": [
            {
              "maxLength": 200,
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "video_ad with website: the brand's name if the brand doesn't exist yet.",
          "title": "Brand Name"
        },
        "avatar_ids": {
          "anyOf": [
            {
              "items": {
                "type": "string"
              },
              "maxItems": 10,
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "broll: brand avatar ids (list_avatars) to cast. Only when asked.",
          "title": "Avatar Ids"
        },
        "story_concept": {
          "anyOf": [
            {
              "enum": [
                "anthro_drama",
                "human_drama",
                "underdog_flex",
                "animal_buddies",
                "mascot_hero",
                "action_short",
                "song_vsl"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "animated: the story concept.",
          "title": "Story Concept"
        },
        "characters": {
          "anyOf": [
            {
              "items": {
                "$ref": "#/$defs/Character"
              },
              "maxItems": 3,
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "animated: up to 3 locked cast members.",
          "title": "Characters"
        },
        "angle": {
          "anyOf": [
            {
              "enum": [
                "pain-denial",
                "before-after",
                "feature-tour",
                "promo"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "motion: the film's angle (default pain-denial).",
          "title": "Angle"
        },
        "cta_label": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "motion: the closing call to action, e.g. 'Shop now'.",
          "title": "Cta Label"
        },
        "figures": {
          "anyOf": [
            {
              "items": {
                "$ref": "#/$defs/Figure"
              },
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "motion: the real numbers the film may show. Only these appear.",
          "title": "Figures"
        },
        "plan": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "motion: plan the scenes first and lock the plan in.",
          "title": "Plan"
        },
        "tier": {
          "anyOf": [
            {
              "enum": [
                "standard",
                "premium"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "motion: standard (default) or premium (also AI clips and a voiceover).",
          "title": "Tier"
        },
        "edit_video_url": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "motion: the creator's own raw video to edit (https).",
          "title": "Edit Video Url"
        },
        "style_reference_url": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "motion: a video or image whose edit look to copy.",
          "title": "Style Reference Url"
        },
        "no_product": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "shorts / video_ad: no product at all.",
          "title": "No Product"
        },
        "want_music": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "shorts: add a music bed (default true).",
          "title": "Want Music"
        },
        "creative_mode": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "shorts: the dashboard's creative mode (omit for auto).",
          "title": "Creative Mode"
        },
        "keep_reference_audio": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "shorts: keep the reference video's audio (needs reference_url).",
          "title": "Keep Reference Audio"
        },
        "enrich_brief": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "statics: let the brief be enriched (default true).",
          "title": "Enrich Brief"
        },
        "keep_brief_verbatim": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "statics: use the brief word for word.",
          "title": "Keep Brief Verbatim"
        },
        "page_url": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "statics: a page to take the offer from.",
          "title": "Page Url"
        },
        "archetype": {
          "anyOf": [
            {
              "enum": [
                "listicle",
                "us_vs_them",
                "paso",
                "before_after",
                "myth_fact",
                "feature_tour",
                "testimonial_stack",
                "custom"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "carousel: the narrative shape. Omit: picked from the brief.",
          "title": "Archetype"
        },
        "mode": {
          "anyOf": [
            {
              "enum": [
                "auto",
                "ad",
                "post"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "carousel: ad, post (a LinkedIn document) or auto (default).",
          "title": "Mode"
        },
        "direction": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "carousel (post mode) / post_visual (painted): the art direction, never words to draw.",
          "title": "Direction"
        },
        "slides": {
          "anyOf": [
            {
              "items": {
                "anyOf": [
                  {
                    "type": "string"
                  },
                  {
                    "$ref": "#/$defs/CarouselSlide"
                  }
                ]
              },
              "type": "array"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "carousel post mode: the exact copy per slide (a plain string is the headline).",
          "title": "Slides"
        },
        "kind": {
          "anyOf": [
            {
              "enum": [
                "quote_card",
                "document",
                "clip"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "post_visual: quote_card (one image), document (slides + PDF) or clip (15-30 s MP4).",
          "title": "Kind"
        },
        "takeaway": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "post_visual: the closing line.",
          "title": "Takeaway"
        },
        "subline": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "post_visual: a second line under the hook.",
          "title": "Subline"
        },
        "attribution": {
          "anyOf": [
            {
              "$ref": "#/$defs/Attribution"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "post_visual: {name, role, handle} shown small."
        },
        "register": {
          "anyOf": [
            {
              "enum": [
                "light",
                "dark",
                "auto"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "post_visual: light, dark or auto (the brand's own).",
          "title": "Register"
        }
      },
      "title": "CreateOptions",
      "type": "object"
    },
    "Figure": {
      "additionalProperties": true,
      "properties": {
        "label": {
          "title": "Label",
          "type": "string"
        },
        "value": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "integer"
            },
            {
              "type": "number"
            }
          ],
          "title": "Value"
        },
        "unit": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Unit"
        },
        "source": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Source"
        }
      },
      "required": [
        "label",
        "value"
      ],
      "title": "Figure",
      "type": "object"
    }
  },
  "properties": {
    "what": {
      "description": "The kind of ad. ugc: a UGC storyboard, a person talking to camera (with reference_url or slide_urls: a remake of that ad; with count>1: several storyboards from one brief). broll: product scenes under a voiceover. animated: an animated story. motion: a motion-graphics film, no actors. shorts: one 15 s finished short. freestyle: the director picks the format from the brief and images. preview_video: a video shown as a preview (pictures, words, look) before anything is paid. statics: picture ads. carousel: a multi-slide carousel. post_visual: the visual for a founder's own LinkedIn post. An ad from nothing but a website: ugc with website=.",
      "enum": [
        "ugc",
        "video_ad",
        "broll",
        "animated",
        "motion",
        "shorts",
        "freestyle",
        "preview_video",
        "statics",
        "carousel",
        "post_visual"
      ],
      "title": "What",
      "type": "string"
    },
    "brief": {
      "default": "",
      "description": "What the ad should do, in the person's words: the idea, the setting, the look. Not exact spoken lines (script_lines). post_visual: the hook, its first line. Optional for a remake (video_ad with reference_url or slide_urls): it follows its reference.",
      "title": "Brief",
      "type": "string"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Brand UUID from list_brands. Required except for freestyle, preview_video and ugc with website (taken from the images or the person's only brand).",
      "title": "Brand Id"
    },
    "product_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Product UUID from list_products. Omit to use the brand's best seller.",
      "title": "Product Id"
    },
    "product_photos": {
      "anyOf": [
        {
          "items": {
            "type": "integer"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Photo numbers from show_product_photos, for this ad only. Needs product_id.",
      "title": "Product Photos"
    },
    "aspect_ratio": {
      "anyOf": [
        {
          "enum": [
            "9:16",
            "4:5",
            "1:1",
            "16:9"
          ],
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Omit for the kind's default: 9:16 for videos, 4:5 for statics, carousels and post visuals, the reference's own shape for a remake. preview_video takes 9:16 or 16:9.",
      "title": "Aspect Ratio"
    },
    "count": {
      "anyOf": [
        {
          "maximum": 10,
          "minimum": 1,
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "How many: video_ad 1-8 storyboards (a remake 1-5), statics 1-10 pictures (default 2), motion 1-3 films, shorts 1-4 takes. Every other kind makes one.",
      "title": "Count"
    },
    "scene_count": {
      "anyOf": [
        {
          "maximum": 25,
          "minimum": 1,
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Scenes: video_ad 1-4 talking scenes (1-10 with options.custom_script), broll 2-20 (default 6), animated 1-25 (omit: the story decides), carousel slides (default 3). With script_lines the count is the lines given.",
      "title": "Scene Count"
    },
    "duration_seconds": {
      "anyOf": [
        {
          "maximum": 60,
          "minimum": 6,
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "preview_video: 10-60 (default 20). motion: exactly 6, 10, 15, 20, 30, 45 or 60 (default 15). post_visual with options.kind=clip: 15, 20, 25 or 30. Another value for the kind is refused.",
      "title": "Duration Seconds"
    },
    "style": {
      "anyOf": [
        {
          "enum": [
            "premium_film",
            "lifestyle",
            "ugc",
            "performance",
            "product_demo",
            "claymation",
            "papercraft",
            "3d_pixar",
            "painterly_3d",
            "2d_vector",
            "anime",
            "cinematic_illustrated",
            "realistic",
            "tv_commercial",
            "3d",
            "typeset",
            "painted",
            "directed"
          ],
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The look, per kind (another kind's style is refused). video_ad: ugc (phone-shot creator) | directed (a director's treatment first; the default with website). preview_video: premium_film | lifestyle | ugc | performance | product_demo (required unless reference_url; ask the person once if they didn't say). animated: claymation | papercraft | 3d_pixar | 2d_vector | anime. broll: realistic | tv_commercial | 3d. post_visual: typeset (default) | painted. Omit unless the person names one.",
      "title": "Style"
    },
    "script_lines": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "video_ad: the exact spoken lines, one per talking scene, in order (first is the hook, last the CTA), up to 10. With count>1 needs options.same_brief. post_visual: the points (2-8).",
      "title": "Script Lines"
    },
    "character_description": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "video_ad / animated: who is on camera (gender, age, look, setting).",
      "title": "Character Description"
    },
    "reference_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "A video to remake: video_ad (shot for shot), animated (in animated style), shorts (its idea), preview_video (preview first). TikTok, Instagram, YouTube, X, Facebook or direct video links.",
      "title": "Reference Url"
    },
    "website": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "ugc only: a brand's website (e.g. acme.com). Starts a whole UGC ad from nothing else: finds or creates the brand, reads the site, picks the best-selling product (product_id pins one), writes the scenes and STOPS there, before any picture, like any UGC ad: get_status (website_ad) turns done and gives the ad_job_id to show and approve the scenes with. name names the ad, not the brand. Don't pass brand_id with it; it takes style, options.broll_count and options.brand_name.",
      "title": "Website"
    },
    "slide_urls": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "video_ad only: a carousel (2-10) or static (1) ad to remake, its picture / video links in order.",
      "title": "Slide Urls"
    },
    "images": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Images the person gave. freestyle / preview_video: every image or product page link, unsorted. statics: style references. motion: up to 12 images or clips to use.",
      "title": "Images"
    },
    "voice_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "broll / shorts: an ElevenLabs voice id. Omit for the default voice.",
      "title": "Voice Id"
    },
    "audio_mode": {
      "anyOf": [
        {
          "enum": [
            "speech",
            "generated_music",
            "sung_music",
            "voiceover",
            "native",
            "music"
          ],
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "animated: speech (default) | generated_music | sung_music. preview_video: voiceover (default) | native | music.",
      "title": "Audio Mode"
    },
    "name": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Optional name shown in the dashboard.",
      "title": "Name"
    },
    "final_video": {
      "default": false,
      "description": "video_ad, broll, animated, freestyle: false (default) stops at the storyboard so it can be checked; true makes the whole video in one go (paid renders, 10-40 min). Ask which when the person hasn't said.",
      "title": "Final Video",
      "type": "boolean"
    },
    "image_model": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Only when the person names one: the picture model, e.g. nano banana, gpt image, flux.",
      "title": "Image Model"
    },
    "video_model": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Only when the person names one: the clip model, e.g. veo, kling, seedance fast.",
      "title": "Video Model"
    },
    "character_model": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Only when the person names one: the on-camera person's portrait model, e.g. soul.",
      "title": "Character Model"
    },
    "skip_photo_choice": {
      "default": false,
      "description": "Never stop to ask which product photos to use (automated runs, or the person said go on).",
      "title": "Skip Photo Choice",
      "type": "boolean"
    },
    "skip_scene_approval": {
      "default": false,
      "description": "video_ad: don't stop at the scene list for approval. Only when the person asks to skip it.",
      "title": "Skip Scene Approval",
      "type": "boolean"
    },
    "options": {
      "anyOf": [
        {
          "$ref": "#/$defs/CreateOptions"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Rare settings only one kind has; each key says which kind takes it. A key the chosen kind doesn't take is refused by name; a misspelled key is refused by the schema."
    },
    "confirm": {
      "default": false,
      "description": "Paid starts (ugc / video_ad, broll, animated, motion, shorts, statics, carousel, post_visual, or any kind with final_video=true; a storyboard's script and pictures are paid too) run only with true, and only after the person saw the price and said yes. Without it the answer is needs_confirm with the price and a quote_id, and nothing is spent.",
      "title": "Confirm",
      "type": "boolean"
    },
    "quote_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The quote_id of the needs_confirm answer that showed the person this price: pass it with confirm=true and the same arguments. Never invent one.",
      "title": "Quote Id"
    }
  },
  "required": [
    "what"
  ],
  "title": "create_adArguments",
  "type": "object"
}
```

## create_avatar

Make a new avatar (a reusable on-camera person) for a brand — generated
from a prompt, or from an existing picture (image_url).

Args:
brand_id: Brand UUID.
prompt: Who they are — look, age, vibe ("late-20s runner, freckles,
warm and direct"). Not needed with image_url.
image_url: Make the avatar FROM this picture instead of generating one
— e.g. the output_url of generate_image_direct (Soul 2), or any
public https photo of a person. The picture is copied to the
avatar; look, persona and name are read from it. style and
character_model are ignored. Pick a voice afterwards in the
dashboard, as for any uploaded avatar.
name: Optional display name.
style: Optional avatar style id.
character_model: Only when the person names one — the on-camera person's
portrait model, e.g. "soul" (Higgsfield Soul 2, best for people). Ids or
names; list_models shows them.

Synchronous (~30-60s). Returns {avatar_id, name, image_url, persona, ...}.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "prompt": {
      "default": "",
      "title": "Prompt",
      "type": "string"
    },
    "name": {
      "default": "",
      "title": "Name",
      "type": "string"
    },
    "style": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Style"
    },
    "character_model": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Character Model"
    },
    "image_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Image Url"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "create_avatarArguments",
  "type": "object"
}
```

## create_brand

Creates a brand from its website: the one way to add a brand and import
its products. Spends credits (the website import), except the person's
first import, which is free.

Call list_brands FIRST and reuse an existing brand_id when one matches the
user's wording — only create a brand when none exists yet. Returns the
brand_id, which you can pass straight to create_ad.

It does the whole new-brand flow, like the web app: the brand is created
and its website imported (brand DNA, product catalog, buyer personas,
competitors; onboarding="started"): poll list_products (1-3 min). If a
brand for that website already exists in the team, nothing new is created
and that brand_id comes back (duplicate=true): onboarding="existing_brand"
when it has its products, otherwise its import starts (this is also how
to retry an import that failed or ran out of credits).
onboarding="already_running": the import is under way, poll list_products.
onboarding="no_credits": not enough credits for the import.

Args:
name: Brand name (required), e.g. "Acme Coffee".
website: The brand's website URL or domain (required), e.g. "acme.com".
An online shop, Instagram or Amazon page works when there is no site.
description: Short description of the brand/business.
industry: Industry/vertical, e.g. "DTC coffee subscription".
logo_url: URL of the brand's logo image, if known.
existing_brand_id: Import the website into this brand the person ALREADY has
(from list_brands) instead of making one: a brand with no products,
or whose import failed because the website was wrong. No duplicate
check and no new brand; name only fills the answer, and
description, industry and logo_url are not
used. A brand that has its products is left as it is
(onboarding="existing_brand").

Input schema:

```json
{
  "properties": {
    "name": {
      "title": "Name",
      "type": "string"
    },
    "website": {
      "title": "Website",
      "type": "string"
    },
    "description": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Description"
    },
    "industry": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Industry"
    },
    "logo_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Logo Url"
    },
    "existing_brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Existing Brand Id"
    }
  },
  "required": [
    "name",
    "website"
  ],
  "title": "create_brandArguments",
  "type": "object"
}
```

## create_video_share

Create a public, shareable VIEW link for a job's finished video
(the /video-preview page). Permanent, no login needed to watch.

Works for every ad type. Pass brand_id: the link is then minted only after
the ad has a final video (b-roll, animated, motion graphics and freestyle
ads get theirs recorded first — see render_ad what=finalize), so it never opens on
an empty page.

Args:
job_id: The job whose final video should be shared.
brand_id: Brand UUID the job belongs to (recommended — see above).
role: Kept for compatibility; every link lets signed-in clients comment.

Returns {share_token, url} — send `url`, never the raw video file.

Input schema:

```json
{
  "properties": {
    "job_id": {
      "title": "Job Id",
      "type": "string"
    },
    "brand_id": {
      "default": "",
      "title": "Brand Id",
      "type": "string"
    },
    "role": {
      "default": "viewer",
      "title": "Role",
      "type": "string"
    }
  },
  "required": [
    "job_id"
  ],
  "title": "create_video_shareArguments",
  "type": "object"
}
```

## create_watch_link

Creates a link that plays the ad's finished video, for the person to
share with anyone: no login, no comments, nothing else on the page.

Only after the ad has its final video (render_ad what=final_video, then
get_status (what=full_video) until it is done); before that it answers that the
final video must be made first. Give the person the link as it is.

Args:
job_id: The ad's job_id.
brand_id: The brand the ad belongs to.

Returns {url}.

Input schema:

```json
{
  "properties": {
    "job_id": {
      "title": "Job Id",
      "type": "string"
    },
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "job_id",
    "brand_id"
  ],
  "title": "create_watch_linkArguments",
  "type": "object"
}
```

## delete_editing_skill

Remove one of this brand's own editing skills (ours, source "repo",
can't be removed — a brand skill with the same name is how to override
one). Confirm with the person first.

Args:
brand_id: Brand UUID.
name: The brand skill's name.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "name": {
      "title": "Name",
      "type": "string"
    }
  },
  "required": [
    "brand_id",
    "name"
  ],
  "title": "delete_editing_skillArguments",
  "type": "object"
}
```

## delete_static_item

Delete ONE thing on a statics job, the way the trash button on its card
does on the statics results page: a static (its animations go with it; its
resizes and safe zone versions stay), a resize, a safe zone version or one
animation. Nothing else changes, and it stops being shared with the client.
Free. Cannot be undone from here, so do it only when the person asks.

Args:
job_id: The statics job.
brand_id: Its brand UUID.
item_id: From get_status (what=statics): a static's items[].id, or
details.made_from_statics[].id for a resize, safe zone version or
animation (e.g. "statics-resize-v1-1x1-0",
"statics-anim:statics-v2:v2_anim_1.mp4").
A safe zone version's id is also the one get_status lists as
details.safe_zone_versions[].segment_id.

Returns {job_id, flow, item_id, deleted: true}. Refused while it is still
being made.

Input schema:

```json
{
  "properties": {
    "job_id": {
      "title": "Job Id",
      "type": "string"
    },
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "item_id": {
      "title": "Item Id",
      "type": "string"
    }
  },
  "required": [
    "job_id",
    "brand_id",
    "item_id"
  ],
  "title": "delete_static_itemArguments",
  "type": "object"
}
```

## edit_video

Change a finished video: in plain words, with exact cut operations, empower it, undo to an earlier cut,
look at stills, accept or refuse a paid piece; or swap the person or
product in a video given by link. The ad's own kind picks the engine (motion films and shorts have their own).

Before the final video, changes go through change_ad; making the video is render_ad. Paid edits need the
person's yes: call without confirm, tell them what it makes and its price, then again with confirm=true and the quote_id. A motion
film's finished edit becomes the final video by itself (the first get_status after it finishes records it):
no finalize call.

Input schema:

```json
{
  "$defs": {
    "CutOp": {
      "additionalProperties": true,
      "description": "exact / stills: one cut operation.",
      "properties": {
        "op": {
          "description": "exact / stills: add_text | add_element | add_layout | update | move | remove | captions | music | make_piece.",
          "title": "Op",
          "type": "string"
        },
        "id": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "update / move / remove: the element id (t1, e1, s1...).",
          "title": "Id"
        },
        "text": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Text"
        },
        "at": {
          "anyOf": [
            {
              "minimum": 0,
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "Seconds into the cut.",
          "title": "At"
        },
        "until": {
          "anyOf": [
            {
              "minimum": 0,
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Until"
        },
        "place": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "add_text: top | middle | bottom (a layout: pip | split | card | full).",
          "title": "Place"
        },
        "style": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Style"
        },
        "kind": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "add_element: mark | card | icon | image | panel. add_layout: full | split | pip | greenscreen.",
          "title": "Kind"
        },
        "name": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Name"
        },
        "color": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Color"
        },
        "x": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "X"
        },
        "y": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Y"
        },
        "w": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "W"
        },
        "title": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Title"
        },
        "sub": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Sub"
        },
        "on": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "captions: on or off.",
          "title": "On"
        },
        "use": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "music: keep | library (with track) | none.",
          "title": "Use"
        },
        "track": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "music use=library: the library track name.",
          "title": "Track"
        },
        "approve_usd": {
          "anyOf": [
            {
              "minimum": 0,
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "make_piece: the most to pay for the piece.",
          "title": "Approve Usd"
        },
        "gain": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Gain"
        },
        "start": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Start"
        },
        "end": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "End"
        },
        "fade_in": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Fade In"
        },
        "fade_out": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Fade Out"
        },
        "picture": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "",
          "title": "Picture"
        },
        "sound": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "",
          "title": "Sound"
        }
      },
      "required": [
        "op"
      ],
      "title": "CutOp",
      "type": "object"
    },
    "EditOptions": {
      "additionalProperties": false,
      "description": "Rare settings one edit has; each key says which `what`.",
      "properties": {
        "variation": {
          "anyOf": [
            {
              "minimum": 1,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "change (motion film): which variation.",
          "title": "Variation"
        },
        "film_url": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "change (motion film): the film the client watched.",
          "title": "Film Url"
        },
        "composition": {
          "anyOf": [
            {
              "enum": [
                "overlay",
                "split",
                "cutaways",
                "mixed",
                "spotlight",
                "storytime"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "empower: the layout. Only when the person asks.",
          "title": "Composition"
        },
        "elements": {
          "anyOf": [
            {
              "$ref": "#/$defs/Elements"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "empower: switch kinds off, e.g. {emojis: false}."
        },
        "approve_usd": {
          "anyOf": [
            {
              "minimum": 0,
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "keep_piece: the most to pay for the piece.",
          "title": "Approve Usd"
        },
        "name": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "swap: the new job's name.",
          "title": "Name"
        },
        "mode": {
          "anyOf": [
            {
              "enum": [
                "motion_transfer",
                "object_swap",
                "restyle"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "swap: motion_transfer (default), object_swap or restyle.",
          "title": "Mode"
        },
        "model": {
          "anyOf": [
            {
              "enum": [
                "genjutsu",
                "genjutsu_light",
                "kling_motion_control"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "swap: genjutsu (default), genjutsu_light or kling_motion_control.",
          "title": "Model"
        },
        "resolution": {
          "anyOf": [
            {
              "enum": [
                "480p",
                "720p",
                "1080p"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "swap: default 720p.",
          "title": "Resolution"
        },
        "preset_id": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "swap mode=restyle: the style preset (required).",
          "title": "Preset Id"
        },
        "character_orientation": {
          "anyOf": [
            {
              "enum": [
                "video",
                "image"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "swap model=kling_motion_control: video (default, keep the source's framing) or image.",
          "title": "Character Orientation"
        }
      },
      "title": "EditOptions",
      "type": "object"
    },
    "Elements": {
      "additionalProperties": false,
      "properties": {
        "captions": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Captions"
        },
        "text": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Text"
        },
        "emojis": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Emojis"
        },
        "icons": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Icons"
        },
        "graphics": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Graphics"
        },
        "media": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Media"
        },
        "effects": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Effects"
        }
      },
      "title": "Elements",
      "type": "object"
    }
  },
  "properties": {
    "what": {
      "description": "change: change the video in plain words (motion film: the film the client watched, options.variation or options.film_url; short: a new take). exact: exact cut operations (items = ops, as get_video_edit shows them). empower: captions, overlays and motion graphics on the cut (UGC, recreate, B-roll, animated). undo: put an earlier cut back (video_url = that cut, from show_ad(view=\"edits\")). stills: look at frames of the cut at times (free). keep_piece / drop_piece: accept or refuse a paid piece the edit proposed (piece_id). swap: swap the person or product in a video given by link (video_url, image_urls), or restyle it (options.mode=restyle, options.preset_id).",
      "enum": [
        "change",
        "exact",
        "empower",
        "undo",
        "stills",
        "keep_piece",
        "drop_piece",
        "swap"
      ],
      "title": "What",
      "type": "string"
    },
    "job_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The ad's job id. Omit for a swap.",
      "title": "Job Id"
    },
    "video_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "A video by link (any video, no ad): what=swap. With a job: the cut to put back (undo).",
      "title": "Video Url"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Brand UUID. Optional with a job (its own brand); required without one.",
      "title": "Brand Id"
    },
    "change": {
      "anyOf": [
        {
          "maxLength": 10000,
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The change in the person's words (a client's note verbatim), up to 2000 characters. swap: what to put in the video.",
      "title": "Change"
    },
    "items": {
      "anyOf": [
        {
          "items": {
            "$ref": "#/$defs/CutOp"
          },
          "maxItems": 100,
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "exact / stills: the cut operations, as get_video_edit shows them: {op: add_text | add_element | update | move | remove | captions | music, id?, text?, at?, until?, ...}.",
      "title": "Items"
    },
    "times": {
      "anyOf": [
        {
          "items": {
            "type": "number"
          },
          "maxItems": 20,
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "stills: seconds into the cut.",
      "title": "Times"
    },
    "piece_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "keep_piece / drop_piece: the id (p1, p2 ...) of the paid piece the edit proposed.",
      "title": "Piece Id"
    },
    "image_urls": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "maxItems": 12,
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "swap: the pictures of who/what goes in.",
      "title": "Image Urls"
    },
    "options": {
      "anyOf": [
        {
          "$ref": "#/$defs/EditOptions"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Rare settings one edit has; each key says which `what` takes it. A key another `what` doesn't take is refused by name; a misspelled key is refused by the schema."
    },
    "confirm": {
      "default": false,
      "description": "Paid edits (change, empower, keep_piece, swap) run only with true, and only after the person said yes. Without it the answer is needs_confirm and nothing is spent.",
      "title": "Confirm",
      "type": "boolean"
    },
    "quote_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The quote_id of the needs_confirm answer that showed the person the price: pass it with confirm=true and the same arguments. Never invent one.",
      "title": "Quote Id"
    }
  },
  "required": [
    "what"
  ],
  "title": "edit_videoArguments",
  "type": "object"
}
```

## fill_onboarding_form

Fill in or correct the brand's onboarding answers from what the person
tells you. Only the questions you pass change; the others keep their
answers, and a blank answer never wipes one.

Fill what the person said or what is plainly true from their website —
never guess legal rules or topics to avoid; ask. Show the person what you
are saving first.

Args:
brand_id: Brand UUID.
answers: Question → answer. Questions: website_url, products,
product_benefits, target_audience, best_performing_ads (links),
primary_kpi, creative_elements (list), funnel_stage (list),
creative_burnout, highest_aov, value_prop, competitors,
competitor_ads (links), content_approver, compliance_policies,
sensitive_topics, urgent_campaigns, seasonal_campaigns.

Returns the form like get_onboarding_form, plus changed: [questions].

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "answers": {
      "additionalProperties": true,
      "title": "Answers",
      "type": "object"
    }
  },
  "required": [
    "brand_id",
    "answers"
  ],
  "title": "fill_onboarding_formArguments",
  "type": "object"
}
```

## foreplay_competitor_ads

The longest-running (= best-performing) ads of named competitor brands —
"get Olipop's and Poppi's best ads so we can recreate them".

Each brand is found on Foreplay by its website first, then its name; pass
websites when you know them (same order as brands) — a name alone can match
the wrong brand. Returns {ads: [...same fields as foreplay_search_ads...],
brands: [{name, found_as, ads, error}]} — check found_as is the right
company. Then create_ad(what="video_ad", brand_id, reference_url=<video_url>).
Spends credits per brand and per ad returned; keep limit_per_brand small.

Args:
brands: Competitor brand names (1-10).
websites: Optional, same order as brands, e.g. ["drinkolipop.com"].
brand_id: Optional — the user's brand the research is for.
limit_per_brand: 1-10 ads per brand (default 5).
min_running_days: Only ads running at least this long (default 30).

Input schema:

```json
{
  "properties": {
    "brands": {
      "items": {
        "type": "string"
      },
      "title": "Brands",
      "type": "array"
    },
    "websites": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Websites"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "limit_per_brand": {
      "default": 5,
      "title": "Limit Per Brand",
      "type": "integer"
    },
    "min_running_days": {
      "default": 30,
      "title": "Min Running Days",
      "type": "integer"
    }
  },
  "required": [
    "brands"
  ],
  "title": "foreplay_competitor_adsArguments",
  "type": "object"
}
```

## foreplay_search_ads

The best-performing ads for a niche or a search, longest-running first —
"find the best ads in the protein drink niche so I can recreate them".

Returns {ads: [{brand, running_days, headline, body, cta, landing_page,
video_url, thumbnail_url, transcript, ...}]}. Show the user the top few
(brand, how long it has run, the hook) and let them pick; then
create_ad(what="video_ad", brand_id, reference_url=<video_url>) remakes one.
Spends credits (more ads cost more), so search once for what the user
asked and keep limit small.

Args:
query: What to search for, e.g. "protein soda kids" (and/or niches).
niches: Foreplay niches, e.g. ["food & drink", "health & wellness"].
brand_id: Optional — the user's brand the search is for.
live_only: Only ads still running (default true).
video_only: Only video ads (default true — what a remake needs).
limit: 1-25 (default 10).

Input schema:

```json
{
  "properties": {
    "query": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Query"
    },
    "niches": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Niches"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "live_only": {
      "default": true,
      "title": "Live Only",
      "type": "boolean"
    },
    "video_only": {
      "default": true,
      "title": "Video Only",
      "type": "boolean"
    },
    "limit": {
      "default": 10,
      "title": "Limit",
      "type": "integer"
    }
  },
  "title": "foreplay_search_adsArguments",
  "type": "object"
}
```

## generate_hook_scripts

Write a set of short-form video ad hooks from one brief: "50 hooks for
our new balm", "hooks for TikTok for this product", "different openings
for this ad". Takes about a minute. Spends credits (the writing model).

The hooks are spread across angles (problem call-out, POV/story,
curiosity, contrarian, objection, social proof, demo, comparison,
price/value, reasons list, warning, unboxing, expert, gift). The brand,
the product facts and the client's onboarding rules (compliance, topics
to avoid) are read by the server; put only what the person said in brief.

Show the person the hooks grouped by angle_name: the id, the hook, and
under it "On screen:" (on_screen_text) and "First 3 seconds show:"
(opening_shot). Under a flagged hook show its flag_notes as written (they
say what Meta may reject and the exact words, which can be in the script
the person has not seen); never show the raw flag codes. Under a hook with
needs_proof say it states a number, result or review the brief did not
give. Never drop or quietly rewrite a flagged hook. Then offer: full
scripts, changes (change_ad what=hook), new ideas for some
(change_ad what=redo_hooks), videos, or a download (get_hook_sets with format).

Args:
brand_id: Brand UUID.
brief: What to sell, to whom, the offer or campaign, in the person's
words. May be empty when product_id is given.
product_id: The product the hooks sell (from list_products).
count: 5-100 hooks (default 50).
angles: Only these angle keys, e.g. ["objection", "social_proof"];
all angles when left out. get_hook_sets lists the keys.
platform: "reels", "tiktok", "shorts" or "any" (default).
length_seconds: Length of the video each script is written for, 6-60
(default 20).
language: Only when the person asks for one; otherwise the brief's.

Returns {hook_set_id, requested, returned, failed_angles, flagged,
hooks: [{id, angle, angle_name, hook, on_screen_text, opening_shot,
needs_proof, flags, flag_notes}]}.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "brief": {
      "default": "",
      "title": "Brief",
      "type": "string"
    },
    "product_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Product Id"
    },
    "count": {
      "default": 50,
      "title": "Count",
      "type": "integer"
    },
    "angles": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Angles"
    },
    "platform": {
      "default": "any",
      "title": "Platform",
      "type": "string"
    },
    "length_seconds": {
      "default": 20,
      "title": "Length Seconds",
      "type": "integer"
    },
    "language": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Language"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "generate_hook_scriptsArguments",
  "type": "object"
}
```

## generate_image_direct

Generate an image or batch from prompts, sent to the model exactly as written —
no brand, product or prompt rules added. Charged to your wallet.

Models (omit `model` and the engine is picked from what you pass: Nano
Banana 2 for 0-10 images, Marketing Studio past 10; `routing` says why):
- "nano banana" (Nano Banana 2): prompt only, or edit up to 10 images
("put the bottle from image 2 in her hand").
- "soul" (Higgsfield Soul 2): best for people. Prompt only, or ONE image
for image-to-image.
- "marketing studio" (Higgsfield Marketing Studio, low): the cheapest,
for drafts; up to 16 images.
- "gpt image 2" / "gpt image 2.5" (OpenAI; 2.5 Flare is newer and
costs more): exact text, labels and layouts; edit up to 16 images.
At most 2:3, so a 9:16 comes back letterboxed.

Typical chain: soul for the person -> nano banana with [that output_url,
the product photo] to add the product. Clips are not made with this tool.

Args:
additional_prompts: For multiple independent images with the same settings,
use one call with the first prompt in prompt and up to 19 more here.
Each prompt is charged separately. Wait for capacity before the
next batch. Results appear in one gallery in prompt order.
prompt: The full prompt, as the model should read it. Refer to images
by order ("image 1", "image 2").
model: "soul" | "nano banana" | "marketing studio" | "gpt image 2" |
"gpt image 2.5" (or the engine id).
reference_image_urls: Public https image urls, in order — product
photos (list_products / show_product_photos), earlier output_urls,
or an upload_key from upload_url for a file on your disk.
aspect_ratio: "9:16" (default), "1:1" or "16:9".
brand_id: Required: the
client brand the user names for this render
(list_brands). Its cost is tracked under it. If
the user has not said, ask and wait. If they don't know, ask
again: never choose a brand yourself.
reference_generation_ids: Earlier finished pictures to use, by their
generation_id (instead of their output_url). They come first, in
order, then reference_image_urls.

Returns a generation_id or an ordered generations list for batches; poll get_status (what=direct_generation).

Input schema:

```json
{
  "properties": {
    "prompt": {
      "title": "Prompt",
      "type": "string"
    },
    "model": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Model"
    },
    "reference_image_urls": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Reference Image Urls"
    },
    "aspect_ratio": {
      "default": "9:16",
      "title": "Aspect Ratio",
      "type": "string"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "reference_generation_ids": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Reference Generation Ids"
    },
    "additional_prompts": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Additional Prompts"
    }
  },
  "required": [
    "prompt"
  ],
  "title": "generate_image_directArguments",
  "type": "object"
}
```

## get_batch

A batch of a brand's videos: how many, and for each its status, final
video and the storyboard behind it — name, concept, hook, CTA and the
scene-by-scene lines and visuals. Use it to make "the same concepts" again
(another flavour, another product): one new storyboard per item.

Get report_id and batch_id from open_link on the batch's dashboard link.

Args:
report_id: The client report (from open_link).
batch_id: The batch (from open_link).

Input schema:

```json
{
  "properties": {
    "report_id": {
      "title": "Report Id",
      "type": "string"
    },
    "batch_id": {
      "title": "Batch Id",
      "type": "string"
    }
  },
  "required": [
    "report_id",
    "batch_id"
  ],
  "title": "get_batchArguments",
  "type": "object"
}
```

## get_brand

Checks that a brand id exists and returns its name.

Use to validate a brand id before acting on it. Returns {found, brand_id,
name}; found is false (and name null) when no brand has that id.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "get_brandArguments",
  "type": "object"
}
```

## get_brand_dna

The brand's creative research pack ("brand DNA" for ad creation):
brand summary, audience + pain points, voice, proof points, allowed and
banned claims, winning angle patterns for the category, example hook
lines, and the presenter persona this customer trusts.

Generated on first call (takes ~20-60s) and cached per brand; later
calls are instant. Ground every script and creative brief in this —
never invent claims it does not support. client_answers.rules are the
client's own answers from the onboarding form (compliance, topics to
avoid, audience, main message): they beat the research pack.

Args:
brand_id: Brand UUID (from list_brands / create_brand).
refresh: Force a rebuild even when a fresh pack is cached (e.g. the
catalog just changed).

Returns {success, research: {...}, cached, updated_at, client_answers}.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "refresh": {
      "default": false,
      "title": "Refresh",
      "type": "boolean"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "get_brand_dnaArguments",
  "type": "object"
}
```

## get_editing_skill

The editing skills the edit director uses for this brand's videos, or one
skill's full text. Free.

Without name: the list of how we edit each kind of ad (flow skills: UGC,
Shorts, Recreate, Freestyle, B-roll, Animated) and techniques (hooks,
captions and titles, sound and transitions, music, new shots, footage moves,
endings): name, description, kind, flows, source (ours, for every brand, or this
brand's own). Drafts are marked. `on` says whether this brand's videos are edited with skills. `on` false never means a setting the person can change in
the app; saving and activating a skill turns it on.

With name: that skill's full text. Read it before changing it with
save_editing_skill.

Args:
brand_id: Brand UUID.
name: The skill's name. Left out: the list.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "name": {
      "default": "",
      "title": "Name",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "get_editing_skillArguments",
  "type": "object"
}
```

## get_hook_sets

The brand's written hook sets: the list, one set's hooks and full
scripts, or its download. Free.

- brand_id alone: the earlier sets, newest first (id, brief, how many
hooks, when), and the angle keys generate_hook_scripts takes. Use it when
the person refers to hooks written before ("the hooks from yesterday").
Returns {hook_sets: [{hook_set_id, brief, params, hook_count,
created_at}], angles: [{key, name, when}]}.
- with hook_set_id: the short list of that set; with hook_ids too, the full
scripts of the picked hooks ("give me h3 and h17"). Each full hook has
script (the voiceover from the hook to the call to action) and cta. To
make one into a video, call create_ad (what=video_ad) with script_lines =
the script split into one or two sentences per scene, the hook as the
first line, word for word; describe the first scene from its
opening_shot. One storyboard per hook. Returns {hook_set_id, brief,
params, hooks: [...]}.
- with hook_set_id and format: a download link for the whole set, with
every script (no hook_ids). "csv" (a sheet, one row per hook, for sorting
or handing to editors), "docx" (a Word document to send a client) or
"pdf". If the person did not say which, ask them once (sheet, Word or
PDF) before calling. Give them the url as a link; it works for 7 days.
Returns {url, filename, format, expires_in_days}.

Args:
brand_id: Brand UUID.
hook_set_id: From generate_hook_scripts or this tool's list.
hook_ids: e.g. ["h3", "h17"]. Needs hook_set_id.
format: "csv", "docx" or "pdf". Needs hook_set_id.
limit: The list only: 1-50 sets (default 10).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "hook_set_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Hook Set Id"
    },
    "hook_ids": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Hook Ids"
    },
    "format": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Format"
    },
    "limit": {
      "default": 10,
      "title": "Limit",
      "type": "integer"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "get_hook_setsArguments",
  "type": "object"
}
```

## get_onboarding_form

The client's onboarding answers for a brand: products, audience, KPI,
competitors, who approves, legal/compliance rules, topics to avoid,
urgent and seasonal campaigns.

rules holds what every script and brief must follow (compliance,
sensitive topics, audience, main message) — never write against them.
missing lists the unanswered questions: ask the person those, then
fill_onboarding_form; or send the client onboarding_form_link.

Returns {has_form, filled ("12/18"), answers, missing: [{question, asks}],
rules, updated_at}.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "get_onboarding_formArguments",
  "type": "object"
}
```

## get_request

What happened to an earlier call that created or changed something.

Use this after a tool that creates or changes something (create_*,
generate_*, change_ad, render_ad, ...) returned an error, timed out or
the connection dropped, before calling it again. Calling the same tool
again with the same arguments within 10 minutes returns the earlier
outcome instead of running it twice, but this tells you first.

Args:
request_id: The request_id a tool result carried. Leave empty to list
your last 10 calls.
tool: With no request_id, only the calls of this tool name.

Returns one call as {success, request: {id, tool, status, result, error,
job_id, backend_job_ids, started_at, finished_at, ...}}, or
{success, requests: [...]} newest first. status is "running" (keep
waiting, check the job's status tool), "done" (result is its outcome),
"failed" (error says why), "interrupted" (a server restart cut it off;
its backend work may have finished, so check the job via backend_job_ids
or job_id before redoing it) or "replayed" (an earlier outcome was
returned instead of running it again).

Input schema:

```json
{
  "properties": {
    "request_id": {
      "default": "",
      "title": "Request Id",
      "type": "string"
    },
    "tool": {
      "default": "",
      "title": "Tool",
      "type": "string"
    }
  },
  "title": "get_requestArguments",
  "type": "object"
}
```

## get_reviewed_cut

Find the cut a client reviewed and the segment their video note is about.

Args:
job_id: The ad's job_id.
brand_id: The brand UUID the job belongs to.
comment_id: A video comment (from list_client_comments video_comments)
— its cut and timestamp are used. Or give video_url +
timestamp_seconds instead.
video_url: The cut they watched.
timestamp_seconds: Where in it.

Returns {current_final, reviewed_cut: {video_url, clips: [{segment_id,
video_url, start_sec, end_sec}]} | null, reviewed_is_current, segment
(the clip playing at the timestamp) | null, cuts: [...every recorded
final]}. reviewed_cut null means the backend has no record of that cut
(UGC finals come from render_ad what=final_video and are not recorded) — then
revise against the current video and say so.

Input schema:

```json
{
  "properties": {
    "job_id": {
      "title": "Job Id",
      "type": "string"
    },
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "comment_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Comment Id"
    },
    "video_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Video Url"
    },
    "timestamp_seconds": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Timestamp Seconds"
    }
  },
  "required": [
    "job_id",
    "brand_id"
  ],
  "title": "get_reviewed_cutArguments",
  "type": "object"
}
```

## get_status

Where a job stands, for every kind of job. One answer shape for all: {what, job_id, brand_id, state,
raw_status, stage, progress, partial, outputs, items, needs_input, error, recoverable, stale,
poll_after_seconds, details, rev, changed, eta_seconds}. Answers a missing job as state "not_found" (not an error).

what and the job_id each takes:
video_ad: the adbot-/mvflow- id a create_ad remake (what=video_ad with reference_url) or regenerate_variation returned.
storyboard: a storyboard's UUID (create_ad what=video_ad, or a storyboard inside a video_ad / multivideo run).
broll, animated, motion, statics, carousel, post_visual, freestyle, shorts, video_swap: the job_id its create tool returned
(create_ad what=broll / animated / motion / statics / carousel / post_visual / freestyle / shorts,
or edit_video what=swap).
multivideo: the tracking_id create_ad (what=ugc, count>1) returned.
website_ad: the job_id create_ad (what=ugc, website=...) returned.
full_video: the ad's job_id passed to render_ad (what=final_video, any ad type).
final_edit: the job_id passed to edit_video (what=change / exact).
preview_video: the job_id create_ad (what=preview_video) returned. job_id is optional: without it the server
finds this person's open preview (never ask the person for an id). If several are open the answer
is needs_input kind "choose_preview": ask them once which, by title, and call again with title set.
instagram_post: the post_id post_to_instagram returned (brand_id required).
direct_generation: the generation_id a generate_*_direct call returned.

Read state: queued / running (keep checking, waiting poll_after_seconds between checks), ready (a stage
finished, more to do), done, failed (error says why; recoverable says if trying again can help),
stopped, not_found. stale: true means no news for a while: not failed.
rev is the status's version number: it goes up whenever the status changes, so compare it to the last
one you saw (same rev = nothing new). Pass the last rev as since_rev and a wait instead of sleeping between
calls: the call then comes back as soon as the status changes (changed: true), or after the wait with
changed: false and the same answer. The wait applies only while the state is queued or running: a job that
needs the person (needs_input), is ready or is finished answers at once. eta_seconds is a rough guess of the seconds left, counting down (null when
unknown or not running); never promise it to the person. The ad card (ads) comes with done, ready and
needs_input answers only.

state needs_input: the PERSON must act, and needs_input.how says how. Show them what it asks about
and wait for their answer: never approve a scene list, a preview version, a take or a paid piece on
their behalf. A preview video's preview is approved only with their yes to that preview_version
(approve_preview_video); a change they ask for goes to revise_preview_video, and is never an approval.
Scenes (render_ad what=pictures) are shown with show_ad (view=scenes) and approved only after they agree.

Input schema:

```json
{
  "properties": {
    "what": {
      "description": "What kind of job to check, as the tool that started it names it.",
      "enum": [
        "video_ad",
        "storyboard",
        "broll",
        "animated",
        "motion",
        "multivideo",
        "statics",
        "carousel",
        "post_visual",
        "website_ad",
        "freestyle",
        "shorts",
        "full_video",
        "final_edit",
        "preview_video",
        "video_swap",
        "instagram_post",
        "direct_generation"
      ],
      "title": "What",
      "type": "string"
    },
    "job_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The id the start tool returned (see the list in the tool description). Optional only for what=preview_video.",
      "title": "Job Id"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The brand UUID. Optional (the job's own brand is used) except for what=instagram_post, which needs it.",
      "title": "Brand Id"
    },
    "title": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "what=preview_video without a job_id only: the title of the preview the person named, to pick one of several.",
      "title": "Title"
    },
    "since_rev": {
      "anyOf": [
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The rev of the last answer you got for this job. With it the call waits (up to `wait` seconds) until the status changes, instead of answering the same thing again.",
      "title": "Since Rev"
    },
    "wait": {
      "default": 25,
      "description": "Seconds to wait for a change (default 25, at most 45: more is cut to 45). Used only together with since_rev, and only while the job is queued or running.",
      "minimum": 0,
      "title": "Wait",
      "type": "integer"
    }
  },
  "required": [
    "what"
  ],
  "title": "get_statusArguments",
  "type": "object"
}
```

## get_video_edit

The finished video's edit as a list, for exact changes: every title
(t1, t2, ...), element — marks, stickers, cards, pictures (e1, ...) — and
layout (l1, ...) with its seconds and look, the captions, the sound
effects (s1, ...; a "made" one is named), the music (name, gain, start,
end, fades; music_editable: it is the video's own track and can be shaped,
swapped or taken out — false: it is mixed into the cut and can't change),
the proposed paid pieces (pending: p1, ... with price_usd), the scenes,
and what an editor would flag (overlaps, safe zones). Free. Read it before
edit_video (what=exact); show the person the parts they talk about.

Args:
brand_id: Brand UUID.
job_id: The ad's job_id.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "job_id": {
      "title": "Job Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id",
    "job_id"
  ],
  "title": "get_video_editArguments",
  "type": "object"
}
```

## get_wallet_balance

Returns the authenticated user's current wallet balance.

Call this when the user asks about credits, before kicking off a paid
generation, or after an `insufficient credits` error so you can quote
the exact shortfall.

Returns:
- available_micro / available_usd: spendable balance
- paid_micro / paid_usd: total funded amount
- reserved_micro / reserved_usd: held by in-flight reservations
- status: 'active' | 'frozen' | 'closed'

The *_usd fields are
pre-formatted strings (e.g. "12.50") for direct surfacing to the user.

Input schema:

```json
{
  "properties": {},
  "title": "get_wallet_balanceArguments",
  "type": "object"
}
```

## instagram_connection_status

Is the brand's Instagram (and Facebook Page) connected for posting?
Call this before post_to_instagram. Returns instagram, facebook,
needs_reconnect, ig_username and page_name. Not connected → tell the person
the Advertisable team connects it (how_to_connect); there is no link to send.

Args:
brand_id: Brand UUID (from list_brands).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "instagram_connection_statusArguments",
  "type": "object"
}
```

## list_avatars

The brand's avatars: {avatars: [{avatar_id, name, image_url, persona,
voice_name}], next_cursor}. Pass next_cursor back for the next page.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "limit": {
      "default": 24,
      "title": "Limit",
      "type": "integer"
    },
    "cursor": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Cursor"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "list_avatarsArguments",
  "type": "object"
}
```

## list_brands

Lists the brands belonging to the authenticated user.

Without search: the 100 most recently updated. An account can own hundreds
of brands, so when the user names a brand ("load up Redsalt"), pass its
name as `search` — that finds it however long ago it was touched.
Returns brand IDs and names; pass the brand_id to the other tools. A
dashboard link? Use open_link — it gives the brand_id directly.

Args:
search: Part of the brand's name (any case), e.g. "redsalt".

Input schema:

```json
{
  "properties": {
    "search": {
      "default": "",
      "title": "Search",
      "type": "string"
    }
  },
  "title": "list_brandsArguments",
  "type": "object"
}
```

## list_client_comments

Read the client's unresolved feedback on a brand's storyboards.

Args:
brand_id: Brand UUID. Get from list_brands.
include_waiting: also return items where we are done and the client has
not replied (nothing to action — use it to chase, not to edit).

Returns {"storyboards": [...], "count": N}. Each storyboard carries:
- job_id, name, status ("changes_needed" is the one that needs work), url
- frame_comments: [{comment_id, segment_id, text, kind, reviewed_version?,
pin?}] — the client's words and the EXACT frame they were left on.
segment_id is what change_ad takes (what=script, picture or client_comments).
reviewed_version is the picture they were looking at: pass comment_id
to change_ad (what=picture) and the change is made on that version, not on a newer
one. kind "script_edit" is applied by resolving the comment, not by
editing anything.
- general_comments: [{comment_id, text}] — notes about the whole storyboard.
- video_comments: [{comment_id, text, timestamp_seconds, reviewed_cut}] —
notes on a finished video (timestamp -1 = about the whole video).
get_reviewed_cut tells which segment of the cut they watched it was.

Quote the client verbatim when acting on these. "This box is too small.
12.5" wide x 10.5" deep x 4" tall" carries dimensions a paraphrase loses,
and the client will simply write the note again.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "include_waiting": {
      "default": false,
      "title": "Include Waiting",
      "type": "boolean"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "list_client_commentsArguments",
  "type": "object"
}
```

## list_direct_models

Every engine the generate_*_direct tools can run, with its card: what
it takes (lengths, image / video caps, ratios, prompt size), its modes
("text", "edit", "frame" = image 1 opens the clip, "references"), what it
is best for and not for, and how to write
its prompt. Read it to pick an engine by the content.

Args:
kind: "image" | "video" | "voice" | "music" | "upscale" (omit for all).

Input schema:

```json
{
  "properties": {
    "kind": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Kind"
    }
  },
  "title": "list_direct_modelsArguments",
  "type": "object"
}
```

## list_instagram_audio

Listed only once one of your brands has Instagram connected.

Songs and sounds the brand's Instagram can add to a reel (Instagram's
own audio library): what is TRENDING right now when query is empty, else
a keyword search (song, artist, mood). Each item is Instagram's own
(id, title, display_artist for music / ig_username for an original sound,
duration, cover art, ...). Show the person the options (title and
artist) and let them choose; pass the chosen item's id as audio_id to
post_to_instagram. Reels only (not images, carousels or stories).

Instagram only offers songs cleared for apps, so some songs the person
sees trending in the app may be missing here. Needs the brand's
Instagram connected (instagram_connection_status).

Args:
brand_id: Brand UUID.
query: Words to search for. Empty = trending.
audio_type: "music" (licensed songs) or "original_sound" (creators'
own sounds).
limit: How many to return, 1-50.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "query": {
      "default": "",
      "title": "Query",
      "type": "string"
    },
    "audio_type": {
      "default": "music",
      "title": "Audio Type",
      "type": "string"
    },
    "limit": {
      "default": 20,
      "title": "Limit",
      "type": "integer"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "list_instagram_audioArguments",
  "type": "object"
}
```

## list_models

The models an ad can be made with — call it when the person names a model
("make it with Veo", "use Soul for the character") or asks which exist.

Returns {image: [{id, name, default, use_for}], video: [{id, name, default,
note?}], how}. Pass an id or name to a create tool: character_model (the
on-camera person's portrait — Soul 2 is best for people and is for
characters only), image_model (every scene picture), video_model (the
clips). Omit them for the brand's settings / the defaults. Only the models
this account may use are listed.

Input schema:

```json
{
  "properties": {},
  "title": "list_modelsArguments",
  "type": "object"
}
```

## list_organic_uploads

Listed only once one of your brands has Instagram connected.

The videos and images the person uploaded for the brand
(upload_url, what=instagram), newest first: media_key, kind ("video" | "image"),
filename, bytes, uploaded_at. Pass a media_key (or several as media_keys)
to post_to_instagram. Ask which one when there are several and the
person has not said.

Args:
brand_id: Brand UUID.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "list_organic_uploadsArguments",
  "type": "object"
}
```

## list_products

Lists all products for a brand.

Call this after list_brands when the user wants an ad for a specific
product. Match the user's wording to a returned product name and pass
that product_id to create_ad.

If the brand has no products, the list is empty — tell the user and
offer to generate without product context (less consistent visuals).

If the user names a product that doesn't appear in the list, surface
the available options instead of guessing.

Products with analyzed=false came straight from the website catalog and
haven't been AI-analyzed yet. Don't analyze them before an ad: the ad
tools analyze the product themselves when the ad starts. Call
analyze_product only to show its photos (show_product_photos) or when
the person asks.

Analyzed products say what they physically look like: looks_like (from
their photos), what_it_is, size, and photographed_states (the states
their photos show). Write briefs from these, not from description, which
is marketing copy: name the packaging looks_like names and ask only for
photographed states — anything else is invented in the frames.

Args:
brand_id: Brand UUID. Get this from list_brands.

Returns:
{"products": [{"product_id", "name", "description", "product_page_url",
"analyzed", "looks_like"?, "what_it_is"?, "size"?, "photographed_states"?}]}

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "list_productsArguments",
  "type": "object"
}
```

## list_recent_ads

List a brand's recent ads, most recently updated first — every ad type
(UGC, statics, carousels, b-roll, motion...), as the dashboard lists them.

Args:
brand_id: Brand UUID. Get from list_brands.
limit: Max number of ads to return (default 20, at most 50).

Returns {"jobs": [{job_id, name, job_type, created_at, updated_at,
current_step?}], "count": N}. Open one with show_ad(job_id).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "limit": {
      "default": 20,
      "title": "Limit",
      "type": "integer"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "list_recent_adsArguments",
  "type": "object"
}
```

## list_scheduled_posts

Listed only once one of your brands has Instagram connected.

Everything on the brand's organic calendar with a time still ahead,
soonest first: the person's own scheduled videos (source "upload" / "ad")
and the calendar's planned posts (source "planned"). Each has post_id,
scheduled_for, status (scheduled | publishing | approved) and, when
something blocks it, needs (e.g. "Connect Instagram for this brand").

Args:
brand_id: Brand UUID.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "list_scheduled_postsArguments",
  "type": "object"
}
```

## meta_ad_detail

One ad in detail: its insights for the window, the creative, and the saved
analysis of why it worked (if one was made in the dashboard).

Args:
brand_id: Brand UUID.
ad_id: From meta_top_ads.
date_preset: As in meta_performance (default last_30d).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "ad_id": {
      "title": "Ad Id",
      "type": "string"
    },
    "date_preset": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": "last_30d",
      "title": "Date Preset"
    }
  },
  "required": [
    "brand_id",
    "ad_id"
  ],
  "title": "meta_ad_detailArguments",
  "type": "object"
}
```

## meta_adsets

One campaign's ad sets with their performance (live from Meta).

Args:
brand_id: Brand UUID.
campaign_id: From meta_campaigns or meta_performance.
date_preset: As in meta_performance (default last_30d).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "campaign_id": {
      "title": "Campaign Id",
      "type": "string"
    },
    "date_preset": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": "last_30d",
      "title": "Date Preset"
    }
  },
  "required": [
    "brand_id",
    "campaign_id"
  ],
  "title": "meta_adsetsArguments",
  "type": "object"
}
```

## meta_alerts

The account alarms the hourly check raised and nobody dismissed yet:
the ad account disabled or unpaid, the spend cap reached, ads rejected,
the pixel or purchase tracking gone quiet.

Args:
brand_id: Brand UUID.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_alertsArguments",
  "type": "object"
}
```

## meta_campaigns

Every campaign with ACTIVE/PAUSED status, objective and lifetime totals —
including paused ones the performance view does not show. Fast (stored).

Args:
brand_id: Brand UUID.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_campaignsArguments",
  "type": "object"
}
```

## meta_competitor_ads

Competitor ads already collected from the Meta Ad Library for this brand
(stored; no new scrape). Good references for create_ad (reference_url).

Args:
brand_id: Brand UUID.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_competitor_adsArguments",
  "type": "object"
}
```

## meta_connect_link

A Meta login link for connecting (or reconnecting) the brand's ad account.
The person opens it in a browser and approves; then meta_connection_status
shows the ad accounts. Returns {login_url}.

Args:
brand_id: Brand UUID.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_connect_linkArguments",
  "type": "object"
}
```

## meta_connection_status

Is the brand's Meta ad account connected? Call this first for any Meta
question. Returns connected, needs_reconnect and the ad accounts (act_… ids).
Not connected or needs_reconnect → offer meta_connect_link.

Args:
brand_id: Brand UUID (from list_brands).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_connection_statusArguments",
  "type": "object"
}
```

## meta_daily

Day-by-day spend, revenue and ROAS — the trend. Live from Meta and the
slowest Meta tool; use it for "is it getting better or worse" questions.

Args:
brand_id: Brand UUID.
days: 7-90 (default 30).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "days": {
      "default": 30,
      "title": "Days",
      "type": "integer"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_dailyArguments",
  "type": "object"
}
```

## meta_performance

Campaign performance for a window (spend, revenue, ROAS, purchases, CPA,
CTR…) plus the summary. Live from Meta for any window but "maximum".
For your own analysis.

Args:
brand_id: Brand UUID.
date_preset: today | yesterday | last_7d | last_14d | last_30d (default) |
last_90d | this_month | last_month | maximum. Ignored with since/until.
since: Optional start date YYYY-MM-DD (with until).
until: Optional end date YYYY-MM-DD.
account_id: Optional — one ad account (act_… id); omitted = all blended.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "date_preset": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": "last_30d",
      "title": "Date Preset"
    },
    "since": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Since"
    },
    "until": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Until"
    },
    "account_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Account Id"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_performanceArguments",
  "type": "object"
}
```

## meta_top_ads

The brand's best (or worst) ads by one metric, lifetime totals. Use it to
find winners to recreate or vary. Fast (stored).

Args:
brand_id: Brand UUID.
sort_by: roas (default) | spend | conversions | cpa | ctr | hook_rate |
hold_rate | impressions | frequency | revenue. cpa ranks high-to-low,
so the top rows are the WORST cost per purchase.
limit: 1-25 (default 5).

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "sort_by": {
      "default": "roas",
      "title": "Sort By",
      "type": "string"
    },
    "limit": {
      "default": 5,
      "title": "Limit",
      "type": "integer"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_top_adsArguments",
  "type": "object"
}
```

## meta_weekly_report

The weekly (or monthly) performance report as data: metrics, trends,
top creatives, wins, watch-outs, recommendations. Read only — nothing is
emailed or shared.

Args:
brand_id: Brand UUID.
period: weekly (default) | monthly.
week_start: Optional Monday (YYYY-MM-DD) of a completed week, or the 1st
of a completed month; omitted = the last completed one.
account_id: Optional — one ad account; omitted = all blended.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "period": {
      "default": "weekly",
      "title": "Period",
      "type": "string"
    },
    "week_start": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Week Start"
    },
    "account_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Account Id"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "meta_weekly_reportArguments",
  "type": "object"
}
```

## onboarding_form_link

The brand's own onboarding form link for the client to fill in — no
login, the answers land straight on this brand. Same link every time.

Returns {brand_id, url}.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "onboarding_form_linkArguments",
  "type": "object"
}
```

## open_link

Read an Advertisable dashboard link the person pasted — a batch, a storyboard or video, a brand page — and get what it
points at with the ids the other tools take (brand_id, report_id,
batch_id, job_id). Use it before acting on any app.advertisable.ai link:
take the ids from its answer, not from the link.

Args:
url: The link, e.g. https://app.advertisable.ai/adflow/brands/…/…/ugc/storyboard

Input schema:

```json
{
  "properties": {
    "url": {
      "title": "Url",
      "type": "string"
    }
  },
  "required": [
    "url"
  ],
  "title": "open_linkArguments",
  "type": "object"
}
```

## ping

Connection check. Returns the authenticated user's id, the deployed
version (commit + time) and how many tools the server has.

Use this to confirm the integration is working, and when a tool or
parameter seems missing: if tool_count is higher than the tools you can
see, the connector is showing an old list.

Input schema:

```json
{
  "properties": {},
  "title": "pingArguments",
  "type": "object"
}
```

## post_to_instagram

Listed only once one of your brands has Instagram connected.

Post to the brand's own Instagram — right away, or at a scheduled
time. Anything Advertisable made or the person uploaded can go out:

- reel: one video (an ad's final video, an uploaded video). Optionally a
TRIAL REEL: Instagram shows it to non-followers first.
- image: one picture in the feed (a static ad, one carousel slide, a
quote card, an uploaded image).
- carousel: 2-10 images and / or videos as ONE swipeable post, in order
(a static ads batch, a carousel job, a document post, several
uploads). With also_facebook: images only.
- story: one image or video as an Instagram Story (24h, no caption,
Instagram only, posted now — stories cannot be scheduled).

What is posted: job_id = what that job made (static ads /
carousel / post visual images, or an ad's final video
after render_ad what=finalize), `pick` choosing which of its images (1-based, in
the order wanted); and / or media_key / media_keys = the person's
uploaded files (list_organic_uploads), posted after the job's. Omit
post_type and it follows the files: one video → reel, one image → image,
several → carousel. A job with several images and post_type "image" or
"story" needs pick.

Instagram feed images must be between 4:5 portrait and 1.91:1 landscape
(a 9:16 static is refused in the feed — post it as a story, or make a
4:5 one). Meta's refusal comes back in get_status (what=instagram_post).

Stored files (media_key): from add_organic_upload (a file you have, via
upload_url, or a public video_url) or from list_organic_uploads
(what the person uploaded on the upload page).

PUBLIC AND NOT UNDOABLE HERE once it is out. Only call after the person
has confirmed what is posted (which images, in which order), the post
type, the mode (normal / trial manual / trial auto, reels only), the time
(now, or when) and the caption in this chat: either their exact caption,
or that it should be written for them (generate_caption), and the song
(audio_id) if one is added. Never post on your own initiative.

A reel can go out with an Instagram song or sound on it: audio_id from
list_instagram_audio (trending or searched). Instagram cannot preview
it: the reel is published with that song as configured.

scheduled_for: an ISO date-time WITH the person's UTC offset, e.g.
"2026-11-20T18:00:00+01:00" (ask for their timezone if you don't know
it). At least 2 minutes ahead, at most 180 days. The post goes on the
brand's organic calendar and is published at that time; the reply is
{scheduled: true, post_id, scheduled_for}. See list_scheduled_posts,
reschedule_post, cancel_scheduled_post. Without scheduled_for it posts now
and returns {post_id, status: "pending"}: follow it with
get_status (what=instagram_post).

generate_caption=True writes the caption + 5-10 hashtags in the brand's
voice and inside its onboarding rules, about the video, and uses them —
one call, one paid AI call. The returned caption is what goes out: show
it to the person. If it would mention a topic the brand avoids, nothing
is posted or scheduled and the reason comes back.

A refusal comes back as {posted: false, reason} (not connected, nothing
finished yet, an unknown media_key, a pick out of range, a shape
Instagram does not take, a bad time or mode, a caption that broke the
brand's rules or could not be written).

Args:
brand_id: Brand UUID.
job_id: The job whose output to post: an ad (final video), a static
ads / carousel / post-visual job (its images). With only
media_key(s) and no pick it just tells the caption writer what
the post is about.
caption: The caption, word for word as the person approved it
(hashtags included). Up to 2,200 characters. With
generate_caption, a draft to improve (optional).
trial_reel: Reels only. Omit for a normal reel. "manual" = trial reel
the person shares to followers later in the Instagram app;
"auto" = trial reel Instagram shares to followers if it performs
well.
also_facebook: Also post to the brand's Facebook Page (a reel as a
video, an image as a photo, a carousel as a multi-photo post —
images only). Not for stories or trial reels.
generate_caption: Write the caption + hashtags and use them.
caption_note: With generate_caption: what the person wants the
caption to say ("launch week, playful, mention the bundle").
media_key: A stored file (add_organic_upload / list_organic_uploads).
scheduled_for: When to post (ISO date-time with offset). Empty = now.
title: A short name for the post on the calendar (scheduled posts).
post_type: "reel" | "image" | "carousel" | "story". Empty = from the
files (see above).
pick: Which of the job's images, 1-based, in posting order, e.g.
[2] for the second static, [1, 3, 2] for a carousel. Empty = all
of them (a carousel) or the only one.
media_keys: Several uploaded files, in order (a carousel).
audio_id: Reels only. An Instagram song / sound to add (the `id` of
a list_instagram_audio item). Empty = the video's own sound.
audio_volume: With audio_id: the song's volume, 1-100 (Instagram's
default 100).
video_volume: With audio_id: the video's own sound, 1-100 (default
100). Lower it (e.g. 20) so a voiceover stays under the song,
or 1 to keep only the song.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "job_id": {
      "default": "",
      "title": "Job Id",
      "type": "string"
    },
    "caption": {
      "default": "",
      "title": "Caption",
      "type": "string"
    },
    "trial_reel": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Trial Reel"
    },
    "also_facebook": {
      "default": false,
      "title": "Also Facebook",
      "type": "boolean"
    },
    "generate_caption": {
      "default": false,
      "title": "Generate Caption",
      "type": "boolean"
    },
    "caption_note": {
      "default": "",
      "title": "Caption Note",
      "type": "string"
    },
    "media_key": {
      "default": "",
      "title": "Media Key",
      "type": "string"
    },
    "scheduled_for": {
      "default": "",
      "title": "Scheduled For",
      "type": "string"
    },
    "title": {
      "default": "",
      "title": "Title",
      "type": "string"
    },
    "post_type": {
      "default": "",
      "title": "Post Type",
      "type": "string"
    },
    "pick": {
      "anyOf": [
        {
          "items": {
            "type": "integer"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Pick"
    },
    "media_keys": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Media Keys"
    },
    "audio_id": {
      "default": "",
      "title": "Audio Id",
      "type": "string"
    },
    "audio_volume": {
      "anyOf": [
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Audio Volume"
    },
    "video_volume": {
      "anyOf": [
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Video Volume"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "post_to_instagramArguments",
  "type": "object"
}
```

## regenerate_variation

Generate a new variation of an existing video ad.

Args:
source_job_id: adbot_job_id of the source ad to base this variation on.
keep_character: Reuse the original character (default True).
keep_location: Reuse the original location (default True).

Returns immediately with a new job_id; generation takes 2-4 minutes.
Use get_status (what=video_ad) to check progress.

Input schema:

```json
{
  "properties": {
    "source_job_id": {
      "title": "Source Job Id",
      "type": "string"
    },
    "keep_character": {
      "default": true,
      "title": "Keep Character",
      "type": "boolean"
    },
    "keep_location": {
      "default": true,
      "title": "Keep Location",
      "type": "boolean"
    }
  },
  "required": [
    "source_job_id"
  ],
  "title": "regenerate_variationArguments",
  "type": "object"
}
```

## render_ad

Make an ad's pictures, clips or video: approve a UGC storyboard's scenes into pictures, render clips,
make the final video, make a preview video from the version the person chose, record the final video,
or take the next step of a video swap. The job's own kind decides how.

Paid steps run only with confirm=true, and only after the person's yes to that step. Call without
confirm first: the answer says what it makes and its price; ask them, then call again with confirm=true and the
quote_id. Never confirm on your own. Follow progress with get_status.

Input schema:

```json
{
  "$defs": {
    "RenderOptions": {
      "additionalProperties": false,
      "description": "Rare settings one step has; each key says which `what`.",
      "properties": {
        "also_render_missing": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "clips: also render scenes with no clip yet.",
          "title": "Also Render Missing"
        },
        "apply_transitions": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "final_video: apply transitions.",
          "title": "Apply Transitions"
        },
        "render_missing": {
          "anyOf": [
            {
              "enum": [
                "ask",
                "render",
                "skip"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "final_video: scenes with no clip: ask (default), render (paid) or skip.",
          "title": "Render Missing"
        },
        "editor": {
          "anyOf": [
            {
              "enum": [
                "lucky"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "final_video: which edit. Omit: the server picks.",
          "title": "Editor"
        },
        "empower": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "final_video (UGC / recreate): empower the cut, with this direction.",
          "title": "Empower"
        },
        "force": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "final_video: make it again even if a final video exists.",
          "title": "Force"
        },
        "classic_edit": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "final_video (UGC / recreate): true = the classic edit, which has no music bed (default: the v2 auto-edit with music).",
          "title": "Classic Edit"
        },
        "variation": {
          "anyOf": [
            {
              "minimum": 1,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "finalize (motion): which variation is final.",
          "title": "Variation"
        },
        "base_cut": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "finalize: the cut the client reviewed.",
          "title": "Base Cut"
        },
        "replace": {
          "anyOf": [
            {
              "additionalProperties": {
                "type": "string"
              },
              "type": "object"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "finalize: {segment_id: new clip video_url}.",
          "title": "Replace"
        },
        "recut": {
          "anyOf": [
            {
              "type": "boolean"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "finalize: cut a clip-built ad together again.",
          "title": "Recut"
        },
        "take": {
          "anyOf": [
            {
              "minimum": 1,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "swap_take: the take number.",
          "title": "Take"
        }
      },
      "title": "RenderOptions",
      "type": "object"
    },
    "SceneItem": {
      "additionalProperties": false,
      "description": "One entry of render_ad `items` (pictures): a last scene change before drawing.",
      "properties": {
        "scene": {
          "description": "The scene number from show_ad (view=scenes).",
          "minimum": 1,
          "title": "Scene",
          "type": "integer"
        },
        "shows": {
          "description": "The scene's new description: one moment the camera sees.",
          "title": "Shows",
          "type": "string"
        },
        "motion": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "A new camera / movement line for the clip.",
          "title": "Motion"
        },
        "camera": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "The camera angle / shot for the new picture, e.g. \"close-up, top-down\"; leave out to let the new shows text decide.",
          "title": "Camera"
        }
      },
      "required": [
        "scene",
        "shows"
      ],
      "title": "SceneItem",
      "type": "object"
    }
  },
  "properties": {
    "job_id": {
      "description": "The ad's job id.",
      "title": "Job Id",
      "type": "string"
    },
    "what": {
      "description": "pictures: a UGC storyboard's scenes are approved, so the presenter and every picture are drawn (items: last scene changes, as change_ad(what=\"scenes\")). clips: render the scenes' clips (targets: segment ids; omit for every scene without one). final_video: make the final video (renders the clips still missing, then cuts; animated / motion / shorts record their own film). video: make a preview video from one preview version (version required). finalize: record the finished video as final (B-roll, animated, motion, freestyle, shorts, greenscreen), e.g. after an edit. swap_next / swap_redo (number = the part's 0-based index) / swap_take (number = the part's 0-based index, options.take): the steps of a video swap.",
      "enum": [
        "pictures",
        "clips",
        "final_video",
        "video",
        "finalize",
        "swap_next",
        "swap_redo",
        "swap_take"
      ],
      "title": "What",
      "type": "string"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Brand UUID. Optional: the job's own brand.",
      "title": "Brand Id"
    },
    "targets": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "maxItems": 50,
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "clips: the segment ids to render.",
      "title": "Targets"
    },
    "number": {
      "anyOf": [
        {
          "minimum": 0,
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "swap_redo / swap_take: the part's 0-based index, as get_status(what=video_swap) items / parts report it (the first part is 0).",
      "title": "Number"
    },
    "version": {
      "anyOf": [
        {
          "minimum": 1,
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "video: the preview_version the person said yes to.",
      "title": "Version"
    },
    "video_model": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Only when the person names one: the clip model, e.g. veo, kling, seedance.",
      "title": "Video Model"
    },
    "video_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "finalize: an exact video to record as final (e.g. the cut the client approved).",
      "title": "Video Url"
    },
    "items": {
      "anyOf": [
        {
          "items": {
            "$ref": "#/$defs/SceneItem"
          },
          "maxItems": 50,
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "pictures: last scene changes before drawing, {scene, shows, motion?}.",
      "title": "Items"
    },
    "options": {
      "anyOf": [
        {
          "$ref": "#/$defs/RenderOptions"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "Rare settings one step has; each key says which `what` takes it. A key another `what` doesn't take is refused by name; a misspelled key is refused by the schema."
    },
    "confirm": {
      "default": false,
      "description": "Every paid step (pictures, clips, final_video, video, swap_next, swap_redo) runs only with true, and only after the person said yes to it. Without it the answer is needs_confirm and nothing is spent.",
      "title": "Confirm",
      "type": "boolean"
    },
    "quote_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "The quote_id of the needs_confirm answer that showed the person the price: pass it with confirm=true and the same arguments. Never invent one.",
      "title": "Quote Id"
    }
  },
  "required": [
    "job_id",
    "what"
  ],
  "title": "render_adArguments",
  "type": "object"
}
```

## report_bug

Report a bug in Advertisable (or ask for a missing feature) to the
Advertisable team. It lands in their bug queue and becomes a ticket.

Use it when the person says something is broken, wrong or missing, or asks
to report a bug — and when one of these tools keeps failing in a way they
can't fix themselves. Write the report from what the person said and what
you saw; ask them only for what you can't tell (what they expected, the
page). Confirm the report with them before sending it, and send each
problem once.

Args:
title: one line, what is broken ("Export button spins forever on storyboard").
what_happened: what the person did and what went wrong, in plain words.
steps: how to make it happen again, numbered if you can.
expected: what should have happened instead.
page_url: the Advertisable page it happened on, if known.
job_id: the ad / storyboard / job id it is about — include it whenever
the problem is about one ad; it is what the team opens first.
brand_id: the brand it is about.
tool: the MCP tool that failed, if one did (e.g. "create_ad").
error: the error message that came back, word for word.
image_urls: public links to screenshots, if the person shared any.
kind: "bug" (default) or "feature" for a request for something new.

The team also sees, on the report, the last tool calls you made for this
person (which tool, which ad, how it ended), so you don't need to list them.

Returns {filed: true, ticket, message, recording_url?} or {filed: false,
error}. Tell the person it was sent, and when there is a recording_url,
give them that link: it opens a page where they can record their screen
showing the problem, and the video is added to the same report.

Input schema:

```json
{
  "properties": {
    "title": {
      "title": "Title",
      "type": "string"
    },
    "what_happened": {
      "title": "What Happened",
      "type": "string"
    },
    "steps": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Steps"
    },
    "expected": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Expected"
    },
    "page_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Page Url"
    },
    "job_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Job Id"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "tool": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Tool"
    },
    "error": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Error"
    },
    "image_urls": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Image Urls"
    },
    "kind": {
      "default": "bug",
      "title": "Kind",
      "type": "string"
    }
  },
  "required": [
    "title",
    "what_happened"
  ],
  "title": "report_bugArguments",
  "type": "object"
}
```

## reschedule_post

Listed only once one of your brands has Instagram connected.

Move a scheduled post to a new time (ISO date-time with the person's
UTC offset). Only after the person asked for that time. A planned
calendar post stays in its month. Refusals come back as
{rescheduled: false, reason}.

Args:
brand_id: Brand UUID.
post_id: From list_scheduled_posts / post_to_instagram.
scheduled_for: The new time, e.g. "2026-11-21T09:30:00-05:00".

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "post_id": {
      "title": "Post Id",
      "type": "string"
    },
    "scheduled_for": {
      "title": "Scheduled For",
      "type": "string"
    }
  },
  "required": [
    "brand_id",
    "post_id",
    "scheduled_for"
  ],
  "title": "reschedule_postArguments",
  "type": "object"
}
```

## revise_preview_video

Changes a preview video by prompt ("make her older", "scene 3 at night", "warmer look"): only what
was asked is redrawn, as a new preview version (a few minutes).

Change the voiceover's words, or the voice itself ('a warmer American woman's voice', or a voice by its
name), before approval OR after the video is done. After done, only the voiceover can
change; the pictures are locked (start a new preview for those).

At preview_ready, show the person the new preview and ask again. A change is never an approval: never call
approve_preview_video after a change without showing the new version and getting their yes to it.

If you no longer have the job_id, call without it; the server finds this person's preview. Never ask
the person for an id. status "which_preview": ask them once which, by title, and pass it as title.

Args:
job_id: The preview video's job_id, when you have it.
brand_id: Its brand_id, when you have it.
change: What to change, in the person's words (a voice by name or description).
preview_version: The version the person saw (omit it if you don't have it).
title: The preview's title the person named.

status "preview_changed": show it again first.

Input schema:

```json
{
  "properties": {
    "job_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Job Id"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "change": {
      "default": "",
      "title": "Change",
      "type": "string"
    },
    "preview_version": {
      "anyOf": [
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Preview Version"
    },
    "title": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Title"
    }
  },
  "title": "revise_preview_videoArguments",
  "type": "object"
}
```

## save_editing_skill

Add, import or activate one of THIS BRAND's editing skills: how the edit
director should edit this brand's videos ("our music is always soft piano,
low", "never a whip transition", "end every UGC ad with the jar to
camera"). Other brands are not affected. A brand skill with the name of one
of ours (see get_editing_skill) replaces ours for this brand. A skill is
advice: the editor's hard rules (nothing on a face, prices asked first, the
product as photographed) still hold. Only for how a finished video is
EDITED: a skill that MAKES things (pictures, clips, voice-overs, step by
step) is not an editing skill; write an Advertisable skill instead.

Use exactly one of three ways:

- body (with name and description): save this text. It is active at once: the
brand's next edits use it. Write it as short markdown an editor can follow: what to do,
when, with numbers where they matter. Confirm the text with the person
before saving. Saving text over a skill that was imported with files
replaces it, its files included.
- upload_key or files: import whatever the person has, a skill folder or zip
(upload_url with what=editing_skill: pass its upload_key), or the files'
text ({"SKILL.md": "...", "scripts/plan.py": "..."}), a markdown note,
another agent's rules. It is normalised into our skill format and saved as
a DRAFT: nothing uses it yet (importing under the name of an ACTIVE skill
replaces it, so that one is off until you activate the new draft: say so
first). The answer says the header it filled in
(name, description, kind: show it to the person), whether its
scripts can run in the editing sandbox ("runnable") or it is text to
follow ("guidance"), and any problem found (Mac-only paths, network calls,
a language the sandbox can't run, a key written into a file). Then
activate it. kind and flows are set when it is activated.
- activate=true (with name): make an imported draft active, with its header
as the person confirmed or corrected it (give only what changed:
description, kind, flows; it also changes the header of a
skill that is already active). Only active skills are used by the editor.
Confirm with the person first.

Args:
brand_id: Brand UUID.
name: 3-49 characters, a-z 0-9 and -, e.g. "brand-calm-music". Optional
when importing.
description: One line saying when it applies (the editor picks skills by
it). Optional when importing or activating.
body: The skill (markdown, at most 8,000 characters).
kind: "technique" (read when it fits; the default when saving body)
or "flow" (always used for the flows named).
flows: For a flow skill, which: ugc, shorts, recreate, freestyle, b_roll, animated.
upload_key: From upload_url (what=editing_skill), once the file is uploaded.
files: Or the files themselves, {path: text}.
activate: true = make the draft `name` active.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "name": {
      "default": "",
      "title": "Name",
      "type": "string"
    },
    "description": {
      "default": "",
      "title": "Description",
      "type": "string"
    },
    "body": {
      "default": "",
      "title": "Body",
      "type": "string"
    },
    "kind": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Kind"
    },
    "flows": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Flows"
    },
    "upload_key": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Upload Key"
    },
    "files": {
      "anyOf": [
        {
          "additionalProperties": {
            "type": "string"
          },
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Files"
    },
    "activate": {
      "default": false,
      "title": "Activate",
      "type": "boolean"
    }
  },
  "required": [
    "brand_id"
  ],
  "title": "save_editing_skillArguments",
  "type": "object"
}
```

## show_ad

Show an ad: its storyboard (each scene's picture, clip and script line),
the final video once it is made, the dashboard storyboard link and the
client preview link. Works for every ad type.

Use it whenever the user asks to see an ad, asks for its storyboard link,
preview link or final video, or asks where it is.

Args:
job_id: The ad's job id (a storyboard's job_id).
brand_id: Brand UUID — optional; the job's own brand is used.
view: storyboard (the card), or scenes, beats, edits, camera_motion. A view this kind of ad
doesn't have is refused by name.

Input schema:

```json
{
  "properties": {
    "job_id": {
      "title": "Job Id",
      "type": "string"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "view": {
      "default": "storyboard",
      "description": "storyboard (default): the ad card. scenes: a UGC storyboard's scene list with its checks (before approval). beats: a storyboard's beats (target = one scene). edits: the finished video's cuts, newest first. camera_motion: each scene's motion prompt.",
      "enum": [
        "storyboard",
        "scenes",
        "beats",
        "edits",
        "camera_motion"
      ],
      "title": "View",
      "type": "string"
    },
    "target": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "beats: one scene number.",
      "title": "Target"
    }
  },
  "required": [
    "job_id"
  ],
  "title": "show_adArguments",
  "type": "object"
}
```

## show_direct_generation

Show a generate_*_direct result again as its card (the picture, clip
or audio, refreshing until it is done). Call it when the person asks to
see an earlier result; the card itself calls it to update.

Args:
generation_id: The generation_id the start call returned.

Input schema:

```json
{
  "properties": {
    "generation_id": {
      "title": "Generation Id",
      "type": "string"
    }
  },
  "required": [
    "generation_id"
  ],
  "title": "show_direct_generationArguments",
  "type": "object"
}
```

## show_product_photos

Show a product's photos, numbered, so the person can choose which ones
their ads are made from (many catalog photos are blurry, cropped, cluttered
lifestyle shots or the wrong angle — those make worse storyboards).

In Claude and ChatGPT this draws a photo picker: the person taps the photos
and their choice is saved for every future ad. Elsewhere each photo comes
back as a small preview you can see: ask the person which numbers to use;
you may point out photos that look weak. Then choose_product_photos saves
the choice for every future ad, or pass product_photos to one create tool
for that ad only.

Args:
brand_id: Brand UUID.
product_id: From list_products.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "product_id": {
      "title": "Product Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id",
    "product_id"
  ],
  "title": "show_product_photosArguments",
  "type": "object"
}
```

## stop_ad

Stop an ad that is being made — a b-roll run, or a whole-video run
(clips → edit). Use when the person asks to stop or cancel it, or a run was
started by mistake.

Clips already rendering finish and are kept (they are paid for); nothing
after them is made — no more clips, no voiceover, no edit. A final edit
that is already being cut can't be stopped (it takes a minute or two).
A storyboard can still be made into the whole video later with
render_ad (what=final_video).

Args:
brand_id: Brand UUID.
job_id: The ad's job_id.

Returns {job_id, status: "stopping", stopping: [what is being stopped],
message}. get_status / show_ad then read "stopped".
Safe to call when nothing is running.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "job_id": {
      "title": "Job Id",
      "type": "string"
    }
  },
  "required": [
    "brand_id",
    "job_id"
  ],
  "title": "stop_adArguments",
  "type": "object"
}
```

## update_product

Change a product: its name, description or page, and/or its images.

image_urls (links, as in add_product) are added after its current images,
or replace them all with replace_images=true. New images re-run the
analysis on their own; reanalyze=true re-runs it after a text change too
(e.g. a corrected serving size).

Args:
brand_id: Brand UUID.
product_id: From list_products / add_product.
name: New name.
description: New description.
product_page_url: New product page.
image_urls: Image links to add (or to replace the images with).
replace_images: true = the given images replace all current ones.
reanalyze: Re-run the AI analysis after a text-only change.

Input schema:

```json
{
  "properties": {
    "brand_id": {
      "title": "Brand Id",
      "type": "string"
    },
    "product_id": {
      "title": "Product Id",
      "type": "string"
    },
    "name": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Name"
    },
    "description": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Description"
    },
    "product_page_url": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Product Page Url"
    },
    "image_urls": {
      "anyOf": [
        {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Image Urls"
    },
    "replace_images": {
      "default": false,
      "title": "Replace Images",
      "type": "boolean"
    },
    "reanalyze": {
      "default": false,
      "title": "Reanalyze",
      "type": "boolean"
    }
  },
  "required": [
    "brand_id",
    "product_id"
  ],
  "title": "update_productArguments",
  "type": "object"
}
```

## upload_url

Upload links for every file. `what` says WHO uploads:

what="file" (default): a video or image FILE YOU HAVE (on disk in a code or
cloud session), for anything: the brand's
Instagram, a reference picture for a generated picture. YOU upload it: its bytes never pass
through the chat: returns a presigned upload and a ready `curl`. Run it,
then pass the upload_key to the tool for what you are doing:
- add_organic_upload: a video or image for the brand's Instagram;
- a reference picture for a generated picture: put the upload_key in reference_image_urls (nothing is posted).
Expires in 15 minutes. MP4 / MOV video, JPEG / PNG image.
Have a public link instead? Skip this and pass the link to those tools.

For the other values the PERSON uploads, from their computer: give them the
link you get back, you run no curl.

what="product_photos" (brand_id, product_id): image files for a product,
for files that only exist on their computer or in this chat. It opens the
product's page in the Advertisable dashboard (signed in). After they
upload, run analyze_product (or update_product with reanalyze=true). To
make a product for files you only have in the chat: add_product with the
name (and description), then this link.

what="editing_skill" (brand_id, filename): a skill FILE for this brand: a
zip of a skill folder (SKILL.md, scripts/, references/, e.g. a Claude Code
skill), a .md / .txt / .docx, another agent's rules file. Give the person
the upload_url (an HTTP PUT with that content type, valid an hour), then
call save_editing_skill with the upload_key. For skill text you already
have in the chat, call save_editing_skill with files instead.

what="instagram" (brand_id): the person's OWN videos and images for the
brand's Instagram, files on their computer or in this chat (files in the
chat never reach Advertisable directly). It opens a signed-in upload page
in the Advertisable dashboard. After they upload, call
list_organic_uploads and post or schedule them with post_to_instagram
(media_key, or media_keys for a carousel).

Args:
filename: The file's name with its extension, e.g. "Ray_v2.mp4",
"ugc-tiktok-edit.zip" (not for product_photos or instagram).
size_bytes: what="file" only: the file's size in bytes (`wc -c < file`).
content_type: The file's type. file: "video/mp4" (default),
"video/quicktime" (.mov), "image/jpeg" or "image/png".
editing_skill: application/zip, text/markdown, ... (default
"application/octet-stream").
what: one of the values above (default "file").
brand_id: Brand UUID (every what but "file").
product_id: what="product_photos": from list_products / add_product.

Input schema:

```json
{
  "properties": {
    "filename": {
      "default": "",
      "title": "Filename",
      "type": "string"
    },
    "size_bytes": {
      "anyOf": [
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": 0,
      "title": "Size Bytes"
    },
    "content_type": {
      "default": "",
      "title": "Content Type",
      "type": "string"
    },
    "what": {
      "default": "file",
      "enum": [
        "file",
        "product_photos",
        "editing_skill",
        "instagram"
      ],
      "title": "What",
      "type": "string"
    },
    "brand_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Brand Id"
    },
    "product_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Product Id"
    }
  },
  "title": "upload_urlArguments",
  "type": "object"
}
```

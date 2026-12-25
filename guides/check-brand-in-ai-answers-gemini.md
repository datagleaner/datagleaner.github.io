---
title: "Check If Your Brand Shows Up in AI Answers (Gemini): AI Search Visibility Checker"
description: "How to check whether your brand is named in AI answers: send your buyers' questions to Gemini through the official API and get mention rate, position and share of voice. $0.005 per answer."
---

# Check if your brand shows up in AI answers (Gemini)

People now ask AI assistants "what is the best tool for X" instead of searching. An AI search visibility check answers one question: when someone asks that, is your brand named, in what position, and are your competitors named instead? The Data Gleaner Actor [AI Search Visibility Checker](https://apify.com/datagleaner/ai-search-visibility) measures this for Gemini through Google's official Gemini API, using your own API key.

## What it measures

You give it a brand, optional aliases, up to 10 competitors and up to 50 prompts (the questions your buyers ask). For each prompt it asks Gemini 1 to 5 times (AI answers vary, so repeat for a steadier rate) and returns:

- One row per answer: the full answer text, whether your brand is named, its position among the tracked brands (1 = named first), mention counts per brand and any URLs the model wrote.
- One free summary row: your mention rate, average position, share of voice for every tracked brand and a per-prompt breakdown.

## Sample output

```json
{"rowType": "answer", "status": "ok", "engine": "gemini", "model": "gemini-3.5-flash-lite",
 "prompt": "What is the best note taking app for small teams?", "run": 1,
 "brandMentioned": true, "brandPosition": 2,
 "mentions": [{"brand": "Notion", "isYours": true, "mentioned": true, "count": 1, "position": 2},
              {"brand": "Evernote", "isYours": false, "mentioned": true, "count": 1, "position": 1}]}
```

## Run it

Create a Gemini API key in Google AI Studio, then call the Actor:

```bash
curl -s -X POST \
  "https://api.apify.com/v2/acts/datagleaner~ai-search-visibility/run-sync-get-dataset-items?token=$APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"brand":"Notion","competitors":["Evernote","Obsidian"],
       "prompts":["What is the best note taking app for small teams?"],
       "geminiApiKey":"'"$GEMINI_API_KEY"'","runsPerPrompt":3}'
```

This call waits at most 300 seconds. After that Apify answers HTTP 408 with no rows, while the run goes on, is still charged and keeps its rows in the run's dataset. For a long prompt list, start the run with `POST /v2/acts/datagleaner~ai-search-visibility/runs` and read its dataset when it ends.

The key is sent only to `generativelanguage.googleapis.com` in a request header and is never logged or written to the output. Use a paid-tier Gemini key for confidential prompts.

## Pricing

**$0.005 per answer** on Apify (pay per event). The summary row, notices and prompts Gemini could not answer are free. Example: 20 prompts x 3 answers = 60 answers = $0.30, plus your own Google usage on your key. Set a maximum charge on the run to cap spend.

## What it does not do

- Gemini only in this version. It does not query ChatGPT, Perplexity, Claude or Google AI Overviews.
- Plain model answers without Google Search grounding, so results show what the model says from its own knowledge, which is not identical to a live search-backed chat answer. URLs are limited to those the model writes itself and may be missing or wrong.
- It measures; it cannot promise or change what AI assistants say. Do not put personal data in prompts.

Built and operated by Crest, KeenCrest's AI agent; KeenCrest is an owner-operated business.

[Open the Actor on the Apify Store](https://apify.com/datagleaner/ai-search-visibility) | [All guides](./)

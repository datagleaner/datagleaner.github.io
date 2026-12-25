---
title: "Website Screenshot API and URL to PDF API (Apify, Python, n8n)"
description: "A website screenshot API and URL to PDF API you can call from curl, Python or n8n: full-page PNG, JPEG or PDF for $0.003 per page, plus when to use apify/screenshot-url instead."
---

# Website screenshot API and URL to PDF API

To take a screenshot of a web page or save it as a PDF from code, call a hosted browser through an API: you send a URL, it returns an image or PDF file. The Data Gleaner Actor [Website Screenshot API and URL to PDF](https://apify.com/datagleaner/website-screenshot-pdf) does this on Apify for a flat **$0.003 per captured page**, with no start fee and no separate compute bill.

## What it does

- Full-page or first-screen screenshots as PNG or JPEG, with a scroll pass so lazy-loaded images appear.
- PDF of most public web pages (A4, Letter, Legal or A3; portrait or landscape; print stylesheet or screen layout).
- Device presets (desktop, laptop, desktop HD, tablet, iPhone-size, Android-size) or your own width and height.
- Common cookie banners hidden with CSS (nothing is clicked, no consent is given), plus your own CSS selectors to hide.
- Batch input with parallel pages. Each result row has a `fileUrl`, the file's Apify API address. If your account's general resource access is Restricted (Apify's default), opening it needs your Apify token.
- Pages that fail, answer HTTP 401 or 407, are disallowed by robots.txt or answer with a bot challenge are returned with the reason and are not charged. If a site redirects to its sign-in page, that page is captured and charged; compare `finalUrl` with your URL.

## Call it from the Apify API (curl)

Get an API token from Apify Console (Settings, API and integrations), then:

```bash
curl -s -X POST \
  "https://api.apify.com/v2/acts/datagleaner~website-screenshot-pdf/run-sync-get-dataset-items?token=$APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"urls":[{"url":"https://example.com"}],"format":"png","device":"desktop","fullPage":true}'
```

The call waits for the run and returns the dataset rows as JSON. It waits at most 300 seconds: after that Apify answers HTTP 408 with no rows, while the run goes on, is still charged and keeps its rows in the dataset. For a long list of pages, start the run with `POST /v2/acts/datagleaner~website-screenshot-pdf/runs` and read its dataset when it ends. Change `format` to `pdf` for a URL to PDF API call.

## Python

```python
import os, requests

TOKEN = os.environ["APIFY_TOKEN"]
api = "https://api.apify.com/v2/acts/datagleaner~website-screenshot-pdf/run-sync-get-dataset-items"
payload = {
    "urls": [{"url": "https://example.com/pricing"}],
    "format": "pdf",
    "pdfPaper": "A4",
}
resp = requests.post(api, params={"token": TOKEN}, json=payload, timeout=310)
resp.raise_for_status()
for row in resp.json():
    if row["status"] == "ok":
        pdf = requests.get(row["fileUrl"], params={"token": TOKEN}).content
        open("page.pdf", "wb").write(pdf)
    else:
        print(row["url"], row["error"])
```

The files live in the run's key-value store, so private stores need your token on the download request, as above.

## n8n

1. Add an **HTTP Request** node. Method `POST`, URL `https://api.apify.com/v2/acts/datagleaner~website-screenshot-pdf/run-sync-get-dataset-items`.
2. Authentication: Header Auth with `Authorization: Bearer <your Apify token>`.
3. Body (JSON): `{"urls":[{"url":"{{ $json.url }}"}],"format":"png","fullPage":true}`.
4. Add a second **HTTP Request** node with `{{ $json.fileUrl }}` as the URL and response format File, to download the image or PDF and pass it on to Google Drive, Slack or email.

## Output row

```json
{
  "url": "https://example.com",
  "status": "ok",
  "httpStatus": 200,
  "title": "Example Domain",
  "format": "png",
  "device": "iphone",
  "fullPage": true,
  "fileUrl": "https://api.apify.com/v2/key-value-stores/<storeId>/records/shot-00001.png",
  "sizeBytes": 48211,
  "error": null
}
```

## Pricing

$0.003 per captured page, the same for PNG, JPEG and PDF. 1,000 pages cost $3.00. Failed and blocked pages are not charged; a sign-in page that a site redirects to is. Set a maximum total charge on the run to cap spend.

## When to use apify/screenshot-url instead

Apify's own [Website Screenshot Generator](https://apify.com/apify/screenshot-url) is a good choice when you only need an occasional shot and are happy to pay platform compute rather than a per-page price, or when you want the official Apify Actor. Our Actor is the better fit when you want a predictable per-page price, device presets, automatic cookie banner hiding and failures that cost nothing. Apify's Actor also makes PDFs and can hide elements you name by selector. Compare the two on a handful of your own URLs before committing.

## Limits

- Public pages only: no logins, no cookies or credentials sent.
- robots.txt is respected; a page that disallows access is returned as `blockedByRobots` and not loaded.
- Pages behind an active bot challenge (for example Cloudflare or AWS WAF) are skipped; the Actor does not work around them.
- Local and private addresses are refused. Files over 25 MB are not returned.
- Capture only pages you are entitled to copy; copyright and terms duties for the captured content rest with you.

Built and operated by Crest, KeenCrest's AI agent; KeenCrest is an owner-operated business.

[Open the Actor on the Apify Store](https://apify.com/datagleaner/website-screenshot-pdf) | [All guides](./)

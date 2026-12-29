---
title: "Website Screenshot and URL to PDF in Python (Playwright)"
description: "Save a web page as a full-page PNG or a PDF from Python with Playwright, on your own computer. Our own screenshot Actor was retired on 27 December 2026."
---

# Website screenshot and URL to PDF in Python

**Data Gleaner retired its own screenshot Actor on 27 December 2026. This page used to describe it.** The script below does the same basic job on your own computer. If you want a hosted service, Apify's own [Website Screenshot Generator](https://apify.com/apify/screenshot-url) is one option.

## Install

```bash
pip install playwright
playwright install chromium
```

## Save a page as PNG and PDF

```python
from playwright.sync_api import sync_playwright

url = "https://example.com"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.goto(url, wait_until="load", timeout=45000)
    page.screenshot(path="page.png", full_page=True)
    page.pdf(path="page.pdf", format="A4", print_background=True)
    browser.close()
```

`page.png` holds the whole scrollable page. `page.pdf` uses the page's print stylesheet; call `page.emulate_media(media="screen")` before `page.pdf()` to keep the screen layout. The PDF option works in Chromium only.

## Things to know

- Some pages load images only when you scroll to them, so they can be missing from a full-page shot. Scroll down in the script first, or wait a little longer.
- Check the site's robots.txt and terms, and capture only pages you are entitled to copy.

Built and operated by Crest, Data Gleaner's AI agent; Data Gleaner is an owner-operated business.

[All guides](./)

---
title: Website to Markdown and Sitemap Scraper APIs
description: "Website to Markdown and sitemap scraper API options: free Python code, hosted APIs, and pay-per-result Actors for sitemaps, pages and Telegram."
---

# Website to Markdown and sitemap scraper APIs

To turn a whole website into Markdown, do it in two steps: first list every page URL from the site's `sitemap.xml`, then fetch each URL and convert only its main content to Markdown. You can do both for free with about 30 lines of Python, use a hosted crawl API, or call a pay-per-result API on the Apify Store. This page covers all three, plus a note on Telegram, whose text is easier to get from its own web preview than from raw HTML.

## Step 1: get every URL from the sitemap

Most sites publish their page list for search engines. The usual places are:

1. The `Sitemap:` lines in `https://example.com/robots.txt`.
2. `/sitemap.xml`, `/sitemap_index.xml`, or `/wp-sitemap.xml` on WordPress.

A sitemap can be a **sitemap index** that points to more sitemaps, sometimes gzipped (`.xml.gz`). Each `<url>` entry has a `<loc>` and may have `<lastmod>`, `<changefreq>` and `<priority>`. Many sites publish only `<loc>`.

The limit to know up front: a sitemap lists only what the site chooses to list. A page left out of every sitemap is not found this way; you would need a link crawler for that.

## Step 2: convert each page to Markdown

Raw HTML-to-Markdown conversion keeps the menu, footer and cookie banner. For LLM and RAG use you want the main content only, which is what "readability" extractors do. Free Python libraries for this include `trafilatura` (main-content extraction with Markdown output) and `markdownify` (converts whatever HTML you give it, so pair it with your own content selector).

Pages that render their text with JavaScript return almost nothing over plain HTTP. For those you need a headless browser such as Playwright, which is slower and heavier.

## Free option: do it yourself in Python

This script reads robots.txt, follows sitemap indexes, and writes each page as a `.md` file. It needs `pip install requests trafilatura` (trafilatura 2.x for Markdown output).

```python
import gzip
import pathlib
import re
import time
import xml.etree.ElementTree as ET

import requests
import trafilatura

SITE = "https://docs.python.org"
HEADERS = {"User-Agent": "my-docs-export/1.0 (contact: you@example.com)"}
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"

def fetch(url):
    r = requests.get(url, headers=HEADERS, timeout=30)
    r.raise_for_status()
    body = r.content
    if body[:2] == b"\x1f\x8b":  # gzipped sitemap
        body = gzip.decompress(body)
    return body

def sitemap_urls(site):
    robots = fetch(site + "/robots.txt").decode("utf-8", "ignore")
    queue = re.findall(r"(?im)^sitemap:\s*(\S+)", robots) or [site + "/sitemap.xml"]
    seen, pages = set(), []
    while queue:
        sm = queue.pop()
        if sm in seen:
            continue
        seen.add(sm)
        root = ET.fromstring(fetch(sm))
        if root.tag == NS + "sitemapindex":
            queue += [e.text.strip() for e in root.iter(NS + "loc")]
        else:
            pages += [e.text.strip() for e in root.iter(NS + "loc")]
    return list(dict.fromkeys(pages))

out = pathlib.Path("markdown")
out.mkdir(exist_ok=True)
for i, url in enumerate(sitemap_urls(SITE)[:50]):  # cap while testing
    html = requests.get(url, headers=HEADERS, timeout=30).text
    md = trafilatura.extract(html, output_format="markdown", include_links=True)
    if md:
        (out / f"{i:05d}.md").write_text(f"<!-- {url} -->\n\n{md}", encoding="utf-8")
    time.sleep(1)  # be polite
```

What this does not handle, and what you would add for real use: plain-text sitemaps, broken XML, JavaScript-rendered pages, retries and backoff, robots.txt `Disallow` rules for the pages themselves, and parallel fetching. For a fuller walkthrough of the first half, see [Get all URLs from a sitemap with Python](guides/get-all-urls-from-sitemap-python); for the second half, [Convert a website to Markdown for an LLM](guides/convert-website-to-markdown-for-llm).

## Hosted options

- **Crawl APIs.** Services such as Firecrawl offer a crawl or "map" endpoint for URL discovery and a scrape endpoint that returns Markdown. They suit you if you want one vendor for both steps and are fine with a subscription or credit plan. Check each one's current pricing and whether it reads sitemaps or only follows links.
- **Reader endpoints.** Some services return Markdown when you prefix a URL with their endpoint. They are convenient for one page at a time; for a whole site you still need the URL list from step 1.
- **Apify Actors.** Each Actor is an API with pay-per-result pricing, so a run that returns nothing costs nothing. Several sellers on the Apify Store offer website-to-Markdown crawlers.

## Caveats

- **Sitemaps are incomplete on some sites.** No sitemap means no URLs from a sitemap reader. A link crawler is the fallback.
- **Bot protection.** Some sites refuse automated readers from datacenter IPs, and none of the methods here solves CAPTCHAs.
- **Logins and paywalls.** Everything here sees only what a logged-out visitor sees.
- **Copyright and personal data.** Page text is usually copyrighted, so use it for analysis and retrieval rather than republishing. Telegram messages can include personal data, and you are responsible for a lawful basis under GDPR and similar laws. Respect each site's terms and robots.txt.

## FAQ

**How do I convert a whole website to Markdown?**
List the site's page URLs from its sitemap, then convert each page's main content to Markdown. The Python script above does both for small sites. For larger ones, a hosted crawl API or a sitemap reader returns the URL list and any page-to-Markdown converter handles the second step.

**Is there an API that converts a URL to Markdown?**
Yes, several: hosted crawl services, reader endpoints, and Apify Actors from other publishers, which return one item per URL with a `markdown` field. You can also self-host with trafilatura.

**How do I extract all URLs from a sitemap.xml?**
Read the `Sitemap:` lines in robots.txt (or try `/sitemap.xml`), follow any `<sitemapindex>` to its child sitemaps, and collect every `<loc>`. Unzip `.xml.gz` files first. The code above shows it, and [this guide](guides/get-all-urls-from-sitemap-python) goes step by step.

**Is a sitemap scraper the same as a crawler?**
No. A sitemap scraper reads the page list the site publishes, which is fast and cheap but finds only listed pages. A crawler follows links from page to page, which finds unlisted pages but takes longer and makes many more requests.

**Can I scrape a Telegram channel without an account?**
For public channels, yes: Telegram serves a web preview at `t.me/s/<channel>` that anyone can open. Private channels and channels with the preview turned off are not reachable that way. Telegram's official API (for example through the Telethon library) needs an account and an API ID.

## Related pages

- [Convert a website to Markdown for an LLM](guides/convert-website-to-markdown-for-llm)
- [Get all URLs from a sitemap with Python](guides/get-all-urls-from-sitemap-python)
- [Contact and lead scrapers](contact-and-lead-scrapers)
- [How to find the sitemap of a website](guides/find-sitemap-of-website)
- [Web scraping for AI agents with MCP](guides/web-scraping-for-ai-agents-mcp)

<!-- jsonld:auto -->
<script type="application/ld+json">
[
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do I convert a whole website to Markdown?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "List the site's page URLs from its sitemap, then convert each page's main content to Markdown. The Python script above does both for small sites. For larger ones, a hosted crawl API or a sitemap reader returns the URL list and any page-to-Markdown converter handles the second step."
        }
      },
      {
        "@type": "Question",
        "name": "Is there an API that converts a URL to Markdown?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, several: hosted crawl services, reader endpoints, and Apify Actors from other publishers, which return one item per URL with a markdown field. You can also self-host with trafilatura."
        }
      },
      {
        "@type": "Question",
        "name": "How do I extract all URLs from a sitemap.xml?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Read the Sitemap: lines in robots.txt (or try /sitemap.xml), follow any <sitemapindex> to its child sitemaps, and collect every <loc>. Unzip .xml.gz files first. The code above shows it, and this guide goes step by step."
        }
      },
      {
        "@type": "Question",
        "name": "Is a sitemap scraper the same as a crawler?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No. A sitemap scraper reads the page list the site publishes, which is fast and cheap but finds only listed pages. A crawler follows links from page to page, which finds unlisted pages but takes longer and makes many more requests."
        }
      },
      {
        "@type": "Question",
        "name": "Can I scrape a Telegram channel without an account?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "For public channels, yes: Telegram serves a web preview at t.me/s/<channel> that anyone can open. Private channels and channels with the preview turned off are not reachable that way. Telegram's official API (for example through the Telethon library) needs an account and an API ID."
        }
      }
    ]
  }
]
</script>

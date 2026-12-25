---
title: "Bilibili API in Python: What Is Official and What Is Not"
description: "Is there a Bilibili API for Python? What Bilibili offers developers, why api.bilibili.com is closed to general crawlers, and the routes that need no scraping."
---

# Bilibili API in Python

**The api.bilibili.com robots.txt disallows general crawlers (checked 25 December 2026). Data Gleaner does not offer a scraper for it. Ask Bilibili for permission or use its official open platform.** This page used to carry code for those endpoints; we removed it.

Bilibili has no documented public API for reading video, search or comment data. What most tutorials call "the Bilibili API" is the set of JSON endpoints that the bilibili.com website calls for itself, at `api.bilibili.com`. They are undocumented, and that host's robots.txt says `User-agent: *` and `Disallow: /`.

## Which route to pick

| Route | Good for | What to know |
|---|---|---|
| [Bilibili open platform](https://openhome.bilibili.com/) | Apps that Bilibili approves | In Chinese. Check there what an approved app may read. |
| Written permission from Bilibili | Research or business use of public data at volume | Say which data, how much and why. |
| By hand in the browser | A few videos or creators | Views, likes, coins, favourites and shares are shown on each video page. |

## About the community libraries

`bilibili-api-python` (import name `bilibili_api`, GPL-3.0-or-later) and similar packages call the website's own endpoints. The robots.txt rule above covers those endpoints whichever library sends the request, so installing a library does not give you permission.

## If you already have the data

Bullet comments (danmaku) you hold as an XML file can be parsed and converted without any request to Bilibili. See [Bilibili danmaku files: read the XML and convert to ASS](scrape-bilibili-comments-danmaku).

Comment authors are real people. Follow Bilibili's terms and the privacy law that applies to you, and do not use the data to profile or contact anyone. This page is not legal advice.

## FAQ

**Is there an official Bilibili API for Python?**
There is no documented public API for reading video, search or comment data, and no official Python SDK for it. Bilibili runs an open platform for approved apps at openhome.bilibili.com.

**Can I use api.bilibili.com from a script?**
Its robots.txt disallows general crawlers (checked 25 December 2026). Ask Bilibili for permission first.

**Does bilibili-api-python make it allowed?**
No. It is a community library that calls the same website endpoints.

## Related guides

- [Bilibili danmaku files: read the XML and convert to ASS](scrape-bilibili-comments-danmaku)
- [Weibo API in Python](weibo-api-python)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is there an official Bilibili API for Python?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "There is no documented public API for reading video, search or comment data, and no official Python SDK for it. Bilibili runs an open platform for approved apps at openhome.bilibili.com."
      }
    },
    {
      "@type": "Question",
      "name": "Can I use api.bilibili.com from a script?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Its robots.txt disallows general crawlers (checked 25 December 2026). Ask Bilibili for permission first."
      }
    },
    {
      "@type": "Question",
      "name": "Does bilibili-api-python make it allowed?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. It is a community library that calls the same website endpoints."
      }
    }
  ]
}
</script>

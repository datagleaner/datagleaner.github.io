---
title: "Google News in Python: robots.txt and Publisher RSS Feeds"
description: "news.google.com disallows /rss for general crawlers. How to follow news in Python with publishers' own RSS feeds and feedparser instead, with working code."
---

# News in Python without scraping Google News

**news.google.com/robots.txt disallows /rss for general crawlers (checked 25 December 2026).** So this page no longer carries code for the Google News feeds or for decoding their links. Google's terms for its feeds allow personal, non-commercial feed reading. Many publishers offer their own RSS or Atom feeds, and those give you the article's real URL straight away.

## Read publishers' own feeds

Install the two packages:

```bash
pip install feedparser requests
```

Put the feeds you want in `FEEDS`. Publishers usually link them from an "RSS" page or in the page source as `application/rss+xml`. Check each publisher's terms and robots.txt before you automate it.

```python
import feedparser
import requests

FEEDS = ["https://example.com/feed.xml"]
WORDS = ["electric vehicles", "battery"]
HEADERS = {"User-Agent": "my-news-reader/1.0"}

seen = set()
for url in FEEDS:
    response = requests.get(url, headers=HEADERS, timeout=20)
    response.raise_for_status()
    feed = feedparser.parse(response.content)
    for entry in feed.entries:
        link = entry.get("link")
        text = (entry.get("title", "") + " " + entry.get("summary", "")).lower()
        if link in seen or not any(word in text for word in WORDS):
            continue
        seen.add(link)
        print(entry.get("published"), "|", feed.feed.get("title"), "|", entry.get("title"), "|", link)
```

- **It covers only the publishers you list.** There is no search across all outlets.
- **Feeds hold recent items only.** Run the script on a schedule and save the results to build an archive.
- **Be polite.** A few reads a day per feed is enough for most uses; back off on HTTP 429 or 503.
- **Article text and images belong to their publishers.**

## Other routes

- **A licensed news API.** Several companies sell news search with a contract that says what you may do with the results. Read that part before you pay.
- **Google Alerts or Google News in the browser**, for personal reading.

Python packages such as GNews read the same Google News feeds, so the robots.txt rule above applies to them too.

Data Gleaner does not offer a Google News scraper at present, so this page gives no price or code for one.

## FAQ

**Is there an official Google News API?**
No. Google retired its Google News Search API years ago.

**Can I use the Google News RSS feed in a script?**
Its robots.txt disallows `/rss` for general crawlers (checked 25 December 2026), and Google's terms for its feeds allow personal, non-commercial reading. Whether your use is allowed is a question for a lawyer.

**How do I get the publisher's URL instead of a news.google.com link?**
Read the publisher's own feed. Its links normally point to the article itself.

## Related pages

- [Google data: official routes and limits](../google-data-scrapers)
- [Convert a website to Markdown for an LLM](convert-website-to-markdown-for-llm)
- [Web content scrapers](../web-content-scrapers)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is there an official Google News API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. Google retired its Google News Search API years ago."
      }
    },
    {
      "@type": "Question",
      "name": "Can I use the Google News RSS feed in a script?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Its robots.txt disallows /rss for general crawlers (checked 25 December 2026), and Google's terms for its feeds allow personal, non-commercial reading. Whether your use is allowed is a question for a lawyer."
      }
    },
    {
      "@type": "Question",
      "name": "How do I get the publisher's URL instead of a news.google.com link?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Read the publisher's own feed. Its links normally point to the article itself."
      }
    }
  ]
}
</script>

---
title: "Weibo Brand Monitoring: A Low-Cost Social Listening Setup"
description: "Monitor your brand on Weibo without an enterprise suite: Chinese keyword lists, a daily check, engagement and region triage, and an LLM sentiment pass in Python."
---

# Weibo brand monitoring: a low-cost social listening setup

To monitor your brand on Weibo without an enterprise contract, search your brand's Chinese names every day, note the posts that are new since your last check, rank them by likes, reposts and comments, and send the top ones through an LLM that labels sentiment and topic. The pieces are a keyword list, a table of posts you are allowed to use, a dedupe step and a short prompt. This guide gives the setup, code for the ranking and labelling, and the limits you should know before you rely on it.

**The m.weibo.cn robots.txt disallows general crawlers (checked 25 December 2026). Data Gleaner does not offer a scraper for it. Ask Weibo for permission or use its official API.** This page used to carry code for that host; we removed it.

## Why general social listening tools miss Weibo

Most social listening products are built around English-language platforms. Weibo needs three things they handle poorly:

- **Chinese names.** People write a foreign brand in Chinese characters, in abbreviations and in nicknames, and rarely in the Latin spelling you registered. A search for "Luckin Coffee" misses a conversation that says 瑞幸.
- **Region.** Weibo shows where a post was sent from. For a brand it matters whether a complaint comes from your core city market or from somewhere you do not sell.
- **Price transparency.** Enterprise suites rarely publish prices. At the time of writing, a priced option in the Apify Store, [zhorex/chinese-brand-monitor](https://apify.com/zhorex/chinese-brand-monitor), charges $0.06 per mention across several Chinese platforms, with optional sentiment tags.

## Step 1: build the Chinese keyword list

The keyword list decides what you see, so spend your time here. Build it in four groups:

1. **Brand names in every form.** The official Chinese name, the English name, the pinyin or common abbreviation, and the nicknames fans use. Ask someone on your China team, or check how the brand appears in Weibo's own search suggestions.
2. **Product names.** Each product line and each launch, in Chinese and English.
3. **Campaign hashtags.** Weibo topics are written as `#name#`. A campaign you run is its own keyword.
4. **Competitors.** The same three groups for two or three rivals, so you can compare volume and tone.

Keep one search per keyword. Narrow keywords return cleaner results than one broad term. Two traps:

- **Ambiguous words.** A brand name that is also a common word (an apple, a coffee, a lucky number) pulls in unrelated posts. Pair it with a product word, for example `苹果手机` instead of `苹果`, or filter the results afterwards with a rule such as "must also contain one of these words".
- **Typos and variants.** Add the two or three misspellings you see in the first week of results.

Start with 10 to 30 keywords. Read a week of results and cut the ones that return noise.

## Step 2: collect mentions each day

- **By hand.** Search each keyword in the browser and copy the posts that matter into a sheet. For 10 to 30 keywords this is a short daily job.
- **Weibo's official API.** It is built for apps that users authorize, so it suits your own brand account. It does not give an ordinary developer keyword search over all public posts. See [Weibo API in Python](weibo-api-python).
- **With permission.** For volume, apply to Weibo for wider access.

Weibo shows time in Beijing time (`+08:00`). Overlap each check by a day and remove repeats on the post id. The code below expects the columns `id`, `url`, `text`, `region`, `likesCount`, `repostsCount` and `commentsCount` in a file named `posts.csv`.

## Step 3: triage by engagement and region

Not every mention deserves a human. A post with no likes from an account with no readers matters less than one that is being reposted. A simple score and a region count give you a shortlist:

```python
import csv
from collections import Counter

with open("posts.csv", encoding="utf-8-sig", newline="") as f:
    posts = list(csv.DictReader(f))
for p in posts:
    for k in ("likesCount", "repostsCount", "commentsCount"):
        p[k] = int(p[k] or 0)

seen = set()
unique = []
for p in posts:
    if p["id"] not in seen:
        seen.add(p["id"])
        unique.append(p)

def score(p):
    # Reposts spread a post, comments show a reaction, likes are the weakest signal.
    return p["repostsCount"] * 3 + p["commentsCount"] * 2 + p["likesCount"]

ranked = sorted(unique, key=score, reverse=True)
shortlist = ranked[:20]

print("Posts by region:", Counter(p.get("region") or "unknown" for p in unique).most_common(5))
for p in shortlist:
    print(score(p), p.get("region"), p["url"], p["text"][:60].replace("\n", " "))
```

The weights (3, 2, 1) are a judgment call, not a standard: change them to fit what your brand cares about. Two refinements are worth adding:

- **Reposts.** Note when a post repeats an older one. Count how many posts point at the same original to see what is spreading.
- **Large accounts.** Look at the profile of each top post's author and note the follower count and verification.

## Step 4: add an LLM sentiment pass

Sentiment tools tuned for English often handle Chinese slang, sarcasm and emoji such as `[doge]` badly. A general LLM reads Chinese well enough to label each post, and you can ask for exactly the fields you act on. Run it on the shortlist, or on everything if volume is small. This example uses the Anthropic Python SDK; the model name is read from an environment variable so you can choose it:

```python
# pip install anthropic
import json
import os

import anthropic

llm = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY
MODEL = os.environ["ANTHROPIC_MODEL"]

PROMPT = """You label Weibo posts about the brand {brand}.
For each post return JSON with: id, sentiment (positive, neutral or negative about the brand),
topic (one of: product, price, service, ad_or_celebrity, other), needs_reply (true or false),
and summary_en (one short English sentence).
Reply with a JSON list only.

Posts:
{posts}
"""

def label(batch, brand="Luckin Coffee"):
    items = [{"id": p["id"], "text": p["text"][:500]} for p in batch]
    msg = llm.messages.create(
        model=MODEL,
        max_tokens=2000,
        messages=[{"role": "user", "content": PROMPT.format(
            brand=brand, posts=json.dumps(items, ensure_ascii=False))}],
    )
    return json.loads(msg.content[0].text)

labels = []
for i in range(0, len(shortlist), 10):
    labels += label(shortlist[i:i + 10])

for row in labels:
    print(row["sentiment"], row["topic"], row["needs_reply"], row["summary_en"])
```

Treat the output as a first pass. Check a sample of 30 to 50 labels against your own reading before you trust the numbers, add the brand's slang to the prompt if the model misses it, and handle a reply that does not parse as JSON, since a model can return extra text. The LLM bill depends on the provider and model you pick and is separate.

## What this setup does not do

- **No full history.** You see what you noted. Daily checks build your own archive going forward.
- **Gaps are possible.** Weibo's search can be incomplete, so treat counts as a sample of public posts, not a census.
- **Weibo only.** Xiaohongshu, Douyin and WeChat need their own sources. See our [Xiaohongshu guide](scrape-xiaohongshu-rednote) and the [WeChat articles guide](wechat-official-account-articles-scraper).
- **Not a crisis alarm.** A daily batch is fine for tracking sentiment. If a fast-moving crisis is your main risk, run it more often or use a service with alerting.

Posts and profiles are personal data. You are responsible for a lawful basis and for obligations under laws such as GDPR and China's PIPL, including retention and deletion. This is not legal advice.

## FAQ

**How do I monitor my brand on Weibo?**
Make a list of Chinese names, product names and campaign hashtags, search each one daily, note the posts newer than your last check, and review the ones with the most reposts, comments and likes. The code above does the ranking and sentiment labelling.

**How much does Weibo brand monitoring cost?**
Checking by hand costs your time, plus your own LLM cost for the sentiment pass. Enterprise social listening suites generally do not publish prices, so ask for a quote and compare it with your actual post volume.

**Can I monitor Weibo mentions for free?**
Yes, by hand: search your keywords in the browser and note the posts that matter. Weibo's official API is free for basic access, but it mainly covers your own and your authorized users' data.

**What keywords should I track for a foreign brand?**
Track the official Chinese name, any abbreviation or nickname that appears in real posts, each product in Chinese and English, and your campaign hashtags. Avoid single common words; pair them with a product word, or filter the results afterwards.

**Can an LLM do sentiment analysis on Chinese Weibo posts?**
Yes, a general LLM can label Chinese posts as positive, neutral or negative about a brand and summarise them in English. Check a sample of its labels by hand first, because slang, sarcasm and in-jokes can be misread.

**Does it work for competitor monitoring?**
Yes. Add a keyword group for each competitor and compare post counts, engagement and sentiment week to week. Note the keyword that found each post, so you can tell which results belong to which brand.

## Related guides

- [Weibo API in Python: the official Open Platform](weibo-api-python): what Weibo gives developers.
- [Xiaohongshu (RedNote): what is public without a login](scrape-xiaohongshu-rednote): the next platform to cover for Chinese consumer sentiment.

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How do I monitor my brand on Weibo?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Make a list of Chinese names, product names and campaign hashtags, search each one daily, note the posts newer than your last check, and review the ones with the most reposts, comments and likes. The code above does the ranking and sentiment labelling."
      }
    },
    {
      "@type": "Question",
      "name": "How much does Weibo brand monitoring cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Checking by hand costs your time, plus your own LLM cost for the sentiment pass. Enterprise social listening suites generally do not publish prices, so ask for a quote and compare it with your actual post volume."
      }
    },
    {
      "@type": "Question",
      "name": "Can I monitor Weibo mentions for free?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, by hand: search your keywords in the browser and note the posts that matter. Weibo's official API is free for basic access, but it mainly covers your own and your authorized users' data."
      }
    },
    {
      "@type": "Question",
      "name": "What keywords should I track for a foreign brand?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Track the official Chinese name, any abbreviation or nickname that appears in real posts, each product in Chinese and English, and your campaign hashtags. Avoid single common words; pair them with a product word, or filter the results afterwards."
      }
    },
    {
      "@type": "Question",
      "name": "Can an LLM do sentiment analysis on Chinese Weibo posts?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, a general LLM can label Chinese posts as positive, neutral or negative about a brand and summarise them in English. Check a sample of its labels by hand first, because slang, sarcasm and in-jokes can be misread."
      }
    },
    {
      "@type": "Question",
      "name": "Does it work for competitor monitoring?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Add a keyword group for each competitor and compare post counts, engagement and sentiment week to week. Note the keyword that found each post, so you can tell which results belong to which brand."
      }
    }
  ]
}
</script>

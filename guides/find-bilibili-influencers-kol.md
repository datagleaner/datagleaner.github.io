---
title: "Find Bilibili Influencers (KOL) for Brand Marketing"
description: "How to find Bilibili KOLs without an agency: search niche keywords, rank uploaders by views, coins and favourites, and check the comments, by hand and with a spreadsheet."
---

# How to find Bilibili influencers (KOL) for brand marketing

To find Bilibili influencers (KOLs, in Chinese marketing language) without an agency, search your niche keywords on Bilibili, sort the results by views, and group the videos by uploader. Then rank the uploaders by total views, by favourites and coins per view, and by how recently they posted, and read the comments under their videos to check that the audience matches your customer. The output is a ranked shortlist in a CSV file. This page shows how to do it by hand, with a short Python script that ranks the sheet you filled in.

**The api.bilibili.com robots.txt disallows general crawlers (checked 25 December 2026). Data Gleaner does not offer a scraper for it. Ask Bilibili for permission or use its [official open platform](https://openhome.bilibili.com/).** This page used to carry code for that host; we removed it.

## What a shortlist needs, and what Bilibili shows

Searching for "Bilibili KOL" mostly returns agency pages and platform databases that you pay for, and older articles with statistics from years ago. Those are useful for context, but they do not let you start from your own keywords today. Bilibili's own search does, and it exposes enough per video to build a first shortlist:

- **Views, likes, favourites, danmaku and comment counts** for each video in the search results.
- **Coins** (a signal viewers give to videos they value) and shares, on each video's page.
- **The uploader's name**, which is what you group on.
- **The publish date**, which tells you whether an uploader is still active.

Treat the shortlist as a ranking of who is already getting attention for your topic, not as a complete census of creators.

## Step 1: choose keywords like a viewer, not like a marketer

Chinese viewers search in Chinese and with the words they use for the use case, not your product category. For a camping brand, `露营装备` (camping gear) and `露营` (camping) find different uploaders than your English product name would. Write 3 to 10 keywords: the category, the use case, and the problem your product solves. Search each one separately and merge the results, because the same uploader often appears under several keywords, which is itself a signal that they cover your niche.

Sort by views to see who has proven reach, and make a second pass sorted by newest to find smaller uploaders who are active now.

## Step 2: note the videos and group them by uploader

Search each keyword on bilibili.com and copy the first 20 to 60 relevant videos into a sheet with these columns: `bvid`, `uploader`, `views`, `favorites`, `likes`, `pubdate` (as `2026-10-09`). Write numbers in full: "1.7万" is 17000. Save it as `videos.csv`, then run:

```python
import pandas as pd

df = pd.read_csv("videos.csv", parse_dates=["pubdate"]).drop_duplicates("bvid")
g = df.groupby("uploader").agg(
    videos=("bvid", "count"), total_views=("views", "sum"),
    avg_views=("views", "mean"), favorites=("favorites", "sum"),
    likes=("likes", "sum"), first=("pubdate", "min"), last=("pubdate", "max")).reset_index()
g["avg_views"] = g["avg_views"].round().astype(int)
g["favs_per_1k_views"] = (g["favorites"] / g["total_views"] * 1000).round(1)
g = g.sort_values("total_views", ascending=False)
g.to_csv("kol_shortlist.csv", index=False, encoding="utf-8-sig")
print(g.head(10).to_string(index=False))
```

It needs `pip install pandas` and sends nothing to Bilibili. The result has one row per uploader. `favs_per_1k_views` is a rough engagement measure: a video that people favourite is one they want to come back to, which is often a better sign for product-led content than raw views. The `utf-8-sig` encoding lets Excel show the Chinese names correctly.

## Step 3: rank, and read the posting dates

Sort the table three ways before you decide:

1. **By total views**, to see who has reach on your topic.
2. **By `favs_per_1k_views`**, to see whose viewers save content. Ignore uploaders with a single video here, since one video proves little.
3. **By `last`**, to drop creators whose most recent relevant video is years old.

Also scan the titles of each top video. Keyword search returns anything that matches, so some high-view results will be off-topic for your brand.

Posting frequency is the weak spot of this method. The sheet holds only the videos that matched your keywords, so `videos` and the first and last dates describe your niche, not the uploader's whole channel. A creator who posts every week about other things looks inactive here. For a real posting rhythm, open the shortlisted channels and look at their video lists yourself.

## Step 4: read the comments to check audience fit

Views do not tell you who is watching. Comments do, in two ways: what viewers say (do they ask about products, prices and brands, or only joke?) and where they say it from, because Bilibili shows the province or country next to each comment. Open the top few videos of each shortlisted uploader and read the hottest comments. Look for questions about buying, mentions of competitor brands, and whether the tone fits your product. You read a few top comments, so this is a sample, not a count.

## Limits of this method

- **Small samples.** You rank the videos you wrote down, not every creator in the niche.
- **No audience demographics.** Those need the creator's own figures or a paid influencer platform.
- **Not a measure of sales.** High views do not mean a creator converts for your product, and creators differ in whether they take brand work. Contacting them, agreeing terms and checking disclosure rules for sponsored content are outside this method.
- **Terms and privacy.** Check Bilibili's terms of service, and treat commenters as real people when you store their words.

## FAQ

**How do I find Bilibili influencers for my brand?**
Search your niche keywords in Chinese on Bilibili, sort by views, collect the videos and group them by uploader. Rank the uploaders by total views, favourites per view and the date of their latest relevant video, then read the comments under their top videos to check that the audience fits your customer. A small list can be done by hand.

**What is a KOL on Bilibili?**
KOL stands for key opinion leader, the term Chinese marketing uses for an influencer whose audience trusts their recommendations. On Bilibili these creators are called uploaders (UP主). The platform has no official public KOL list, so a shortlist comes from who is already getting views and engagement on your topic.

**Which metrics should I rank Bilibili creators by?**
Total and average views show reach. Favourites and coins per 1,000 views show how much viewers valued the content, which is more telling than views alone. The latest relevant video date shows whether the creator is active. Comments show whether the audience matches your customer. No single number replaces watching a few of their videos.

**Can I get a creator's follower count from Bilibili search?**
Not from the search results. Followers are shown on the creator's profile page, which you can open yourself for each shortlisted name. Views on recent videos show current reach better than a follower count does.

**How much does it cost to build a shortlist this way?**
It is free apart from your time.

**Can I contact the creators from this data?**
The data identifies each creator by name and user id, not by email or other contact details. Reach them through their Bilibili profile and messages, or through the contact method they list there. Sponsored content in China carries its own disclosure and advertising rules, so check those before you commission anything. This page is not legal advice.

## Related guides

- [Bilibili API in Python](bilibili-api-python): what is official and what is not.
- [Bilibili video data (Chinese)](bilibili-video-data-scraper-zh): the columns to note for each video.

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How do I find Bilibili influencers for my brand?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Search your niche keywords in Chinese on Bilibili, sort by views, collect the videos and group them by uploader. Rank the uploaders by total views, favourites per view and the date of their latest relevant video, then read the comments under their top videos to check that the audience fits your customer. A small list can be done by hand."
      }
    },
    {
      "@type": "Question",
      "name": "What is a KOL on Bilibili?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "KOL stands for key opinion leader, the term Chinese marketing uses for an influencer whose audience trusts their recommendations. On Bilibili these creators are called uploaders (UP主). The platform has no official public KOL list, so a shortlist comes from who is already getting views and engagement on your topic."
      }
    },
    {
      "@type": "Question",
      "name": "Which metrics should I rank Bilibili creators by?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Total and average views show reach. Favourites and coins per 1,000 views show how much viewers valued the content, which is more telling than views alone. The latest relevant video date shows whether the creator is active. Comments show whether the audience matches your customer. No single number replaces watching a few of their videos."
      }
    },
    {
      "@type": "Question",
      "name": "Can I get a creator's follower count from Bilibili search?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not from the search results. Followers are shown on the creator's profile page, which you can open yourself for each shortlisted name. Views on recent videos show current reach better than a follower count does."
      }
    },
    {
      "@type": "Question",
      "name": "How much does it cost to build a shortlist this way?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "It is free apart from your time."
      }
    },
    {
      "@type": "Question",
      "name": "Can I contact the creators from this data?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The data identifies each creator by name and user id, not by email or other contact details. Reach them through their Bilibili profile and messages, or through the contact method they list there. Sponsored content in China carries its own disclosure and advertising rules, so check those before you commission anything. This page is not legal advice."
      }
    }
  ]
}
</script>

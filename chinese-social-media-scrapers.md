---
title: "Weibo, Bilibili and Xiaohongshu Data: the Official Routes"
description: "What Weibo, Bilibili, Xiaohongshu and WeChat offer developers officially, what their hosts allow crawlers to do, and what is left when there is no API."
---

# Weibo, Bilibili, Xiaohongshu and WeChat data: the routes compared

None of China's big social platforms offers an open API for reading public posts at scale. Weibo's open platform needs a registered developer app and returns little public search data, Bilibili has no documented public API for video, comment or danmaku data, Xiaohongshu (RedNote) has no public data API at all, and WeChat's API covers only an Official Account you own.

**The robots.txt files of m.weibo.cn and api.bilibili.com disallow general crawlers (checked 25 December 2026). Data Gleaner does not offer a scraper for them. Ask the platform for permission or use its official API.**

## What each platform gives you officially

| Platform | Official route | What it means for public data |
|---|---|---|
| Weibo (微博) | Weibo Open Platform (open.weibo.com) | You register a developer app and get access to a limited set of endpoints, mostly for your own account and users who authorize your app. Keyword search over all public posts is not part of what an ordinary developer app gets. |
| Bilibili (哔哩哔哩) | Open platform for approved apps (openhome.bilibili.com) | There is no documented public API for reading video, comment or danmaku data. |
| Xiaohongshu (小红书, RedNote) | None for public data | The open platform serves merchants and advertisers, not reading notes. |
| WeChat (微信公众号) | Official Account API | Works only for accounts you administer. There is no public API to search or read other accounts' articles; Sogou's WeChat search is the main public discovery path. |

## When the official route is not enough

1. **Ask the platform.** Say which data you need, how much and why.
2. **Read by hand.** For a brand check or a creator shortlist, a daily look in the browser and a sheet go a long way. See [Weibo brand monitoring](guides/weibo-brand-monitoring) and [finding Bilibili influencers](guides/find-bilibili-influencers-kol).
3. **WeChat articles.** A public `mp.weixin.qq.com` article link returns the full article page. See the [WeChat articles guide](guides/wechat-official-account-articles-scraper).

Open-source crawlers such as MediaCrawler work through a logged-in account. Automating an account can break the platform's terms and get the account restricted. We do not recommend it.

Data Gleaner does not offer Chinese social media Actors at present, so this page gives no price or code for one.

## FAQ

**Is there a Weibo API for reading posts?** Weibo's open platform requires a registered developer app and does not give ordinary apps keyword search over all public posts. See [Weibo API in Python](guides/weibo-api-python).

**Is there a Xiaohongshu (RedNote) API?** Not for reading public notes. Its open platform serves merchants and advertisers.

**Can I scrape Bilibili comments?** The host that serves them, api.bilibili.com, disallows general crawlers in its robots.txt (checked 25 December 2026). Ask Bilibili for permission first.

**Is it legal to scrape Chinese social media?** It depends on what you collect, where you are and how you use it. Respect each platform's terms, and treat posts and profiles as personal data under China's PIPL, the GDPR and any other law that applies. This is not legal advice.

## Related pages

- [Bilibili danmaku files: read the XML and convert to ASS](guides/scrape-bilibili-comments-danmaku)
- [Xiaohongshu (RedNote): what is public without a login](guides/scrape-xiaohongshu-rednote)
- [Weibo API in Python: the official Open Platform](guides/weibo-api-python)
- [Bilibili API in Python: what is official](guides/bilibili-api-python)
- [WeChat Official Account articles scraper](guides/wechat-official-account-articles-scraper)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is there a Weibo API for reading posts?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Weibo's open platform requires a registered developer app and does not give ordinary apps keyword search over all public posts. See Weibo API in Python."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a Xiaohongshu (RedNote) API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not for reading public notes. Its open platform serves merchants and advertisers."
      }
    },
    {
      "@type": "Question",
      "name": "Can I scrape Bilibili comments?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The host that serves them, api.bilibili.com, disallows general crawlers in its robots.txt (checked 25 December 2026). Ask Bilibili for permission first."
      }
    },
    {
      "@type": "Question",
      "name": "Is it legal to scrape Chinese social media?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "It depends on what you collect, where you are and how you use it. Respect each platform's terms, and treat posts and profiles as personal data under China's PIPL, the GDPR and any other law that applies. This is not legal advice."
      }
    }
  ]
}
</script>

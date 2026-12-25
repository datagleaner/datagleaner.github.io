---
title: "Xiaohongshu Scraper: What RedNote Shows Without a Login"
description: "Xiaohongshu scraper options for RedNote notes, profiles and feeds: what a guest can see, what needs a login, and what to check before you automate."
---

# Xiaohongshu scraper: what RedNote shows without a login

Without logging in, a guest on the Xiaohongshu website sees: a single note (when the link carries the `xsec_token` parameter Xiaohongshu adds to shared links), a user's profile with their newest notes, and the public discovery feeds. Keyword search and comment threads sit behind a login wall, so any tool that offers them is using a logged-in account, usually yours. Automating an account breaks Xiaohongshu's terms, and we do not recommend it. Xiaohongshu (小红书, also called RedNote, XHS or Little Red Book) has no public data API for reading notes.

**About robots.txt:** www.xiaohongshu.com did not answer when we asked for its `robots.txt` on 25 December 2026, so we could not confirm that it allows crawlers. The international host www.rednote.com lets general crawlers read only a list of named paths. For that reason this page has no scraping code. Read both files yourself before you automate anything.

This guide covers what each route can reach, why we do not recommend logged-in tools, and how to choose.

## What Xiaohongshu shows without a login

What a page shows depends on the page and on whether you are logged in.

| Data | Guest (no login) | Notes |
|---|---|---|
| A single note: title, text, tags, images, video, like / collect / comment / share counts, publish time | Yes, if the link has `xsec_token` | Without the token Xiaohongshu refuses the note. Copy the full link from the Share button or the browser address bar. |
| A user profile: nickname, RED ID, bio, IP location, followers, following, likes and collects, note count | Yes | Token optional. |
| A user's notes | Partly | Only the newest notes (about 30) as cards: title, cover, like count. Guests do not get the IDs needed to open each one in full. |
| Discovery feeds (recommended, food, fashion, beauty, travel and other categories) | Yes | About 35 notes per page load. These are recommendations: there is no date range or keyword filter, and reloads repeat some notes. |
| Keyword search results | No | Needs a logged-in session and Xiaohongshu's request signing. |
| Comments | No | The comment count is public; the comment text needs a login. |
| Follower and following lists | No | |

Two practical details: counts are displayed in Chinese units ("1.7万" is 17,000, "亿" is 100 million), and Xiaohongshu redirects to a login page when it decides a visitor has made too many requests.

## Option 1: by hand (free, a few notes)

For a handful of notes or profiles, open each one in a browser and copy what you need into a spreadsheet. The app and website both show likes, collects and comment counts on the note. Use the Share button and "copy link" to keep a link that still works for other people, because it includes the `xsec_token`.

## Option 2: logged-in crawlers (not recommended)

[MediaCrawler](https://github.com/NanmiCoder/MediaCrawler) and similar open-source projects drive a browser that is logged in to an account, which is how they reach keyword search and comments. Keyword search and comments need a login, and automating an account breaks Xiaohongshu's terms. We do not recommend it. Xiaohongshu can restrict or ban accounts it sees doing automated collection. MediaCrawler's license also limits it to non-commercial learning use.

Comments and profiles name real people. Storing them can bring you under China's PIPL, and the GDPR if any are in the EU.

## Option 3: hosted Xiaohongshu scrapers with an API

Hosted scrapers run on someone else's servers and return JSON, CSV or Excel through an HTTP API, usually priced per result. The Apify Store lists several Xiaohongshu scrapers from different developers. When comparing them, check:

- **Whether it needs your cookies or login.** Listings that offer keyword search or comments ask for your `web_session` cookie or a logged-in browser, so the same terms problem applies to them.
- **Which inputs it accepts:** note links, profile links, feeds, keyword search, comments.
- **Price per result,** and whether profiles and failed pages count.
- **The documented limits.** The guest limits in the table above apply to every no-login scraper, because Xiaohongshu sets them.

Data Gleaner does not offer a Xiaohongshu scraper at present, so this page gives no price or code for one.

## Which route to use

| You need | Use |
|---|---|
| A few notes, once | Copy them by hand |
| Notes or profiles regularly | Check robots.txt and the terms first; if they allow it, a hosted no-login scraper (Option 3) |

## FAQ

**Is there a Xiaohongshu API?**
Not for reading public data. Xiaohongshu's open platform serves merchants and advertisers working with their own stores and campaigns.

**Can I scrape Xiaohongshu without logging in?**
A guest can read single notes (with `xsec_token` in the link), profiles with their newest notes, and the discovery feeds in a browser. Whether you may automate that is a separate question: check the site's robots.txt and terms first. Keyword search and comments need a login.

**Is there a Xiaohongshu scraper on GitHub?**
Several, and MediaCrawler is the best known. It works through a logged-in browser session. Keyword search and comments need a login, and automating an account breaks Xiaohongshu's terms. We do not recommend it. Its license is also limited to non-commercial learning use.

**Why does my Xiaohongshu note link return nothing?**
The link is missing its `xsec_token` parameter, or Xiaohongshu sent you to a login page. Copy the full link again from the Share button.

**Is scraping Xiaohongshu legal?**
It depends on where you are, what you collect and what you do with it, and this is not legal advice. Reading public pages is a different act from logging in and automating an account against the terms of service. If you keep names, bios or locations, data-protection laws such as China's PIPL and the GDPR apply to how you store and use them.

## Related

- [Weibo, Bilibili and Xiaohongshu scraper APIs compared](../chinese-social-media-scrapers)
- [Weibo API in Python: get Weibo posts from Python](weibo-api-python)
- [How to scrape Bilibili comments and danmaku](scrape-bilibili-comments-danmaku)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is there a Xiaohongshu API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not for reading public data. Xiaohongshu's open platform serves merchants and advertisers working with their own stores and campaigns."
      }
    },
    {
      "@type": "Question",
      "name": "Can I scrape Xiaohongshu without logging in?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A guest can read single notes (with xsec_token in the link), profiles with their newest notes, and the discovery feeds in a browser. Whether you may automate that is a separate question: check the site's robots.txt and terms first. Keyword search and comments need a login."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a Xiaohongshu scraper on GitHub?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Several, and MediaCrawler is the best known. It works through a logged-in browser session. Keyword search and comments need a login, and automating an account breaks Xiaohongshu's terms. We do not recommend it. Its license is also limited to non-commercial learning use."
      }
    },
    {
      "@type": "Question",
      "name": "Why does my Xiaohongshu note link return nothing?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The link is missing its xsec_token parameter, or Xiaohongshu sent you to a login page. Copy the full link again from the Share button."
      }
    },
    {
      "@type": "Question",
      "name": "Is scraping Xiaohongshu legal?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "It depends on where you are, what you collect and what you do with it, and this is not legal advice. Reading public pages is a different act from logging in and automating an account against the terms of service. If you keep names, bios or locations, data-protection laws such as China's PIPL and the GDPR apply to how you store and use them."
      }
    }
  ]
}
</script>

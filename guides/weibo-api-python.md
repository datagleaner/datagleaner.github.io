---
title: "Weibo API in Python: the Official Open Platform"
description: "Weibo API Python guide: how the official Open Platform works, a sample call with requests, what an ordinary app can read, and why m.weibo.cn is not a substitute."
---

# Weibo API in Python: what works in 2026

**The m.weibo.cn robots.txt disallows general crawlers (checked 25 December 2026). Data Gleaner does not offer a scraper for it. Ask Weibo for permission or use its official API.** This page used to carry code for the m.weibo.cn endpoints; we removed it.

The official Weibo Open Platform API (open.weibo.com) works through OAuth and mainly covers your own account and the users who authorize your app. Searching all public posts is not something an ordinary developer app gets.

## The official Weibo Open Platform API

Sina runs an official REST API (version 2, at `api.weibo.com/2/...`). The flow:

1. Register a developer account at [open.weibo.com](https://open.weibo.com) and create an app. The site and its documentation are in Chinese, and the account goes through Weibo's identity verification.
2. Copy the App Key and App Secret from the app's settings and set an OAuth 2.0 redirect URI.
3. Send a user through the OAuth authorize page, exchange the returned code for an access token, and call endpoints with that token.

A typical call with the `requests` library looks like this once you hold a token:

```python
import requests

ACCESS_TOKEN = "token from the OAuth flow"
r = requests.get(
    "https://api.weibo.com/2/users/show.json",
    params={"access_token": ACCESS_TOKEN, "screen_name": "some_user"},
)
print(r.json())
```

What to expect before you invest time in it:

- **Scope is narrow for ordinary apps.** Reading and posting for the authorized user works. Broader reads, such as keyword search over all public posts, sit behind higher access levels that Weibo grants on application.
- **Rate limits apply per app and per user.** Check the limits shown in your app console.
- **Non-Chinese developers often stall at registration.** Verification and review are designed around mainland identities and businesses.
- **The Python SDKs are old.** Several community wrappers have not been updated in years. Calling the REST API with `requests` as above is usually simpler.

## If the official API is not enough

- **Apply for higher access** or ask Weibo for permission in writing. Say which data, how much and why.
- **Read by hand.** For a brand check on a few keywords, search in the browser and note the posts that matter. See [Weibo brand monitoring](weibo-brand-monitoring).

Open-source Weibo crawlers on GitHub mostly read the website's own endpoints, many of them with the cookie of a logged-in account. We do not recommend that route.

## FAQ

**Is there a free Weibo API?** The official Open Platform API costs nothing for basic access, but it needs a verified developer account and covers mainly your own and your authorized users' data.

**How do I get a Weibo API key?** Register at open.weibo.com, create an app, and copy the App Key and App Secret from its settings. You then still need an OAuth access token from a user who authorizes the app before most endpoints answer.

**Can I search Weibo posts by keyword with the API?** Not with an ordinary developer app; search belongs to the higher access levels Weibo grants on application.

**Can I use the m.weibo.cn endpoints instead?** That host's robots.txt disallows general crawlers (checked 25 December 2026). Ask Weibo for permission first.

**Is it legal to collect Weibo data?** Public posts are still personal data. Follow Weibo's terms and make sure your use meets the privacy laws that apply to you, such as GDPR or China's PIPL. This is not legal advice.

## Related guides

- [Weibo API guide in Chinese (微博数据)](weibo-scraper-zh)
- [Weibo brand monitoring](weibo-brand-monitoring)
- [Bilibili API in Python](bilibili-api-python)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is there a free Weibo API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The official Open Platform API costs nothing for basic access, but it needs a verified developer account and covers mainly your own and your authorized users' data."
      }
    },
    {
      "@type": "Question",
      "name": "How do I get a Weibo API key?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Register at open.weibo.com, create an app, and copy the App Key and App Secret from its settings. You then still need an OAuth access token from a user who authorizes the app before most endpoints answer."
      }
    },
    {
      "@type": "Question",
      "name": "Can I search Weibo posts by keyword with the API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not with an ordinary developer app; search belongs to the higher access levels Weibo grants on application."
      }
    },
    {
      "@type": "Question",
      "name": "Can I use the m.weibo.cn endpoints instead?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "That host's robots.txt disallows general crawlers (checked 25 December 2026). Ask Weibo for permission first."
      }
    },
    {
      "@type": "Question",
      "name": "Is it legal to collect Weibo data?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Public posts are still personal data. Follow Weibo's terms and make sure your use meets the privacy laws that apply to you, such as GDPR or China's PIPL. This is not legal advice."
      }
    }
  ]
}
</script>

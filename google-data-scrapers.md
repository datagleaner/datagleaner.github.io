---
title: "Google Hotels, Trends and News Scraper APIs"
description: "Google Hotels, Google Trends, Google News and Ads Transparency scraper APIs: the free official routes, their limits."
---

# Google Hotels, Google Trends and Google News scraper APIs

Google has no public API for Google Hotels search results, its official Google Trends API is still a closed alpha you apply for, and Google News offers RSS feeds but no JSON API. So if you want hotel prices for your dates, Trends data for many keywords, news articles with real publisher links, or the ads a company runs, you either work with Google's free feeds and pages yourself or use a scraper API that does it and returns JSON. This page covers both for four Google sources, then lists the four Data Gleaner Actors that cover them.

## What each Google source offers for free

| Source | Official or free route | What it gives you | Where it falls short |
|---|---|---|---|
| Google Hotels | None for search results. Google's Hotel Center and Travel Partner API are for hotels and booking sites that send prices to Google. | Nothing you can query as a traveler or analyst. | No way to read prices, ratings or booking-site offers for a city and dates. |
| Google Trends | The trends.google.com website (CSV download per chart); the official [Google Trends API](https://developers.google.com/search/apis/trends) (announced in July 2025, still an alpha with access by application); the unofficial Python library pytrends. | Interest over time, by region, related queries and topics. | The website compares at most 5 terms at a time and downloads one chart at a time. Few developers get alpha access. pytrends was archived in April 2025 (read-only, no fixes) and often hits HTTP 429 from Google. |
| Google News | RSS feeds for personal feed readers. | Headline, source, publish time, a Google News link. | `news.google.com/robots.txt` disallows `/rss` for general crawlers (checked 25 December 2026), and Google's feed terms limit RSS to personal, non-commercial reading. |
| Google Ads Transparency Center | The adstransparency.google.com website; Google's free BigQuery public dataset `google_ads_transparency_center`. | The website shows every public ad for an advertiser or domain, one page at a time. The dataset has advertiser, creative ID, format, first and last shown dates and impression ranges. | The website has no export. The dataset covers only ads shown in the EEA and Turkey, with no creative images or ad text. |

### Doing it yourself

- **Google News:** read the publishers' own RSS feeds instead, with any feed parser. See [news in Python without scraping Google News](guides/google-news-scraper-python).
- **Google Trends:** for a handful of terms, the website's download button is enough. For more than 5 terms, the values are only comparable if every group of 5 shares one anchor term and you rescale each group to the anchor's peak. Trends values are a relative index from 0 to 100, not search counts, and they shift a little between requests because Google samples its data.
- **Google Hotels:** the only route is reading the same results a visitor sees on google.com/travel/hotels. Prices depend on the check-in and check-out dates, the number of adults, the currency and the Google market (country), so record all four with every price.
- **Ads Transparency Center:** if the ads you care about ran in Europe, query the BigQuery dataset (the BigQuery sandbox works without a billing card); see [Google Ads Transparency Center API options](guides/google-ads-transparency-center-api). For other regions the website is public and needs no login, but listing every ad for many advertisers by hand is slow.

Whatever route you take, pace your requests. Google throttles by IP, and a burst of requests gets HTTP 429 responses.

## Hosted scrapers

Data Gleaner does not offer Google Hotels, Trends, News or Ads Transparency Actors at present, so this page gives no price or code for one.

## FAQ

**Is there a free Google Trends API?** Google announced an official Google Trends API in July 2025; it is still an alpha with access by application and no published pricing. The free options are the Trends website's per-chart CSV download and unofficial libraries: pytrends, archived since April 2025 and often rate limited, or a maintained alternative such as trendspyg, which hits the same rate limits. See [Google Trends API options](guides/google-trends-api).

**Does Google Hotels have an API?** Not for reading search results. Google's hotel APIs are for hotels and booking sites that send their prices to Google. To get prices, ratings and booking-site offers for a place and dates, you need a scraper that reads the public Google Hotels results.

**Is there a Google News API?** No official JSON API. Google News has RSS feeds for personal reading, but its robots.txt disallows `/rss` for general crawlers (checked 25 December 2026).

**Is there a Google Ads Transparency Center API?** No official API. Google publishes a free BigQuery dataset for ads shown in the EEA and Turkey, without creative images. For other regions, the Transparency Center website is public, and a scraper can list an advertiser's ads with dates, formats and creative images.


## Related pages

- [Track hotel prices from Google Hotels](guides/track-hotel-prices-google-hotels)
- [A pytrends alternative for Google Trends in Python](guides/pytrends-alternative-google-trends-python)
- [News in Python: robots.txt and publisher RSS feeds](guides/google-news-scraper-python)
- [Google Hotels API: how to get hotel prices as JSON](guides/google-hotels-api)
- [Google Trends API: official alpha, free and paid options](guides/google-trends-api)
- [Google Ads Transparency Center API options](guides/google-ads-transparency-center-api)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is there a free Google Trends API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Google announced an official Google Trends API in July 2025; it is still an alpha with access by application and no published pricing. The free options are the Trends website's per-chart CSV download and unofficial libraries: pytrends, archived since April 2025 and often rate limited, or a maintained alternative such as trendspyg, which hits the same rate limits. See Google Trends API options."
      }
    },
    {
      "@type": "Question",
      "name": "Does Google Hotels have an API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not for reading search results. Google's hotel APIs are for hotels and booking sites that send their prices to Google. To get prices, ratings and booking-site offers for a place and dates, you need a scraper that reads the public Google Hotels results."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a Google News API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No official JSON API. Google News has RSS feeds for personal reading, but its robots.txt disallows /rss for general crawlers (checked 25 December 2026)."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a Google Ads Transparency Center API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No official API. Google publishes a free BigQuery dataset for ads shown in the EEA and Turkey, without creative images. For other regions, the Transparency Center website is public, and a scraper can list an advertiser's ads with dates, formats and creative images."
      }
    }
  ]
}
</script>

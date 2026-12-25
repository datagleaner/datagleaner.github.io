---
title: "Google Hotels Prices in Python: Official and Partner Options"
description: "Google has no public API for Google Hotels prices. The options for Python developers: the Places API, booking-supplier APIs and third-party search APIs."
---

# Google Hotels prices in Python: the options

Google has no public API for reading Google Hotels prices. This page used to carry a script that called an internal Google endpoint. We removed it: Google's terms limit automated access, and `google.com/robots.txt` disallows `/travel/search` (checked 25 December 2026). Below are the routes that come with an API key and documentation.

Data Gleaner publishes this page and does not offer a Google Hotels scraper at present.

## Which route to choose

| You need | Route | What to know |
|---|---|---|
| Hotel names, ratings and locations | Google Places API | Official and documented. It returns no prices. |
| Bookable prices from one supplier | Booking.com Demand API, Amadeus Enterprise, Expedia Rapid, Hotelbeds | Needs a partner or commercial agreement. It shows that supplier's prices, not Google's comparison. |
| Google Hotels results as JSON | Third-party search APIs such as SerpApi or DataForSEO | They are not Google products. Read their terms and Google's, and decide whether your use is covered. |
| Your own hotel's rates on Google | Google Hotel Center | For hotels and booking sites that send their own prices to Google. |
| A few prices for a few dates | google.com/travel/hotels in your browser | Free. Note the dates, guests, currency and country with every price. |

Our guide [Google Hotels API: how to get hotel prices as JSON](google-hotels-api) covers each API in more detail, with a sample Places request.

## Keep prices comparable

A hotel price belongs to one check-in date, one check-out date, a number of adults, a currency and a market country. Change any of them and the price changes. Whatever the source, store all five with each price, plus the time you read it.

## FAQ

**Can I scrape Google Hotels with Python?**
We do not publish code for it. Google's terms limit automated access, so read them, and get advice if your business would depend on it. The APIs above are the documented routes.

**Is there an official Google Hotels API for prices?**
Not for reading them. Google's hotel APIs are for hotels and booking sites that send their own prices to Google.

**Can I track one hotel's price for free?**
Yes. Google Hotels has its own price tracking toggle. See [how to track hotel prices on Google Hotels](track-hotel-prices-google-hotels).

## Related guides

- [Google Hotels API: the options for hotel prices as JSON](google-hotels-api)
- [How to track hotel prices on Google Hotels](track-hotel-prices-google-hotels)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Can I scrape Google Hotels with Python?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We do not publish code for it. Google's terms limit automated access, so read them, and get advice if your business would depend on it. The APIs above are the documented routes."
      }
    },
    {
      "@type": "Question",
      "name": "Is there an official Google Hotels API for prices?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not for reading them. Google's hotel APIs are for hotels and booking sites that send their own prices to Google."
      }
    },
    {
      "@type": "Question",
      "name": "Can I track one hotel's price for free?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Google Hotels has its own price tracking toggle. See how to track hotel prices on Google Hotels."
      }
    }
  ]
}
</script>

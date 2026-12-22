---
title: "Free Hotel Rate Shopper for Small Hotels: Daily Compset Rates"
description: "A free or near-free hotel rate shopper for independent hotels: shop 5-10 competitors daily for fixed stay dates, get every OTA price in a sheet, with a pivot."
---

# A free hotel rate shopper for small hotels

A small hotel can rate shop for free on Google Hotels, which shows each competitor's price on every booking site for the dates you set. Check five to ten competitors for fixed stay dates, save one row per hotel, per site, per day in a sheet, and a pivot of your rate against the compset median answers the daily question: am I priced above or below my market for this night? By hand it costs nothing; automated with the script below it costs a few dollars a month. This page covers the manual route, a vendor's free plan, your own free script, a hosted daily shop with the pivot, and when a paid revenue management system (RMS) is worth the money.

Data Gleaner publishes this page and does not offer a Google Hotels scraper at present.

## What a rate shop has to do

A rate shop answers one question, repeatedly: for the same night, same length of stay and same number of guests, what do my competitors charge, and where do I sit? The details that make the answer usable:

- **A fixed compset.** Keep it small and deliberate. The [PriceLabs guide to rate shopping](https://hotels.pricelabs.co/blog/hotel-rate-shopping-tool/), for example, recommends keeping the comp set between 5 and 15 hotels. Choosing by location, star class and guest type matters more than choosing many.
- **Fixed stay dates.** A price is only comparable if the check-in date, check-out date and number of adults are identical for every hotel. Choose the nights you want to watch (next Friday, the next holiday weekend, 30 and 60 days out) and keep them stable.
- **Every channel, not one.** The same hotel can be cheapest on one booking site and dearer on another. A single-channel view can mislead. (The PriceLabs page describes its Hotel Rate Shopper as powered by publicly available data from Booking.com.)
- **A history.** One day's snapshot says little. Prices saved every day show when competitors move and how fast.

## Free option 1: do it by hand on Google Hotels

For two or three competitors and a weekly check, a manual look costs nothing:

1. Open [google.com/travel/hotels](https://www.google.com/travel/hotels) and search for a competitor by name.
2. Set the check-in and check-out dates and the number of guests, and open the hotel's prices to see which booking sites list it and at what price.
3. Type the numbers into a sheet with the date you looked, the stay date, the hotel and the site.

It teaches you your market. It stops working at about five hotels, three stay dates and daily checks, because that is 15 lookups a day with copy and paste errors. If you only want a notification when one hotel's price changes, Google Hotels has a price tracking toggle; see [track hotel prices on Google Hotels](track-hotel-prices-google-hotels). It alerts you to a change on one set of dates, but it does not build a compset history for you.

## Free option 2: a vendor's free plan

Some rate-shopping vendors have a free tier. Hotel Price Reporter [announced a free plan](https://hospitalitynet.org/news/4083102.html) that covers 3 hotels and 180 days of data; the announcement dates from 2017, so check its current terms before you rely on it. Three hotels is your own property plus two competitors, which is too small for a real compset, but it is a quick way to see what a hosted rate shop looks like. Most other vendors offer a time-limited trial rather than a free plan, after which they charge a monthly fee.

## Free option 3: your own script

The prices on Google Hotels come from internal calls that you can make with plain HTTP in Python, with no browser. The full working code, and its honest limits (an undocumented endpoint, possible blocks from cloud IPs, consent pages), are in [scrape Google Hotels with Python](scrape-google-hotels-python). That guide prices one hotel across several dates, so a compset shop is a loop over your hotels as well as your stay dates. You own the code and pay nothing, and you also own the fixing when the endpoint changes. For a small hotel team that is the real cost, so read that guide's limits before you commit.

## Option 4: a hosted Google Hotels scraper

Data Gleaner does not offer a Google Hotels scraper at present, so this page gives no price or code for one.

### Step 4: the pivot, my rate against the compset median

Load `rates.csv` and look at the latest day. For each stay date you want three numbers: your lowest rate, the median of your competitors' lowest rates, and the gap between them.

In pandas, which also makes a good daily check:

```python
# pip install pandas
import pandas as pd

df = pd.read_csv("rates.csv", parse_dates=["scraped_on", "stay_date"])
df = df[df["price_per_night"].notna()]
latest = df[df["scraped_on"] == df["scraped_on"].max()]

# lowest price per hotel across all booking sites
low = latest.groupby(["stay_date", "hotel", "is_mine"], as_index=False)["price_per_night"].min()

mine = low[low["is_mine"]].set_index("stay_date")["price_per_night"].rename("my_rate")
comp = (low[~low["is_mine"]].groupby("stay_date")["price_per_night"]
        .agg(compset_median="median", compset_min="min", compset_max="max"))

pivot = comp.join(mine)
pivot["vs_median_pct"] = (pivot["my_rate"] / pivot["compset_median"] - 1) * 100
print(pivot.round(1))
```

In a spreadsheet, build a pivot table from the same columns: rows `stay_date`, columns `hotel`, values the minimum of `price_per_night`, filtered to the latest `scraped_on`. Beside it, add `=MEDIAN(...)` over the competitor columns for the compset median, your own column as `my rate`, and `=my_rate/median-1` for the gap. A second pivot with `scraped_on` on the rows, filtered to one stay date, gives you the history: how each hotel's price for that night moved from day to day.

Read the result with care. The gap says you are above or below the median, not that you are wrong. A hotel with a sea view may rightly sit above a median of simpler rooms. Use the gap as a prompt to ask why, not as an instruction.

## When a paid RMS is worth it

A rate shop shows prices. It does not tell you what to do with them. A paid revenue management system or rate shopping product is worth considering when:

- **You need a much larger market view.** PriceLabs states its Hotel Rate Shopper can monitor up to 350 nearby properties. A daily sheet of ten hotels is a different tool.
- **You want recommendations, not a table.** A paid system can combine your own booking pace and demand with competitor prices and suggest a rate. A sheet does none of that.
- **You need to push rates to your PMS or channel manager.** A script that reads prices does not write them back.
- **You need room-level comparison.** This guide's data is the lowest price per hotel and each booking site's price shown on Google Hotels. It is not matched room type by room type.

A sheet and a daily script are enough when you are a small property, set rates yourself, have a small comp set and want a market view for a few dollars. A fair test for buying a tool: if a better price on the nights you most often get wrong would pay for it several times over, buy it. If you cannot name those nights yet, run the sheet for a month first and you will find them. Paid products vary in price and trials, so check each vendor's current pricing page; the PriceLabs page referenced here mentions a 30-day free trial and does not list plan prices.

## Limits of this method

- **Public prices only.** You see what Google Hotels shows a guest for those dates and that market, not corporate rates or member-only rates.
- **Market and currency matter.** Providers and deals can differ by market, so fix `countryCode` and `currency` and do not change them mid-series.
- **The lowest price is not always your comparable room.** It is the lowest the listing shows for your dates and guests, not necessarily the same room type as yours.
- **Dates must be in the future.** The Actor takes dates from today onwards, with check-out after check-in. Past nights cannot be re-shopped, so you only have the history you saved.
- **Terms of use.** Google's terms limit automated access and each booking site has its own terms. Keep the volume low, as a daily shop of a handful of hotels is, and read the terms for your own use.

## FAQ

**What is a free hotel rate shopper for small hotels?**
It is any way of collecting competitors' room prices for fixed dates without a software subscription. The simplest is checking Google Hotels by hand and typing prices into a sheet. A step up is a short script or a pay-per-result scraper that fills the sheet for you every day. Free options stop where the manual work becomes too much, so decide how many hotels and dates you need to watch before you choose.

**How many competitors should be in my compset?**
Five to ten, picked by location, star class and the guests you compete for. The PriceLabs guide to rate shopping recommends a set of 5 to 15 hotels, and bigger sets mostly add hotels that are not your real competitors. More hotels also raise the cost of a scraper, which charges per hotel result.


**Can I see every OTA's price, not just the lowest?**
Yes. With details on, which is the default, each hotel record has an `offers` list with the provider, price per night, total price and link for every booking site Google Hotels lists for that hotel in your market. The script above stores one row per site so you can compare channels.

**How do I compare my rate with the compset median?**
Take the lowest price for each hotel on each stay date, then the median of your competitors' values, and compare it with yours. The pandas snippet and the spreadsheet recipe above both do this, and the percentage gap shows how far above or below the market you are.

**Is a free rate shopper enough, or do I need an RMS?**
For a small property that sets its own rates, a daily sheet is often enough to see the market. You need an RMS when you want pricing recommendations based on your own pace and demand, rate pushes to your systems, or a much larger compset with room-level comparison. Run the sheet for a month first: it shows which decisions you actually get wrong.

## Related guides

- [Track hotel prices on Google Hotels](track-hotel-prices-google-hotels): the free alert toggle, its limits, and tracking at scale.
- [Hotel price comparison API](hotel-price-comparison-api): compare booking sites' prices for the same hotel as data.
- [Scrape Google Hotels with Python](scrape-google-hotels-python): the plain-HTTP script behind the free route.

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is a free hotel rate shopper for small hotels?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "It is any way of collecting competitors' room prices for fixed dates without a software subscription. The simplest is checking Google Hotels by hand and typing prices into a sheet. A step up is a short script or a pay-per-result scraper that fills the sheet for you every day. Free options stop where the manual work becomes too much, so decide how many hotels and dates you need to watch before you choose."
      }
    },
    {
      "@type": "Question",
      "name": "How many competitors should be in my compset?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Five to ten, picked by location, star class and the guests you compete for. The PriceLabs guide to rate shopping recommends a set of 5 to 15 hotels, and bigger sets mostly add hotels that are not your real competitors. More hotels also raise the cost of a scraper, which charges per hotel result."
      }
    },
    {
      "@type": "Question",
      "name": "Can I see every OTA's price, not just the lowest?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. With details on, which is the default, each hotel record has an offers list with the provider, price per night, total price and link for every booking site Google Hotels lists for that hotel in your market. The script above stores one row per site so you can compare channels."
      }
    },
    {
      "@type": "Question",
      "name": "How do I compare my rate with the compset median?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Take the lowest price for each hotel on each stay date, then the median of your competitors' values, and compare it with yours. The pandas snippet and the spreadsheet recipe above both do this, and the percentage gap shows how far above or below the market you are."
      }
    },
    {
      "@type": "Question",
      "name": "Is a free rate shopper enough, or do I need an RMS?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "For a small property that sets its own rates, a daily sheet is often enough to see the market. You need an RMS when you want pricing recommendations based on your own pace and demand, rate pushes to your systems, or a much larger compset with room-level comparison. Run the sheet for a month first: it shows which decisions you actually get wrong."
      }
    }
  ]
}
</script>

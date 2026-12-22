---
title: "Job Listings Scraper API: Greenhouse, Lever, Workday, SEEK"
description: "A job listings scraper API, compared: free ATS feeds (Greenhouse, Lever, Ashby), official job APIs, and pay-per-job scrapers for career sites and SEEK."
---

# Job listings scraper API: where to get job postings as JSON

To get job listings through an API, start with the source. Most companies post their jobs through an applicant tracking system (ATS) such as Greenhouse, Lever, Ashby or Workday, and several of those publish a free, public JSON feed of every open job. For job boards, use an official API where one exists (Adzuna, USAJOBS). A scraper API is worth paying for when you need many companies or several ATSes in one format, or a board with no public search API, such as SEEK in Australia and New Zealand.

This page covers the free options first, with code, then the two job scrapers we publish on the Apify Store.

## Option 1: the ATS's own public job feed (free)

Companies on these systems publish their open jobs at a public URL that needs no key and no login. You need the company's board name, which is the last part of its careers URL (`stripe` in `boards.greenhouse.io/stripe`).

| ATS | Public endpoint | Notes |
|---|---|---|
| Greenhouse | `https://boards-api.greenhouse.io/v1/boards/<board>/jobs?content=true` | `content=true` adds the description |
| Lever | `https://api.lever.co/v0/postings/<company>?mode=json` | EU-hosted boards use `api.eu.lever.co` |
| Ashby | `https://api.ashbyhq.com/posting-api/job-board/<board>?includeCompensation=true` | Includes pay ranges the company publishes |

A complete example for one Greenhouse board, using only `requests`:

```python
# pip install requests
import requests

board = "stripe"
url = f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs"
jobs = requests.get(url, params={"content": "true"}, timeout=30).json()["jobs"]

for job in jobs:
    location = (job.get("location") or {}).get("name", "")
    print(job["title"], "|", location, "|", job["absolute_url"])
```

- **Good for:** a handful of companies on one ATS. It is free, fast and the data comes straight from the employer.
- **Caveats:** every ATS returns a different shape, so tracking companies across Greenhouse, Lever, Ashby and Workday means writing and maintaining one parser per system. Workday, SmartRecruiters, Workable and others each need their own approach. You also have to find the right board name for every company yourself, and there is no search across companies: you can only ask "what is open at company X".

## Option 2: an official job search API (free or paid)

Some job boards and aggregators offer a real search API:

- **Adzuna** has a developer API with a free key that searches its job index by keyword and location in a number of countries, Australia included.
- **USAJOBS** has a free API (key required) for US federal government jobs.
- **Commercial job data providers** sell large historical and live job datasets through an API, usually on a subscription.

Two of the biggest boards are not on this list on purpose. LinkedIn's job APIs are for approved partners who post jobs, not for searching listings. SEEK's developer platform is built for hirers and recruitment software that post and manage ads, not for searching SEEK's listings.

- **Good for:** keyword search across many employers without building anything.
- **Caveats:** an aggregator's index is not the employer's full list, fields like salary and full descriptions vary, and free tiers have rate limits. Read each API's terms on storing and republishing the data.

## Option 3: open-source scraping libraries (free, self-run)

Open-source Python libraries such as JobSpy collect listings from several large job boards into one table. They cost nothing, but you run and maintain them, they break when a site changes its pages, and the sites' terms of service and rate limits are yours to respect.

## Option 4: a hosted job scraper API (pay per job)

Data Gleaner does not offer a job scraper at present, so this page gives no price or code for one. Hosted job scrapers from other publishers are listed on the Apify Store.

## Who uses job listing data, and for what

- **Job boards and niche aggregators** that need fresh listings from many employers in one format.
- **Recruiters and sales teams** watching which companies are hiring for a role, as a hiring signal for outreach.
- **Salary research**, from the jobs that publish pay ranges.
- **Labour-market and skills analysis**: job counts by company, department, location, category or ATS, tracked over time with a scheduled daily run.
- **AI agents** that answer "who is hiring for X" with live data instead of a stale index.

## Which option should you use?

| You want | Use |
|---|---|
| Open jobs at a few companies on one ATS | That ATS's public feed (Option 1) |
| Keyword search across employers in a country an aggregator covers | An official job search API such as Adzuna (Option 2) |
| Many companies across several ATSes, in one format, with salary where published | A hosted job scraper |
| "Which companies are hiring for this title?" across thousands of boards | A hosted job scraper |
| Australian or New Zealand jobs from SEEK | A hosted SEEK scraper |

## FAQ

**Is there a free job postings API?**
Yes, several. Greenhouse, Lever and Ashby publish free, public JSON feeds of each company's open jobs, with no key needed. Adzuna and USAJOBS offer free search APIs with a key. The trade-off is that each one covers only its own jobs and returns its own format.

**Is there a LinkedIn or Indeed job postings API?**
Not for general job search. LinkedIn's job APIs are for approved partners posting jobs, and Indeed's current APIs are for employers and ATS partners posting jobs and handling applications, not for searching its listings. For employer jobs, the employer's own ATS feed is often the better source, since it is where the job was posted in the first place.

**Is there a SEEK job search API?**
SEEK's developer platform is for posting and managing ads, not searching them. A SEEK scraper reads the public search results and returns them as JSON, with no SEEK account needed.

**Is it legal to scrape job postings?**
Job postings are published for anyone to read, and reading them is widely done, but the rules depend on where you are, the site's terms and what you do with the data. Postings can name recruiters or hiring managers, so if you store or contact people from this data, data-protection and anti-spam rules apply to you. Keep request rates modest.

**How do I scrape job postings with Python?**
For one company, call its ATS feed with `requests`, as in the Greenhouse example above. For many companies or several ATSes, call a hosted scraper through the `apify-client` package, as in the quick start.

## Related

- [Contact and lead scrapers](contact-and-lead-scrapers): turn a list of hiring companies into contact details.
- [SEEK jobs API](guides/seek-jobs-api): get SEEK Australia and New Zealand job ads as JSON.
- [Web content scrapers](web-content-scrapers)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is there a free job postings API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, several. Greenhouse, Lever and Ashby publish free, public JSON feeds of each company's open jobs, with no key needed. Adzuna and USAJOBS offer free search APIs with a key. The trade-off is that each one covers only its own jobs and returns its own format."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a LinkedIn or Indeed job postings API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not for general job search. LinkedIn's job APIs are for approved partners posting jobs, and Indeed's current APIs are for employers and ATS partners posting jobs and handling applications, not for searching its listings. For employer jobs, the employer's own ATS feed is often the better source, since it is where the job was posted in the first place."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a SEEK job search API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "SEEK's developer platform is for posting and managing ads, not searching them. A SEEK scraper reads the public search results and returns them as JSON, with no SEEK account needed."
      }
    },
    {
      "@type": "Question",
      "name": "Is it legal to scrape job postings?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Job postings are published for anyone to read, and reading them is widely done, but the rules depend on where you are, the site's terms and what you do with the data. Postings can name recruiters or hiring managers, so if you store or contact people from this data, data-protection and anti-spam rules apply to you. Keep request rates modest."
      }
    },
    {
      "@type": "Question",
      "name": "How do I scrape job postings with Python?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "For one company, call its ATS feed with requests, as in the Greenhouse example above. For many companies or several ATSes, call a hosted scraper through the apify-client package, as in the quick start."
      }
    }
  ]
}
</script>

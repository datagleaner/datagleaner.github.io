---
title: "Bilibili Danmaku Files: Read the XML and Convert to ASS"
description: "What a Bilibili danmaku XML file contains, how to turn it into a CSV with Python and into ASS subtitles, and why this page no longer has download code."
---

# Bilibili danmaku files: read the XML and convert to ASS

**The api.bilibili.com robots.txt disallows general crawlers (checked 25 December 2026). Data Gleaner does not offer a scraper for it. Ask Bilibili for permission or use its [official open platform](https://openhome.bilibili.com/).** This page used to carry code that downloaded danmaku and comments; we removed it. What follows works on a danmaku XML file you already have, on your own computer, with no request to Bilibili.

## What the file contains

Danmaku (弹幕) are the bullet comments that fly across a Bilibili video. In the XML, each one is a `<d>` element:

```xml
<d p="0.00000,5,25,15138834,1587615763,0,9eeacb3b,31705576815722501,10">注意：此视频为B站已知最古老的视频</d>
```

| Position in `p` | Meaning |
|---|---|
| 0 | Time in the video, seconds |
| 1 | Mode: 1 scrolling, 4 bottom, 5 top, 6 reverse, 7 positioned, 8 code |
| 2 | Font size |
| 3 | Color as a decimal RGB integer (16777215 is white) |
| 4 | Send time, Unix timestamp |
| 5 | Pool |
| 6 | Sender hash (a hash of the user id, not the id itself) |
| 7 | Danmaku id |

Newer files carry a ninth field (a weight).

## Turn it into a CSV

```python
import csv
import sys
import xml.etree.ElementTree as ET

src, dst = sys.argv[1], sys.argv[2]
with open(dst, "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.writer(fh)
    w.writerow(["seconds", "mode", "color", "sent_at", "text"])
    for d in ET.parse(src).getroot().iter("d"):
        p = d.get("p").split(",")
        w.writerow([float(p[0]), int(p[1]), f"#{int(p[3]):06x}", int(p[4]), d.text or ""])
```

Save it as `danmaku_csv.py` and run `python danmaku_csv.py input.xml output.csv`. If the parser complains, strip characters below code point 32 (except tab and newlines) first: some danmaku contain control characters that XML forbids. The script leaves the sender hash out on purpose.

## Export to ASS subtitles

To watch the danmaku over a video in mpv, VLC or any player that reads ASS subtitles:

```bash
pip install biliass
biliass input.xml -s 1920x1080 -o output.ass
```

`-s` is the video size in pixels. The older `danmaku2ass` script does the same job. Name the `.ass` file like the video and most players load it automatically.

## Comments under the video

Comments (评论) come from `api.bilibili.com`, so the robots.txt rule at the top applies. We give no code for them. For a few videos, read them on the page; for more, ask Bilibili.

Comment authors are real users. Follow Bilibili's terms and the privacy law that applies to you. This page is not legal advice.

## FAQ

**How do I convert Bilibili danmaku XML to ASS?** Install `biliass` with pip and run `biliass input.xml -s 1920x1080 -o output.ass`, matching `-s` to the video's resolution.

**Can I download Bilibili comments with a script?** The host that serves them disallows general crawlers in its robots.txt (checked 25 December 2026). Ask Bilibili for permission first.

**Does the danmaku XML include who sent each message?** It includes a hash of the sender's user id (field 6 of `p`), not the user id or name.

## Related

- [Weibo, Bilibili and Xiaohongshu data: the official routes compared](../chinese-social-media-scrapers)
- [Bilibili API in Python](bilibili-api-python)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How do I convert Bilibili danmaku XML to ASS?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Install biliass with pip and run biliass input.xml -s 1920x1080 -o output.ass, matching -s to the video's resolution."
      }
    },
    {
      "@type": "Question",
      "name": "Can I download Bilibili comments with a script?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The host that serves them disallows general crawlers in its robots.txt (checked 25 December 2026). Ask Bilibili for permission first."
      }
    },
    {
      "@type": "Question",
      "name": "Does the danmaku XML include who sent each message?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "It includes a hash of the sender's user id (field 6 of p), not the user id or name."
      }
    }
  ]
}
</script>

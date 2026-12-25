---
title: "B站视频数据：播放量、点赞、投币怎么合规获取"
description: "api.bilibili.com 的 robots.txt 不允许通用爬虫访问。本文说明 B站视频数据的官方途径，以及少量视频怎么手工记录成表格。"
lang: zh-CN
---

# B站视频数据：播放量、点赞和投币怎么获取

**api.bilibili.com 的 robots.txt 不允许通用爬虫访问（2026 年 12 月 25 日查看）。Data Gleaner 不提供针对它的爬虫。请向 B站申请许可，或使用 B站官方开放平台。** 本页原来有调用这些接口的代码，现已删除。

B站没有公开的、有文档的视频数据读取 API。网上教程里说的"B站 API"，是网站自己使用的 `api.bilibili.com` 接口。这个域名的 robots.txt 写的是 `User-agent: *` 和 `Disallow: /`。

## 可以走的途径

- **官方开放平台。** [openhome.bilibili.com](https://openhome.bilibili.com/) 面向通过审核的应用，能读取哪些数据以平台当前文档为准。
- **向 B站申请许可。** 说明要哪些数据、数量多少、用途是什么。
- **手工记录。** 视频不多时，在浏览器里打开视频页，把数字抄进表格。

## 手工记录用的表格

| 列 | 说明 |
|---|---|
| bvid | 视频链接里以 BV 开头的那一串 |
| title、author | 标题和 UP 主 |
| plays、likes、coins、favorites、shares | 视频页上显示的数字；"1.7万"要换算成 17000 |
| published | 发布日期 |
| checked_on | 你查看的日期，数字会变，所以要记下来 |

存成 CSV 时用 `utf-8-sig` 编码，Excel 直接打开中文不会乱码。

## FAQ

**B站视频数据有官方 API 吗？**
没有公开的、有文档的读取接口。B站有面向通过审核的应用的开放平台。

**用社区库 bilibili-api-python 可以吗？**
它调用的是同一批网站接口，robots.txt 的限制同样适用，装了库并不等于得到许可。

**爬 B站数据合法吗？**
取决于你所在的地区和用途。请先阅读 B站的用户协议并取得许可。本文不构成法律意见。

## 相关文章

- [B站弹幕文件：解析 XML，转成 ASS 字幕](bilibili-danmaku-scraper-zh)
- [Bilibili API in Python（英文）](bilibili-api-python)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "B站视频数据有官方 API 吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "没有公开的、有文档的读取接口。B站有面向通过审核的应用的开放平台。"
      }
    },
    {
      "@type": "Question",
      "name": "用社区库 bilibili-api-python 可以吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "它调用的是同一批网站接口，robots.txt 的限制同样适用，装了库并不等于得到许可。"
      }
    },
    {
      "@type": "Question",
      "name": "爬 B站数据合法吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "取决于你所在的地区和用途。请先阅读 B站的用户协议并取得许可。本文不构成法律意见。"
      }
    }
  ]
}
</script>

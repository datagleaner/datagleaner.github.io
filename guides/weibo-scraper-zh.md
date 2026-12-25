---
title: "微博数据怎么获取：微博开放平台 API 与 Python 示例"
description: "m.weibo.cn 的 robots.txt 不允许通用爬虫访问。本文说明微博开放平台官方 API 的申请流程、能拿到什么数据，并附 Python 调用示例。"
lang: zh-CN
---

# 微博数据怎么获取：官方 API 与 Python 示例

**m.weibo.cn 的 robots.txt 不允许通用爬虫访问（2026 年 12 月 25 日查看）。Data Gleaner 不提供针对它的爬虫。请向微博申请许可，或使用微博官方 API。** 本页原来有请求该接口的代码，现已删除。

## 微博开放平台官方 API

微博开放平台（[open.weibo.com](https://open.weibo.com)）提供 OAuth 2.0 授权的 REST API。流程是：注册开发者、创建应用、通过审核拿到 App Key 和 App Secret，再让用户授权得到 access_token。

拿到 token 后，用 `requests` 调用：

```python
import requests

ACCESS_TOKEN = "OAuth 流程得到的 token"
r = requests.get(
    "https://api.weibo.com/2/users/show.json",
    params={"access_token": ACCESS_TOKEN, "screen_name": "some_user"},
    timeout=20,
)
print(r.json())
```

普通开发者的接口主要用于读写**授权用户自己**的内容。按关键词全站搜索、读取任意用户的历史微博，需要另外向微博申请更高权限。具体以开放平台当前文档为准。

## 官方 API 不够用时

- **申请更高权限或书面许可。** 说明要哪些数据、数量多少、用途是什么。
- **手工查看。** 只关注几个关键词时，在浏览器里搜索，把重要的帖子记进表格。

GitHub 上的开源微博爬虫大多读取网站自己的接口，不少还要用登录账号，我们不推荐。

## 合规提醒

微博帖子和用户资料属于个人信息。分析或存储时，你需要有合法依据，并遵守微博的用户协议、《个人信息保护法》以及其他适用的法律。本文不构成法律意见。

## 常见问题

**微博有免费的 API 吗？**
有。开放平台的基础接口免费，但要通过开发者认证，数据范围主要是授权用户自己的内容。

**能用官方 API 按关键词搜索全站微博吗？**
普通应用不能，需要向微博申请更高权限。

**可以直接请求 m.weibo.cn 吗？**
它的 robots.txt 不允许通用爬虫访问（2026 年 12 月 25 日查看）。请先取得微博的许可。

## 相关指南

- [Weibo API in Python（英文）](weibo-api-python)
- [微信公众号文章](wechat-official-account-articles-scraper)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "微博有免费的 API 吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "有。开放平台的基础接口免费，但要通过开发者认证，数据范围主要是授权用户自己的内容。"
      }
    },
    {
      "@type": "Question",
      "name": "能用官方 API 按关键词搜索全站微博吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "普通应用不能，需要向微博申请更高权限。"
      }
    },
    {
      "@type": "Question",
      "name": "可以直接请求 m.weibo.cn 吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "它的 robots.txt 不允许通用爬虫访问（2026 年 12 月 25 日查看）。请先取得微博的许可。"
      }
    }
  ]
}
</script>

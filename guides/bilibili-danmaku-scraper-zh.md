---
title: "B站弹幕文件：用 Python 解析 XML，转成 CSV 和 ASS 字幕"
description: "已有的 B站弹幕 XML 怎么用：p 属性各字段的含义，用 Python 解析成 CSV，再用 danmaku2ass 转成 ASS 字幕。本页不提供抓取代码。"
lang: zh-CN
---

# B站弹幕文件：解析 XML，转成 CSV 和 ASS

**api.bilibili.com 的 robots.txt 不允许通用爬虫访问（2026 年 12 月 25 日查看）。Data Gleaner 不提供针对它的爬虫。请向 B站申请许可，或使用 B站官方开放平台（[openhome.bilibili.com](https://openhome.bilibili.com/)）。** 本页原来有抓取弹幕和评论的代码，现已删除。下面只讲怎么处理你已经有的弹幕 XML 文件，全部在本地运行，不访问 B站。

## 把 XML 解析成 CSV

```python
import csv
import sys
import xml.etree.ElementTree as ET

src, dst = sys.argv[1], sys.argv[2]
rows = []
for d in ET.parse(src).getroot().iter("d"):
    f = d.get("p").split(",")
    rows.append({
        "time_in_video": float(f[0]),
        "mode": int(f[1]),
        "font_size": int(f[2]),
        "color": f"#{int(f[3]):06x}",
        "sent_at": int(f[4]),
        "text": d.text or "",
    })

rows.sort(key=lambda x: x["time_in_video"])
with open(dst, "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.DictWriter(fh, fieldnames=["time_in_video", "mode", "font_size", "color", "sent_at", "text"])
    w.writeheader()
    w.writerows(rows)
print(len(rows), "条弹幕")
```

保存为 `danmaku_csv.py`，运行 `python danmaku_csv.py input.xml output.csv`。CSV 用 `utf-8-sig` 编码，Excel 直接打开不会乱码。脚本没有导出发送者哈希，做统计一般用不到。

### `p` 属性各字段的含义

每条弹幕是一个 `<d p="...">文本</d>` 元素，`p` 用逗号分段：

| 位置 | 含义 |
|---|---|
| 0 | 弹幕出现在视频中的时间（秒） |
| 1 | 类型：1-3 滚动，4 底部，5 顶部，6 逆向，7 高级，8 代码 |
| 2 | 字号（25 为标准） |
| 3 | 颜色，十进制 RGB |
| 4 | 发送时间，Unix 时间戳 |
| 5 | 弹幕池（0 普通，1 字幕，2 特殊） |
| 6 | 发送者 UID 的哈希，不是 UID 本身 |
| 7 | 弹幕 ID |
| 8 | 屏蔽等级（较新的文件才有） |

不要用哈希反查用户，这等于把匿名弹幕和具体的人关联起来。

## 把 XML 转成 ASS 字幕

开源的 [danmaku2ass](https://github.com/m13253/danmaku2ass) 是一个单文件 Python 脚本：

```bash
python danmaku2ass.py -s 1920x1080 -o output.ass input.xml
```

`-s` 是视频分辨率，`-o` 是输出文件，其他参数以项目 README 为准。把 `.ass` 和视频放在同一个文件夹、改成同名，播放器一般会自动加载。

## 常见问题

**B站弹幕和评论有官方接口吗？** 没有公开的、有文档的读取接口。需要数据请向 B站申请许可，或看开放平台对通过审核的应用提供什么。

**弹幕能看到是谁发的吗？** XML 里只有发送者 UID 的哈希，不是 UID 本身。

**收集弹幕和评论合法吗？** 取决于所在地区和用途。作者是真实用户，在中国《个人信息保护法》和欧盟 GDPR 下都可能属于个人信息。本文不构成法律意见。

## 相关文章

- [Bilibili danmaku files（英文）](scrape-bilibili-comments-danmaku)
- [Bilibili API in Python（英文）](bilibili-api-python)

<!-- jsonld:auto -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "B站弹幕和评论有官方接口吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "没有公开的、有文档的读取接口。需要数据请向 B站申请许可，或看开放平台对通过审核的应用提供什么。"
      }
    },
    {
      "@type": "Question",
      "name": "弹幕能看到是谁发的吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "XML 里只有发送者 UID 的哈希，不是 UID 本身。"
      }
    },
    {
      "@type": "Question",
      "name": "收集弹幕和评论合法吗？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "取决于所在地区和用途。作者是真实用户，在中国《个人信息保护法》和欧盟 GDPR 下都可能属于个人信息。本文不构成法律意见。"
      }
    }
  ]
}
</script>

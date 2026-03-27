---
"web": patch
---

Reaction handlers now send custom emoji using Telegram HTML `<tg-emoji>` with `parse_mode: "HTML"` (Premium bot owner). Standard emoji reactions are HTML-escaped for safe names.

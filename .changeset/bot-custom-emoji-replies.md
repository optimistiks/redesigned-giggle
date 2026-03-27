---
"web": patch
---

Reaction handlers resolve base emoji for `<tg-emoji>` via `getCustomEmojiStickers` (`Sticker.emoji`), then send HTML messages (`parse_mode: "HTML"`; Premium bot owner). Standard emoji reactions are HTML-escaped for safe names.

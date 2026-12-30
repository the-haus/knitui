---
"@knitui/carousel": patch
---

Web: letting go of a dragged slide no longer presses it.

- `Carousel` in its default (transform) mode and `SwipeDeck`: the browser's `click` after a mouse drag is swallowed, so dragging a card that is a link no longer opens it. A plain click, touch, Enter and screen reader presses are unchanged.
- `SwipeDeck`: the top card shows the `grabbing` cursor while a mouse drags it, and a press on an image in it no longer starts the browser's own image drag.

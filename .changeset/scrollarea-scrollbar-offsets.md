---
"@knitui/components": minor
---

ScrollArea: control where the scrollbars sit.

- `scrollbarInsets` sets where each scrollbar track starts and stops (`top`/`bottom` for the vertical bar, `left`/`right` for the horizontal bar, or one number for every edge), e.g. to keep the bar below a sticky header. Only the scrollbar moves; the content and scroll range are unchanged.
- `scrollbarEdgeOffset` moves each bar in from the edge it runs along (`y` = vertical bar from the right, `x` = horizontal bar from the bottom). The corner and the `offsetScrollbars` gutter follow.

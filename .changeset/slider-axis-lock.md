---
"@knitui/hooks": minor
"@knitui/components": patch
---

`useMove` takes an `axis` handler option. On native, an axis-locked drag waits until it knows its direction: along the track it scrubs, across it changes nothing and gives the touch to the scroll view around it, and a touch that never moves sets the value where it landed. `Slider` and `RangeSlider` lock to their orientation, so scrolling a list of sliders no longer nudges the one the thumb lands on.

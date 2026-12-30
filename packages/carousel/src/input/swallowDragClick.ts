/**
 * Swallow the `click` a browser fires after a mouse drag. Call it on release.
 *
 * A mouse release is followed by a `click` on whatever holds both ends of the
 * press, however far the pointer travelled between them. A dragged slide moves
 * WITH the pointer, so both ends are the same card, and letting go of it opened
 * that card.
 *
 * Heard on the window in the capture phase, so it runs before a slide's own
 * handlers and before React's root, wherever that is mounted. It waits for one
 * click only, and the next press calls it off: a drag that ended without a
 * click (let go outside the window) must not cost the reader a real one. A
 * click with no pointer behind it (`detail` 0: Enter on a link, a screen
 * reader, `el.click()`) always passes.
 *
 * Web only: called from the `.web` hooks.
 */
export function swallowDragClick(): void {
  const stop = () => {
    window.removeEventListener("click", onClick, true);
    window.removeEventListener("pointerdown", stop, true);
  };
  const onClick = (e: MouseEvent) => {
    if (e.detail === 0) return;
    stop();
    e.preventDefault();
    e.stopPropagation();
  };
  window.addEventListener("click", onClick, true);
  window.addEventListener("pointerdown", stop, true);
}

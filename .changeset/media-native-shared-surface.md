---
"@knitui/media": patch
---

Native fixes for the one shared video surface.

- iOS: the app crashed when the last playing player went away ("Attempt to unmount a view which is mounted inside a different view"). On native the provider now keeps its surfaces mounted for its whole life, and an idle one waits out of sight. The web still renders nothing while no player is active, so server rendering is unchanged.
- Android: the shared video renders on a `TextureView`. A `SurfaceView` flashed black each time the video moved to another player.
- Switching to another video, or changing a player's source, no longer plays the previous video from the start with its sound until the new one has loaded. iOS loads the new video before it swaps it in, and `play()`, `replay()` and seeks used to reach the old one meanwhile. They now wait and apply to the new video once it is in, so a player that resumes from where it left off resumes there too.
- The shared surface no longer shows the previous video's last frame in the next player. It stays transparent from a source change until the new video's first frame, and whatever is under it in the player's frame shows until then.

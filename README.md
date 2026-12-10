<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img alt="Utku Kaan Saçak. Student building a browser, a video player and tools for Claude Code. A timeline shows each project as a clip, from its first commit to its latest push: Arena in late August 2026, X-Player from August to October, X-Player Desktop from September to October, and Taser from November to today." src="assets/header-light.svg" width="100%">
</picture>

### [Taser](https://github.com/UtkukaanSCK/Taser-Browser)

A light, minimal desktop browser for Windows, written in Rust on WebView2 with
only `wry` and `tao`. HTTPS-only, tracking parameters stripped before a page
loads, and Manifest V3 extensions from the Chrome Web Store.

### [X-Player](https://github.com/UtkukaanSCK/X-Player)

An embeddable React video player for MP4, WebM and HLS. It watches whether
playback really advances, retries on its own, and says what is wrong in plain
language. [Try it on a slow connection](https://utkukaansck.github.io/X-Player/).

### [X-Player Desktop](https://github.com/UtkukaanSCK/X-Player-App)

An Electron app that opens any video file with X-Player. An ffprobe and ffmpeg
gateway plays the file as it is, or streams it as HLS on demand.

### [Arena](https://github.com/UtkukaanSCK/Arena)

A Claude Code skill that builds 2 to 4 competing solutions to one spec in
parallel git worktrees, then compares them with real numbers.

<sub>Mostly Rust and TypeScript, with React, Electron, WebView2, ffmpeg and Vite.
The timeline above is drawn by <a href="build/make_header.mjs">build/make_header.mjs</a>.</sub>

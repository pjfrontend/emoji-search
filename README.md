# Emoji Search

A lightweight, browser-based emoji search tool built with TypeScript, React and Vite. It allows users to explore emojis by group, subgroup, and Unicode version, search by keyword, and copy emojis to the clipboard.

## Features

* Keyword search at the top of every page (ranked: exact > prefix > partial matches, multiple words must all match). Press `/` to focus it; the query lives in the URL (`#/?q=cat`) so Back works.
* Browse by version, group and keyword; tap an emoji to see details and copy it.
* Light/dark mode follows your system.

## 🔍 Features

* Browse emojis by group, subgroup, and Unicode version
* Search emojis by keyword
* Copy emojis to the clipboard with a single click
* Responsive and user-friendly interface

## 🚀 Live Demo

Check out the live application here: [https://pjfrontend.github.io/emoji-search/](https://pjfrontend.github.io/emoji-search/)

## 🛠️ Getting Started

### Prerequisites

* [Node.js](https://nodejs.org/) (version 18 or higher)
* npm (or Yarn/pnpm)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/pjfrontend/emoji-search.git
   cd emoji-search
   ```



2. Install dependencies:

   ```bash
   npm install
   ```



3. Start the development server:

   ```bash
   npm run dev
   ```



The application will be available at `http://localhost:3000`.

## 📁 Project Structure

* `src/`: Main source code directory
* `index.html`: Vite entry HTML
* `public/`: Static assets
* `vite.config.ts`: Vite config (build output goes to `docs/` for GitHub Pages)
* `data-extraction/`: Scripts and data related to emoji extraction
* `docs/`: Documentation and additional resources
* `.vscode/`: Visual Studio Code workspace settings

## 🔗 Useful Resources

* [Full Emoji List by Unicode](https://unicode.org/emoji/charts/full-emoji-list.html)
* [Unicode Emoji Data Files](https://unicode.org/Public/emoji/15.1/)

## 🤝 Contributing

Contributions are welcome! Feel free to fork the repository and submit pull requests to enhance the application or fix issues.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

## How emoji are drawn

Some devices can't draw some emoji. Windows has no country-flag glyphs, so 🇦🇬 shows as the letters "AG",
and England/Scotland/Wales show as a plain black flag. Older systems show boxes for newer emoji.

`<Emoji>` (`src/components/Emoji.tsx`) makes sure that never reaches the screen:

1. **Native** – if the device really draws it (`src/emojiSupport.ts` checks via `<canvas>`, per emoji, cached).
2. **Image** – otherwise a [Twemoji](https://github.com/jdecked/twemoji) SVG, trying each CDN in
   `src/emojiImage.ts` in turn. To self-host, copy the SVGs to `public/emoji/` and list `./emoji/` first.
3. **Badge** – if no image loads (offline, blocked), a readable label: `AG`, `GB-ENG`, or the emoji's name.

If canvas is unavailable the detector answers "not supported", so images are used rather than trusting a glyph.
Limitation: a lone pre-Unicode-11 emoji that the emoji font lacks but a text font covers shows as that
monochrome glyph.

## Tests

```bash
pnpm install
pnpm test            # run once
pnpm test:watch
pnpm test:coverage   # fails below 100% statements / branches / functions / lines
pnpm typecheck:test
```

Tests live in `/test` and mirror `/src`. `test/emoji-rendering.test.tsx` renders every emoji on simulated
devices (draws everything, no flags, older OS, no emoji font, no canvas) and asserts nothing is ever shown
as a broken glyph. The simulated device is `test/helpers/fakeEmojiEngine.ts`.

## Search performance

Scoring all emoji takes a few ms; what costs is rebuilding hundreds of tiles. So:

- `SearchBar` shows typed text instantly and updates the URL once typing pauses (`SEARCH_DEBOUNCE_MS`, 150 ms).
  Enter, Escape and the clear button act immediately.
- `SearchResults` renders with `useDeferredValue`; the previous results stay (dimmed) until the new ones are ready.
- `EmojiButton` and `Emoji` are `memo`ised, so tiles present in both old and new results don't re-render.
- `warmEmojiSupport` (called from `src/index.tsx`) checks every emoji in idle time, so the first search for an emoji
  doesn't pay for the device check.

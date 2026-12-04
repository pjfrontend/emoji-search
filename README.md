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

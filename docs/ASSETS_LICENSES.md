# Third-Party & Clean-Room Asset Provenance (`docs/ASSETS_LICENSES.md`)

Per Rule 2 and `DEC-003`, every word list, quote corpus, sound engine, font, icon, and theme palette in FizzType is either original clean-room work or sourced from public-domain / permissively licensed sources compatible with FizzType's **AGPL-3.0** license (no GPL-3.0 code or assets copied from Monkeytype).

| Asset / Path | Source | License | Notes |
|---|---|---|---|
| `client/public/wordlists/english.json`, `english_1k.json`, `english_5k.json` | Curated common English vocabulary (clean-room compilation of standard public-domain English words) | CC0 / Public Domain | Ranked general-usage English words |
| `client/public/wordlists/spanish.json`, `french.json`, `german.json` | Curated common core vocabulary in Spanish, French, and German | CC0 / Public Domain | Standard non-copyrighted basic lexicon |
| `client/public/wordlists/code_*.json` | Language keywords & standard identifiers (`JavaScript`, `TypeScript`, `Python`, `Rust`) | CC0 / Public Domain | Language keywords and standard library identifiers |
| `client/public/quotes/english.json` & `server/src/scripts/seed.ts` | Public-domain literary & historical works (Marcus Aurelius, Jane Austen, Mary Shelley, Abraham Lincoln, Herman Melville, Charles Dickens, Plato, Ralph Waldo Emerson, Edgar Allan Poe, William Shakespeare) | Public Domain | Pre-1928 / expired copyright texts |
| `client/src/services/audio-synth.ts` (Phase 6) | Original Web Audio API procedural synthesis written for FizzType | AGPL-3.0 (Original) | Zero third-party `.mp3`/`.wav` samples |
| `BrandIcon.tsx` & `favicon.svg` | Original geometric SVG mark for FizzType | AGPL-3.0 (Original) | Custom brand artwork |
| FontAwesome Free (`@fortawesome/free-*-svg-icons`) | Fonticons, Inc. | CC BY 4.0 / MIT | Standard npm dependency |
| Google Fonts (`Roboto Mono`, `JetBrains Mono`, `Fira Code`, `Source Code Pro`, `IBM Plex Mono`, `Space Mono`, `Ubuntu Mono`, `Lexend Deca`, `Nunito`, `Inter`) | Google Fonts | SIL Open Font License (OFL 1.1) | Loaded via `fonts.googleapis.com` |
| Theme color palettes (`client/src/shared/themes/`) | Standard color scheme definitions (Solarized, Nord, Dracula, Catppuccin, Monokai, Gruvbox, Tokyo Night, One Dark, and custom FizzType palettes) | MIT / Public color values | Uncopyrightable hex color values documented per theme |

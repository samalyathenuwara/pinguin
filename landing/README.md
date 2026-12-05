# Landing page

Landing page for Pinguin (`index.html`) and the Ask Pinguin chat. Fonts load from Google Fonts.

Chat calls the site server, so open the page from `npm start` (http://localhost:3000) rather than as a file. The page still renders if you open `index.html` directly; the widget then says the server is required. See the root README for `XAI_API_KEY` and the other environment variables.

- Scroll-story layout: pinned chapters (hero, "the night" temperature trace, how it works), then the 60-minute playbook, stats, business model and pilot signup.
- Ask Pinguin is a floating button. It does not replace the scroll story. The panel uses the same palette, Instrument Sans, and the penguin mascot. Nunito stays on the wordmark only.
- Colours live in one `:root` line marked PALETTE at the top of the stylesheet, matching the brand board.
- Demo clinic, names and some numbers are samples and are labelled on the page.

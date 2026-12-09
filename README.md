# QMeo

[日本語](README.ja.md)

QMeo is a small bilingual memo app. Memo content is stored in the browser's IndexedDB and is never sent to a server.

## Development

```sh
npm install
npm run dev
npm test
npm run build
```

GitHub Pages deployment is configured in GitHub Actions. Set the repository's Pages source to **GitHub Actions**.

Use **Display settings** to adjust the interface size and memo-body line spacing; preferences are saved in this browser.

Memo bodies support bold text and heading levels 1–3; the memo title remains separate.

The editor shows the memo's character count. Select part of the memo to count only that part, for example an essay section with a length limit. Line breaks are not counted, and a second figure excludes all spaces.

To keep counting a section while you write, wrap it in marker lines made of `===` (three or more `=`; full-width `＝` also works). Add a target length to the opening marker, such as `=== 400`, and the label shows how many characters remain or how far over you are. A range such as `=== 350-500` (or `350〜500`) means at least 350 and at most 500 characters: the label is grey below the minimum, green within the range and red above the maximum. A marker without a partner counts to the end of the memo.

```text
=== 400
Essay text to count…
===
```

Open **Cheat sheet** above the memo to see this syntax, Markdown-style formatting (`#`, `**bold**`) and keyboard shortcuts.

The app itself is hosted online, but memo data stays in the current browser on the current device. Clearing browser data removes saved memos.

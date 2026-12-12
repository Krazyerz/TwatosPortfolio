# TwatosPortfolio
A stupid portfolio website for a stupid team.

## Files
- `index.html`, `style.css`, `script.js`: the whole site
- `assets/`: favicon, touch icon and link-preview image (made from the formal logo only)

## What it does
- **Terminal** in the hero. Type `help`. Commands include `whoami`, `ls`, `git log`, `team`, `theme`, `replay`, `socials`, `contact`, `tools`, `hope`, `gamble`.
- **Theme toggle** (dark / light), remembered in `localStorage`.
- **Commissions**: "Request a commission" opens a Gmail compose window with a template (what to build, budget, deadline) on desktop, and a normal `mailto:` on phones. "Use your own mail app" is the mailto fallback and "Copy address" copies the email.
- Respects `prefers-reduced-motion`. Works without JS (the theme toggle is hidden then).

## Logos
Only the formal plain "T" logo is used on the site. The informal version contains a copyrighted character, so keep it off the site, favicon and link previews.

## Before deploying
- Make `og:image` in `index.html` an absolute URL (`https://your-domain/assets/og-image.png`) and add `og:url` and `<link rel="canonical">`.
- Optional: self-host the Google Fonts (Archivo Black, JetBrains Mono) to avoid the third-party request.

## Changelog
Newest first. Update this on every change.

### 2026-12-11
- Visual refinement (no redesign; same palette, fonts, grid, terminal look and copy):
  - Blueprint grid gets a heavier line every 4th cell. Lists and the page end get a small ruler of tick marks on the grid step.
  - Header: the nav marks the section you are in (underline, `aria-current`).
  - Hero: tighter, heavier headline; terminal now lines up with the top of the headline block instead of floating in the middle.
  - Terminal: commands are bold and output is dim; the prompt is its own bar pinned to the bottom; a small footer lists the keys (`tab`, up/down, `help`, hidden on touch devices); thin scrollbar; on focus the hard shadow goes full strength.
  - Buttons: hard offset shadow that collapses when you hover (same language as the terminal shadow).
  - Projects and team: rows have inner padding, a quiet tint on hover and the gutter rule turns solid; avatars invert on hover; status tags carry a square (solid = live, dashed = wip); result column gets a hairline rule.
  - Contact: two columns (heading and copy left, actions and socials right); socials are a directory-style listing. Collapses to one column under 860px.
  - Footer: ruler ticks, and a `cd ~` link back to the top.
  - Reduced motion: all new transitions are switched off.
- Projects: replaced the gambling site with **Twatos Tools** (live, demo link) and made project 02 **hope-sphere** (wip, demo link, "hope loaded" bar). Both demos open in a new tab. The `source` link is gone for now.
- Project rows: the last column is now a fixed width so the columns line up across all three rows.
- Terminal: `ls` lists the new projects; new `tools` and `hope` commands print the demo links (clickable).
- Commission flow: button is now "Request a commission" with a prefilled Gmail template; added "Use your own mail app" and "Copy address" (falls back to a legacy copy if the Clipboard API is refused).
- Terminal: `demo` link focuses the terminal and prefills `gamble`; URLs in `socials` output are clickable; output capped at 200 lines.
- Accessibility: theme toggle uses its visible text as its name and is hidden without JS; team and project rows are real lists; strip moved inside `<main>`; socials list has `role="list"`; muted gutter numbers have higher contrast.
- Polish: no headline flash before the typewriter starts; cursor blinks a few times then stays solid; logo link goes to the very top; scroll offset follows the real header height on narrow screens; no blank line under the contact buttons on phones.
- Added social links (YouTube `@twatossphere`, TikTok `@twatosterminal`), favicon, touch icon and link-preview image (formal logo).
- Earlier: terminal output is appended per line (screen readers no longer re-read the log), 16px terminal input on phones (no iOS zoom), `ls projects/` and `git log --oneline -1` work, member names are no longer fake tab stops.

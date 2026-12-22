# Dasshh design system: night instrument panel

Tokens live at the top of the `<style>` block in `public/index.html`. Vanilla CSS, no build step.

## Colour
| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#07090b` | `#e9edf0` | page |
| `--pan` | `#0f1317` | `#f8fafb` | panels, tab bar |
| `--line` | `#222a31` | `#c9d1d8` | hairlines |
| `--fg` | `#e8eef2` | `#10161b` | text |
| `--mut` | `#8b98a3` | `#53606b` | secondary text |
| `--s1` | `#ffb020` | `#8a5300` | subject 1 |
| `--s2` | `#35d6c2` | `#00695f` | subject 2 |
| `--s3` | `#6fa8ff` | `#1d55c4` | subject 3 |
| `--s4` | `#ff7d66` | `#b3361f` | subject 4 |
| `--s5` | `#a5e04a` | `#3f6b00` | subject 5 |
| `--s6` | `#e58cf0` | `#96279f` | subject 6 |

`--l0`..`--l4` and `--miss` colour the Plan screen's heatmap.

- `--acc` is `--fg` when idle. While a subject runs, `html[data-subj="0..5"]` sets it to that subject's colour, with a 0.35s cross-fade.
- A subject is a goal of the current month; its colour is its position in that list, modulo 6. The colour is not saved.
- Goals are edited on the Plan tab (current and later months). Rename keeps the goal ID and its time; delete keeps logged time.
- Text on a filled subject colour uses `--bg`.
- Theme: `auto` follows the system; `data-theme` forces light or dark.

## Type
- `--sans`: Barlow 500 (text), 600 (names, buttons).
- `--mono`: Martian Mono at `font-stretch:75%`, tabular figures, for every time and figure.
- Timer digits: `min(72px,15.6vw)`. Focus digits: `min(46vw,21vh)`; landscape `min(17vw,45vh)`.

## Layout
- Mobile first at 360px; content capped at 640px.
- Touch targets at least 48px; radius 6px on Timer controls.
- Safe-area insets on page, tab bar and focus mode.
- Bottom tab bar: fixed, three equal tabs, icon above label, 2px accent rule on the current one.
- Timer: header, readout panel (label, subject, digits, 60 seconds ticks, Focus mode), subject rows.
- Subject row: 48px play/stop, name over time. No cards around rows.
- Focus mode: full screen; subject, stacked HH MM SS (one line in landscape), total, Stop/Resume and Exit. Holds a screen wake lock and re-takes it when the page becomes visible.

## Motion
Only the accent cross-fade, button press, focus fade-in and the goal toast. `prefers-reduced-motion` turns all of them off.

## Plan, Group, figures
- Same 6px radius and hairlines, no shadows or gradients. Heatmap shade is the share of targets ticked, not time.
- Three inline line figures (empty, goal reached, sign-in); accent on one part each. Ticking a goal shows a 2s toast.

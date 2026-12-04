# Daily Habit Tracker ✅

Build good habits one day at a time: add a habit, tick it off each day, and keep the streak alive.

## Features

- Add habits with an icon and colour, or tap a quick-add suggestion (water, exercise, reading, sleep, meditation)
- One-tap "Mark done" for today, with an undo by tapping again
- Current streak (🔥) and best streak for each habit, using your local date
- A 14-day history grid per habit — today is outlined in yellow
- Stats: habits done today, longest current streak, check-ins in the last 7 days, total check-ins
- Delete a habit when you no longer need it
- All data in `localStorage` — nothing leaves your device

## How it works

1. Add a habit, e.g. "Read 20 minutes".
2. Each day, tap **Mark done** when you do it.
3. Miss a day and the current streak resets to 0 — the best streak is kept as your record.

## Run it

Open `index.html` in a browser, or serve the folder with any static host. No build step, no server, no API key, no account.

## Files

- `index.html` — page structure
- `styles.css` — dark, responsive styling
- `app.js` — habits, streaks and 14-day history (localStorage)

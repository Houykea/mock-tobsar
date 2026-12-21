# How to open the TobSar onboarding demo

A clickable phone prototype of the TobSar Mobile onboarding. It runs in your browser. Nothing is sent to a server.

## 1. Requirements

- **Node.js 18 or newer** (tested on v22). Check with `node --version`.
- **A browser** (Chrome, Edge or Brave).

## 2. Open it (quick start)

Open PowerShell and run:

```powershell
cd D:\School\TS\user-onboarding\demo
npm install        # first time only
npm run dev
```

The browser opens at **http://localhost:5280**. If it doesn't, open that address yourself.

To stop the demo, press `Ctrl + C` in the PowerShell window.

> The dev server uses port **5280** and will not pick another one. If the port is busy, close the other program that uses it, or the demo will not start.

## 3. Open the redesigned version

The new onboarding (simplified add-product screen, reordered checklist, simulated customer chat, 10-step guide, reminder) is on the git branch `redesign-onboarding`. The changes are not committed yet.

```powershell
cd D:\School\TS\user-onboarding
git branch --show-current          # should print: redesign-onboarding
git checkout redesign-onboarding   # only if it prints something else
```

Then run the steps in section 2. The original version is on `main`.

## 4. What you see

- **Left:** the phone (390 × 844).
- **Right:** the **Test controls** panel, for seller tests. It shows setup progress, a live event log, and buttons to send a reminder, restart the first-time guide, export events, and start a new tester.
- On a window narrower than 860 px the Test controls panel is hidden. Under 440 px (a real phone) the demo also fills the whole screen. Keep the window wide if you need the panel.

## 5. Try the full flow

1. Tap a sign-in button (for example **Google**). Some options ask for one or two extra taps, such as picking a page. Nothing is real.
2. The first-time guide starts. Follow the highlighted steps. It has 10 steps and ends with the AI-reply sample chat.
3. Open **Set up your AI** from Home to see the checklist:
   Account → Add 1 product → Watch your AI reply → Answer 3 quick questions → Connect a chat app → Turn on your AI.
4. Use **Skip tour** at any time to leave the guide.

## 6. Start over (new tester)

- Click **New tester** in the Test controls panel and confirm. This clears progress and the event log.
- Or clear it by hand: open the browser DevTools, then **Application → Local Storage**, and delete `tobsar_state_v3` and `tobsar_events`.

Progress is saved in your browser's local storage, so a reload keeps your place.

## 7. Jump straight to a screen (optional)

Add a `#name` to the address, for example `http://localhost:5280/#newproduct`.

| Address ending | Screen |
|---|---|
| `#home`, `#inbox`, `#products`, `#sales` | Main tabs |
| `#setup` | Setup checklist |
| `#newproduct` | Add a product |
| `#testchat` | Watch your AI reply (simulated customer chat) |
| `#quickfacts` | 3 quick questions |
| `#channels` | Connect a chat app |
| `#settings` | Settings |

You must be signed in first, or the sign-in screen covers the page.

## 8. Test results (events)

Every tap that matters is recorded, for example `step_completed`, `product_created`, `sim_reply_sent`, `tour_completed`, `reminder_tapped`.

- Watch them live in the panel on the right.
- Click **Export events** to download a `.json` file for one tester session.

## 9. Build and preview (static copy)

```powershell
cd D:\School\TS\user-onboarding\demo
npm run build           # creates the dist folder
npx vite preview --port 4173
```

Open **http://localhost:4173**. The `dist` folder is build output and is ignored by git.

## 10. Where things are

| What | Where |
|---|---|
| App code | `demo\src` (`onboarding.jsx`, `newproduct.jsx`, `chatsim.jsx`, `tour.jsx`, `App.jsx`) |
| Styles | `demo\src\*.css` (`redesign.css` is the newest) |
| KPI report (PDF) | `D:\School\TS\tobsar-onboarding-kpi-report.pdf` |
| KPI report (HTML) | `D:\School\TS\tobsar-onboarding-kpi-report.html` |
| Report screenshots | `D:\School\TS\report-assets` |

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| `npm` is not recognized | Install Node.js from nodejs.org, then reopen PowerShell. |
| Port 5280 already in use | Close the other app or the older demo window. The demo will not start on another port. |
| Blank page or old screens | Hard refresh with `Ctrl + Shift + R`. |
| Stuck on the sign-in screen | Tap any sign-in button. If it still fails, click **New tester**. |
| The guide does not start | Click **Restart product tour** in the panel (sign in first). |
| `node_modules` missing or broken | Delete the `node_modules` folder in `demo`, then run `npm install`. |

## Notes

- This is a prototype. Sign-in, chat apps, the AI and the photo are all simulated.
- The "Take a photo" button fills in a sample product. It does not use a camera.
- The reminder in the demo fires after 20 seconds. The real trigger should be 24 hours without progress.

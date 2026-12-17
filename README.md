# Chairly · Mobile apps (demo)

Two phone apps in one installable web app:

- **Professional app** for hygienists and assistants (Priya). Swipe through shifts nearby, counter a rate, get matched, chat with the office, check pay and set your radius.
- **Practice app** for the office (Dana, the practice manager). Post a shift from your phone by typing it like a text, see a suggested rate, publish it, watch likes come in, book someone and keep a backup on standby.

The two apps share one demo state, so a shift Dana publishes shows up in Priya's Discover, and Priya's like shows up on Dana's shift. Open two browser tabs, one signed in to each app, to watch it happen side by side.

Everything is sample data. There is no backend.

## Sign in

| App | Email | Password |
| --- | --- | --- |
| Professional | `priya@chairly.app` | `chairly2026` |
| Practice | `demo@chairly.app` | `chairly2026` |

Pick the app on the sign-in screen and tap **Fill in**. You can switch apps from **Profile** or the side rail. **Reset demo** in Profile starts over.

## The demo in five steps

1. Sign in to the **Practice** app and tap **Post a shift**.
2. Type `Need an RDH this Friday, 8 to 5. Three perio patients.` and tap **Draft it**. Check the suggested rate and cost, then **Publish shift**.
3. Likes arrive over the next few seconds. Tap **Book** on the best fit; a backup is held on standby.
4. Or switch to the **Professional** app first: the new shift is at the top of Discover. Swipe right (or double-tap) and Dana sees Priya's like. Book Priya and she gets the match and a welcome message.
5. In Discover, swipe right on **Riverside Dental** (Thu 17 Dec) for an instant-book match.

## Screens

| Route | Screen |
| --- | --- |
| `#/login` | Sign in, choose Professional or Practice |
| `#/pro/discover` | Swipe cards (drag, buttons, double-tap, arrow keys) |
| `#/pro/list` | Shift list with filters and saved shifts |
| `#/pro/shift/:id` | Shift detail and counter offer |
| `#/pro/match/:id` | It's a match |
| `#/pro/shifts` | My shifts: coming up, waiting, done, rate an office |
| `#/pro/inbox`, `#/pro/chat/:id` | Messages with the office |
| `#/pro/pay` | Pay and payouts |
| `#/pro/radius` | Geofence radius, minimum pay, days |
| `#/pro/profile`, `#/pro/verify` | Profile and licence checks |
| `#/biz/today` | Today: predicted gaps, fill rate, production kept |
| `#/biz/post` | Post a shift in plain words, with a drafted shift and suggested rate |
| `#/biz/shift/:id` | Live shift: likes, booking, backup, progress, cost |
| `#/biz/shifts` | Open and covered shifts |
| `#/biz/talent`, `#/biz/chat/:id` | Talent, favourites and messages |
| `#/biz/profile` | Billing (15% of each filled shift) and locations |

## On a laptop

At 1024px and wider the professional app switches to a web layout (from Noel's *Chairly hygienist web app* design): a left rail with Discover, My shifts, Messages, Pay, Radius and Profile; Discover as one shift at a time in a centred feed with a summary panel on the right; My shifts as tickets with a week strip; shift details and the counter offer in a large dialog; two-pane Messages; and a feed-style Profile. Phones and tablets (below 1024px) keep the phone layout, unchanged. The practice app looks the same at every size.

## How it feels on a phone

- Bottom tab bar on phones; a side rail on tablets and a rail plus summary panel on desktop, like Instagram on the web.
- Swipe cards follow your finger and fly off; double-tap a card to like it.
- Bottom sheets you can drag down to close; they become dialogs on larger screens.
- The header hides as you scroll down and comes back as you scroll up. Tapping the tab you're on scrolls to the top. Each page remembers where you were.
- Pull to refresh on lists, light haptics on supported phones, safe-area padding for notched screens, and reduced motion respected.
- Installable (Add to Home Screen) and works offline after the first visit.

## Run locally

It's a static site with no build step:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Deploy

Vercel deploys it as a static site with no settings: framework preset **Other**, no build command, output directory = the repository root. Every push to `main` redeploys.

## Stack

Plain HTML, CSS and JavaScript. Typefaces: Geist, Geist Mono and Newsreader from Google Fonts.

| File | What's in it |
| --- | --- |
| `index.html` | Page shell |
| `styles.css` | All styles, phone first |
| `data.js` | Sample data |
| `core.js` | State, router, shell, sheets, toasts, gestures |
| `pro.js` | Professional app |
| `practice.js` | Practice app, including the plain-words shift parser |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install and offline support |

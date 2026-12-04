# Service-Hub — Complete Functional Requirements

**Final platform scope · Version 3.3 · 22.09.2026**

This document lists every page and every function of the platform, in plain terms. It supersedes earlier specifications for **what** must be built. Visual design tokens, legal texts and the service catalog data live in separate files and are not repeated here.

Stack: React + Supabase (PostgreSQL, Auth, Realtime, Storage). Bilingual RO/EN. Mobile-first, responsive to desktop.

---

## 1. Roles

| Role | Who | How the account is created |
|---|---|---|
| **Client** | Car owner | Public sign-up |
| **Shop** | Repair shop (owner + optional staff) | Public sign-up |
| **Admin** | Platform owner only | Created directly in the database. **Never available through public sign-up.** |

A user has exactly one role. The role decides the entire interface. A client can never reach a shop screen; a shop can never reach a client screen; only admin reaches admin screens.

---

## 2. Accounts & authentication (all roles)

- Sign up with email + password, choosing Client or Shop.
- **Email verification required.** Single-use link, expires in 24 h. "Resend" button, max once per 60 s.
- Until verified: a shop is hidden from search and cannot receive bookings; a client cannot book. Both can sign in and see a banner explaining this.
- Sign in, sign out.
- **"Ține-mă minte" checkbox on the sign-in form**, ticked by default. When ticked, the session persists for 30 days across browser restarts. When unticked, the session ends when the browser closes — for shared or workshop computers. Store the choice per device, not on the profile.
- A session must survive closing and reopening the app; a shop owner should not have to sign in every morning.
- Password reset by email.
- Change password while signed in.
- Change email → new address must be verified; old one stays active until then.
- **Account ID:** every account gets a short human-readable ID, generated automatically: `C-00001` for clients, `S-00001` for shops. Shown in the account screen and in all admin lists. Used as the reference in support conversations.
- Terms & Privacy acceptance checkbox at sign-up (unticked by default, blocks sign-up if unticked). Store version + timestamp.
- Language RO/EN, switchable anywhere, saved to profile.
- **On first visit, before any account exists, the interface language follows the browser's language setting**: Romanian for `ro`, English for anything else. The user can override it immediately from the switch on the sign-in screen. Once signed in, the profile setting wins.
- Edit own name and phone.
- Delete own account (with confirmation). Data removed/anonymized within 30 days except legally retained records.
- Export own data as an Excel file (one sheet per kind of data, readable headers).
- **Shop phone verification:** before a shop appears publicly, its phone must be verified by SMS code, or marked verified manually by admin.
- **Shop staff:** shop owner can invite additional logins (by email) that see and operate the same shop; owner can remove them. Staff cannot access subscription or delete the shop.

---

## 3. Client — pages and functions

### 3.1 Search (home)
- One search field matching shop name, city, or any service the shop offers. Case- and diacritic-insensitive.
- A "Filtre" button (with the number of filters on) opens one panel: day, instant confirmation, favorites, category (one chip per catalog category), city (derived from actual shops), facilities and, with location on, the order. Filters on show above the list as chips with ✕, plus "Șterge filtrele". "Listă · Hartă" sits next to the button.
- Result list, **one shop per row**, showing: logo/initials, name, star rating, review count, city, distance (if location known), service count, and "Offers: X" when matched by service.
- Result count line.
- Ranking: weighted rating (see §6). Filters narrow; they never reorder.
- "How is this list ordered?" toggle with a short explanation.
- **Location:** on first visit after login, an in-app banner asks permission to use location ("to suggest shops near you"). Tapping it triggers the browser's native location prompt. If granted: a "Near you" section appears above results, sorted by straight-line distance, and a distance is shown on every result card. If denied or dismissed: nothing changes, search works by text and city. Never trigger the native prompt automatically.
- **Document expiry alert** banner at the top when any saved car's ITP/RCA/vignette expires within 30 days or has expired; tapping opens the Garage.
- **Push permission** banner on first visit (see §7).
- **Review request** card while the newest finished job can still be reviewed (60 days): "Lasă recenzia" opens the booking with the review form open; "Nu acum" hides it for the session.
- **Favorites:** heart icon on each result and on the shop page; "Favorites" filter chip.
- **New-client offer** (T23): when the shop offers a discount and the client has never booked there, the card shows "-10% on labor on your first booking". It never changes the order.

### 3.2 Shop page
- Logo, name, rating + count, description, address, city, distance if known.
- Hours per weekday, closed days, special closed dates (holidays).
- Cars per day, minimum booking notice.
- Inspection fee, with a note that it applies only if the client refuses the quote.
- Phone, tap to call.
- Services offered (no prices) + line "Price is set through a quote after the shop inspects the car."
- Reviews with the shop's public replies.
- Favorite toggle.
- **New-client offer** box when the shop has one and the client is new there (T23).
- **Book** button.

### 3.3 Booking flow (4 steps with progress bar)
1. **Service** — only what this shop offers, grouped by category. One or more services, up to 5, in the same booking (T21): each tap ticks one, "Continue · N services" stays in sight at the bottom. Still one car, one time, one place of the day's capacity.
2. **Day** — next available days; respects weekly closed days, special closed dates, minimum notice, maximum advance. Shows remaining places per day; full days greyed out. Tapping a full day offers "Notify me if a spot opens up" (T37b): when a booking of that day leaves it, everyone waiting is told once by push; the first to book gets the place; at most 10 days waited for at once.
3. **Time** — slots of the shop's slot length (default 60 min) within that day's hours; a slot is taken when it holds the shop's "cars per slot" (default 1); taken slots struck through.
4. **Car** — pick from Garage in one tap, or enter manually with "save to garage" ticked by default. Optional note. Summary. Submit.
- Booking is created as **Pending**. Confirmation screen.
- Booking stores a snapshot of client name/phone/language and car details.

### 3.4 Garage
- List of saved cars: make, model, year, plate, optional VIN. Make and model are chosen from two lists (`src/lib/carCatalog.ts`, C40): the model list shows the models of the chosen make; „Other make” / „Other model” open a text field, and a car saved as plain text opens that way. The same lists are in the booking's car step, a company's „Add vehicle” and the shop's „Add booking”.
- Per car: expiry dates for ITP, RCA, vignette (optional). Color pills: neutral >30 days, amber ≤30 days, red on/after expiry.
- Add / edit / delete car (delete asks confirmation; past bookings keep their snapshot).
- Per car: "History — N jobs" → vehicle history page (§3.6).

### 3.5 My bookings
- Page template A (S2, Eduard 14 Nov 2026): tabs **Active (N)** and **Ended**. A row: service, date/time, shop, car, status; what waits for the client (a quote to answer, an intake sheet to confirm) first and marked. The detail holds everything below. Ended: newest first, quick filters (All · Finished · Canceled · No work done), the latest 20 and „Older”.
- **Status badges:** Pending · Confirmed · In inspection · Quote sent · Quote accepted · In progress · Done · Declined · Cancelled · Quote refused · Expired · No-show.
- **Quote decision** happens here when status is Quote sent: full quote (line items, note, total), then **Accept** / **Refuse**. Optional **partial approval**: each line has a checkbox; total recalculates; "Accept selected". A line with variants (T37c) also has two radio buttons, original part or alternative part (with its brand), the original picked at first; a line marked original or alternative only says so under its name. Refuse asks confirmation naming the inspection fee.
- State displays: In inspection ("Your car is being inspected"), In progress (pulsing dot + start time), Done ("Ready for pickup", with odometer reading, work performed and amount).
- **Cancel:** allowed while Pending or Confirmed, before the shop's cancellation deadline if it set one. Not allowed from In inspection onward.
- After Done: **Leave review** (once). Shows "Review sent" afterwards.
- Message on every booking (in „More” in the detail).
- Book again from any Done booking.
- **Car history for the shop (T27):** on every active booking, "Show" / "Hide" whether the shop sees what was done on this car at other shops (no prices, no shop names). Also offered as an unticked checkbox on the last booking step.

### 3.6 Vehicle history (per car)
- **Three entry points, all opening the same screen:** the car card in Garaj; a "My vehicle history" tile in Cont; and a "See vehicle history" link on every completed booking. A client must never have to guess where their history lives.
- Header: car + total spent.
- List of completed jobs: service, shop, date, **odometer reading**, amount. Expand → accepted quote and work performed.
- "Book again" pre-fills shop + service.

### 3.6b Paid history report (per car)
- **Reachable from three places** — vehicle history screen, car card in Garaj, and a "My reports" tile in Cont. A client who wants to sell their car looks in Cont first.
- Button: "Download official report — 29 RON".
- **Only for a specific car**, chosen by the client. No combined report across cars.
- Preview before paying: car details, job count, period, partial job list (last rows truncated), total spent, and the line "This report covers only work carried out through Service-Hub."
- Not offered at all when the car has no completed jobs.
- One-off payment via hosted checkout. Report is generated server-side only after the provider's verified webhook confirms payment.
- PDF contains: branded header, car details, **unique report code** (e.g. `SH-2026-000123`), chronological table of completed jobs (date, shop, city, service, **odometer**, work performed, amount), totals, "odometer at last job", a verification URL + code, and a disclaimer that it is not the vehicle's complete service history. If odometer readings are not increasing by date, the report carries a discreet note; data is never re-sorted or corrected.
- Only `done` jobs appear. Refused, cancelled and no-show are excluded.
- **Public verification page** at `/verifica`, no account required: enter a code, see only car make/model/plate, job count, period and generation date. Never shop names, amounts or personal data.
- Purchased reports remain in Cont under "My reports", free to re-download. A report is a snapshot; later work requires a new report.
- Price lives in platform settings (default 29 RON), changeable by admin.
- **This is separate from, and never replaces, the free GDPR data export**, which remains free and complete.

### 3.7 Messages
- One thread per client–shop pair. List sorted by latest message with preview and unread badge.
- Conversation: chat bubbles; **automatic status messages** rendered centered and labelled as automatic.
- Live updates, no refresh.

### 3.8 Account
- Name, phone, email, account ID, language.
- Push notifications: status + enable control.
- Location: status + enable control.
- Favorites list.
- My reports: purchased history reports, free to re-download.
- Legal documents (3), readable in-app.
- First visit (T39): a short tour of the main features (one lit spot at a time, skippable, once per account, again from Help and contact); "First steps" on Search: add the car, turn on notifications, make the first booking.
- Help and contact; Suggestions (T26): write an idea (≤ 1,000 characters, 5 a day), see your own with their state (received, planned, done, not now).
- My data: export, delete account.
- Log out.

---

## 4. Shop — pages and functions

### 4.1 Dashboard
- Counters: new requests · today · next 7 days · in inspection · awaiting quote decision · in progress. **Each counter is a button** opening Bookings already filtered, with a removable filter chip; a counter at zero is not tappable.
- Capacity line: "Cars per day: N · Today: M", tap → settings at the capacity field.
- Today's schedule (time, service, car, client), tap → booking.
- **First-run checklist** for a new shop, until complete: choose services · check hours · set cars per day · verify phone. Progress "2 of 4"; disappears for good once done.
- Banner stating exactly why the shop is not visible in search, when it is not (no services, phone not verified, subscription expired, suspended).
- Dismissible reminder to complete billing data from day 60 of the trial.
- Optional **daily digest push** at opening hour with today's count (setting, off by default).

### 4.2 Bookings
- Tabs: **Requests** (Pending) · **Scheduled** (Confirmed onward until Done).
- Card: service, date/time, status, car + plate, client name + tap-to-call phone, client note, account ID.
- Actions by status:
  - Pending → **Confirm** / **Decline** / **Reschedule**
  - Confirmed → **Reschedule** / **Cancel** (with reason, notifies client) / **In inspection** / **No-show**
  - In inspection → **Send quote** (opens composer)
  - Quote sent → waiting state; **Edit quote** (replaces it) ; **Withdraw quote**
  - Quote accepted → **In progress**
  - In progress → **Finalize**
- Reschedule re-checks capacity at submit; fails safely if the day filled up.
- **Quote composer:** repeating rows (item, price), optional note, live total, send. Each row has a "Piesa" choice: not specified, original, alternative (optional brand), or original or alternative (the alternative's price and brand; the client picks); the total counts the row's price (the original's when both). Inspection fee snapshotted onto the quote.
- **Finalize panel:** **odometer reading, mandatory** (no skip), then work performed + total cost, prefilled from the accepted lines, editable. Odometer rules: below the last known reading for that plate → refused, naming the previous value; more than 50,000 km above it → explicit confirmation; below 100 or above 2,000,000 → refused.
- Message button always.
- Unread/new-request badge on the tab.
- **Add booking (T29)** — for a client who calls or walks in without an account: name, phone, optional email; car make, model, plate (year optional); the service; a day and a free time from the shop's own calendar (no minimum notice); optional note; "Text the booking to the client" (on by default, only if the client agrees) and the message language. The booking is confirmed at once and takes its place in the day. The card says "Added by the shop · text sent / no account / in the client's account". At "Quote sent", **Client's answer** lets the shop tick what the client approved ("Approved by the client at the shop"; nothing ticked = refused). The SMS (and email) carries `/p/<token>`: the booking without personal data, then "Create an account" / "I have an account". Signed in with the same confirmed phone (the SMS code panel opens when it is not confirmed yet) or the same confirmed email, "Add it to my account" moves the booking, every other booking shops added for that phone and the car into the account. These bookings never count as the client's no-shows; their reviews are flagged for the admin.

- Finalizare: optional warranty on the work (none, 1, 3, 6, 12, 24 or 36 months). The client sees it on the booking, in the car's history and in the report.

### 4.3 Repair history
- All terminal jobs: Done, Quote refused, Cancelled, Expired, No-show.
- Search across plate, car, client, service. Filters: status, date range. Odometer shown on each job.
- Totals: job count, revenue.
- Expand a job → quote, work performed, client note, messages link.
- **Export CSV** of the filtered list (including odometer).
- Printable (navigation and buttons hidden, dark on white).

### 4.3b Vehicle file (T27)
- From a booking card or an opened history job: the car (make, model, year, plate, VIN), the client with tap-to-call, the last known odometer.
- **At <shop name>:** every completed job on this car here — date, odometer, services, accepted quote lines, work, amount.
- **Previous repairs at other shops:** only while the client has an open booking for this car here and chose to share — date, odometer, services, accepted quote lines and work; never prices, shop names or cities. Otherwise a line says why it is hidden.
- Updates live when the client turns sharing on or off.

### 4.4 Messages
- Same as client side, from the shop's perspective. Unread badge on tab.

### 4.5 Reviews
- Average + count. List with reviewer, stars, date, text.
- **Reply** (public, editable). **Report** with reason (fake / abusive / wrong shop / personal data). Reported → amber border, "Reported", assessed by admin.
- Shop cannot edit or delete the review itself.

### 4.5b Company & fiscal data
- **Public profile data:** trading name; street and number, city, county, postal code **as separate fields** (single free-text addresses geocode badly); phone, optional second phone; optional website, Facebook page, year established; short description.
- **Fiscal data — never shown publicly:** legal name, **CUI/VAT code**, Trade Register number, registered office address (may differ from the workshop), VAT payer yes/no, bank name, IBAN, billing email, legal representative.
- **Validation on save:** CUI with the official Romanian checksum; Trade Register in either format — old `J08/1234/2015` or new (since 2024) `J2024000123010`; IBAN starting `RO`, 24 chars, checksum verified; postal code exactly 6 digits. Invalid values are rejected with a clear message, never accepted silently.
- **Not required to onboard.** A shop registers, configures and receives bookings without fiscal data. It becomes mandatory only when the first invoice is due, at the end of the 90-day trial. A dismissible reminder appears on the dashboard from day 60.
- "Copy workshop address" button on the registered-office field.

### 4.6 Settings
- Name, description, logo upload, city, address (geocoded automatically on save → latitude/longitude; button "Use my current location" as fallback), phone.
- **Hours per weekday** (open/close or closed), **special closed dates** (single days or ranges, with label).
- **Cars per day** (1–100, no platform limit). **Cars per slot** (how many cars may start at the same time, default 1). **Slot length** (30 / 60 min). **Minimum notice** (e.g. 2 h). **Maximum advance** (e.g. 30 days). **Cancellation deadline** for clients (e.g. 2 h before; 0 = anytime).
- **Inspection fee** (RON, may be 0).
- **New-client offer** (T23, owner only): no offer, or 5 / 10 / 15 % off labor on a client's first booking at this shop. The shop pays for it and takes it off the quote; the booking remembers the promise (the card and the quote form remind the shop). It never affects search order.
- **Services offered:** a picker "Start from your type of workshop" (general repair, tires, electrics, A/C, body and paint, detailing, glass, inspection station, LPG) ticks the usual services; a search without diacritics; the categories as quiet rows ("n/total"), opened on tap with "All" first (T38). No prices.
- **Staff accounts:** invite by email, list, remove.
- Notifications: push status, SMS on/off for new requests, daily digest on/off.

### 4.7 Subscription
- Single plan: **149 RON / month without VAT** (launch price **99 RON** for the first shops of each city — `launch_slots_per_city`, 10 by default, set by the admin — kept for as long as they subscribe; shown as „Partener fondator”), **the first colleague** whose account has joined the shop **included**, **19 RON / month for each additional colleague** (an invitation is free; removing a colleague lowers the price; changes are prorated by day), **90-day free trial** (colleagues included), cancel anytime (effective end of period). All four amounts are platform settings, fixed per shop at sign-up.
- **Billing period** (Eduard, 26 Sep 2026): pay **monthly**, or every **3 / 6 / 12 months** at once with **7% / 14% / 21%** off (platform settings; 5 / 10 / 15 until 3 Dec 2026), on the shop's own prices — the launch price and paid colleagues too — to the cent, not rounded to whole RON since 3 Dec 2026 (149 → 415.71 / 768.84 / 1,412.52; 99 → 276.21 / 510.84 / 938.52). The owner picks the period on the Subscription screen before checkout; it renews on the same period and keeps the discount it was sold with. Changing the period of a running subscription: cancel, and pick again when it ends.
- Shows: trial days left or next billing date, status (Trial / Active / Past due / Cancelled), amount.
- Hosted checkout to start; hosted customer portal to change card, view invoices, cancel.
- Invoice list with download.
- **Referrals** (Eduard, 28 Sep 2026, T22): the owner's code is the shop account ID (S-00042), shown on Subscription with a WhatsApp button and a copyable sign-up link (`/cont-nou?rol=service&cod=…`). A new shop may enter a code at sign-up (optional, pre-filled from the link, a wrong code is refused on the form). When the new shop pays its first subscription, the referrer gets **one free month**: 30 more free days while still in its trial, otherwise one month of its subscription off its next Stripe invoice. At most 12; never for the same person (email/phone) or company (CUI), nor for a shop that had an account before. The owner sees the shops brought (name, city, where each stands) and is notified (push + email). Shop to shop only.
- **Rule:** when the trial ends without payment, or after final failed payment retry, the shop becomes **inactive**: hidden from search and unable to receive new bookings. Existing bookings continue. All data kept. Paying reactivates immediately.

### 4.8 Account
- Same as client account (including Suggestions), plus: shop account ID, tiles for Settings, Subscription, Reviews and Reports.

### 4.9 Reports (owner only)
- Period chips: this month · last 3 months · this year · all time.
- Headline numbers with change vs. the previous period: revenue, completed jobs, average job value.
- Revenue by month (last 12 months, bar chart); jobs by service type (top 8 + "Other", count and revenue).
- Customers: unique, **returning** (more than one completed job ever; count and %), jobs per customer.
- Quotes: acceptance rate, quotes refused, inspection fees collected, average time to decide; a short note when acceptance is below 70%.
- Utilization: average cars per day vs. capacity, busiest weekday.
- CSV export. With fewer than 3 completed jobs, a message instead of empty charts.

---

## 5. Admin — pages and functions

Admin has a separate login route. No public link to it. Every admin action is written to an audit log (who, what, when, before/after).

### 5.1 Overview
- Totals: shops (active / trial / inactive / suspended), clients, bookings by status (today, 7 days, 30 days), reported reviews pending, subscriptions (active, trial ending within 7 days, past due), monthly recurring revenue.
- Recent activity feed.

### 5.2 Shops
- Searchable list: account ID, name, city, verified (email / phone), plan status, created, last active.
- Detail: full profile, settings, bookings, reviews, subscription, staff, audit history.
- Actions: **verify phone manually**, **suspend / unsuspend** (suspended = hidden + no bookings), edit any field, **extend trial**, **set plan status** manually, **delete**.

### 5.3 Clients
- Searchable list: account ID, name, email, phone, verified, created, bookings count, no-show count.
- Detail: profile, cars, bookings, reviews, messages (read-only).
- Actions: suspend / unsuspend, give a free history report (the client is told by push and email; not counted in the invitations' yearly limit), delete. The detail shows the free reports available and used.

### 5.4 Bookings
- All bookings, filter by status / shop / client / date range. Detail with quote and thread.
- Action: force-cancel with reason (both parties notified).

### 5.5 Reviews
- **Reported queue** first: review, reason, shop, timestamp, age. Actions: **keep** / **remove** (removal recalculates the shop's average). Decision + note logged.
- All reviews list, searchable.

### 5.6 Subscriptions & invoices
- List with status, next billing, provider reference. Manual overrides. Invoice list.

### 5.6b History reports
- All generated reports: code, client, car, date, amount paid. Void a report issued in error.

### 5.7 Catalog
- Manage categories and services: add, rename, enable/disable, reorder. **Service IDs never change** (bookings reference them). Disabled services stay on old bookings but cannot be selected anymore.

### 5.8 Messages
- Open any thread read-only, for dispute resolution.

### 5.9 Broadcast
- Send an in-app notice and/or push to all shops, all clients, or one city. Logged.

### 5.10 Platform settings
- Subscription price, trial length, quote expiry days, ranking constants, default booking limits, notification texts (RO/EN). Changing a value never alters existing bookings/quotes.

### 5.11 Exports
- CSV: shops, clients, bookings, reviews, subscriptions.

### 5.12 Suggestions (T26)
- A tile in the admin's Cont: every suggestion from clients and shops, newest first, filtered by state, with who wrote it; the admin sets the state the author sees (new, planned, done, not now). Audited.

---

## 6. Business rules

**Capacity**
- Daily capacity enforced in the database (trigger). Active statuses count: Pending, Confirmed, In inspection, Quote sent, Quote accepted, In progress.
- Optional per-hour limit enforced the same way.
- Concurrent bookings cannot exceed either limit.

**Job flow**
- **A booking can never be created or moved into the past.** The date and time must be in the future (Europe/Bucharest), checked in the database at the moment of saving, not only in the calendar. Past days and today's past hours are never offered.
- Pending → Confirmed → In inspection → Quote sent → Quote accepted → In progress → Done.
- Terminal: Declined, Cancelled, Quote refused, Expired, No-show.
- Work never starts before a quote is accepted.
- **Inspection fee** applies only when the client refuses the quote; it is snapshotted on the quote when sent; if the shop's fee is 0, the refusal flow never mentions a fee.
- **Partial approval:** accepted lines form the job; refused lines are recorded; if the client refuses **all** lines it counts as a refusal (fee applies).
- **Quote expiry:** if the client does not answer within N days (platform setting, default 3), the quote expires, the booking becomes Expired, capacity is released, both parties notified. Reminder push to the client 24 h before expiry.
- Reschedule is possible only while Pending or Confirmed.
- Client cancellation is possible only while Pending or Confirmed, and only before the shop's cancellation deadline.
- Shop cancellation of a Confirmed booking requires a reason; client notified.
- **No-show:** shop can mark a Confirmed booking as No-show once the slot time has passed. Counted per client, visible to admin. No automatic penalty.
- Quote items and totals are immutable once sent; "edit" creates a new quote and supersedes the old one, which is kept for history.

**Odometer**
- Required to complete a job. Last known reading = highest reading among completed jobs for the same plate. Rules as in §4.2.

**Abuse limits** (values editable by admin)
- Per client: at most 3 active bookings at one shop, 10 in total, 5 new per 24 h.
- Messages: at most 30 per thread per hour; only between a client and a shop that have a booking together.
- Reviews: only within 60 days of completion.
- Quotes: at most 20 versions per booking; a quote can be sent only for a booking in inspection.
- Sign-up: rate-limited and protected by CAPTCHA.
- After 3 no-shows in 90 days, shops see a discreet marker on that client's bookings; admin sees the flag. No automatic block.

**Search & ranking**
- Weighted score = (sum of ratings + 4.3 × 3) / (review count + 3). Tie-break: more reviews, then name.
- No paid placement, ever.
- "Near you" is a separate section by distance; it does not change the main ranking.
- Suspended, inactive (unpaid) and unverified shops never appear in search.

**Reviews**
- One review per Done booking, by the client, immutable.
- Shop reply editable. Reports go to the admin queue; a reported review stays visible until admin decides.

**Subscription**
- One plan, one price, 90-day trial, cancel anytime effective at period end.
- Plan status is changed only by the payment provider's verified webhook or by admin. The browser can never change it.
- Unpaid → inactive (hidden, no new bookings), data kept, reactivation on payment.

**Data**
- Vehicle and client details are snapshotted onto bookings; later edits never change history.
- Vehicle history matches by plate (case/space-insensitive), fallback make+model+year.

---

## 7. Notifications

### Push (both roles, after permission)
Permission is asked WhatsApp-Web style: in-app banner first, native browser prompt only on tap, never on page load. Status and manual control in Account. Multiple devices per user supported. Dead endpoints cleaned up automatically. iOS requires Add-to-Home-Screen; the banner says so.

| Event | Client gets | Shop gets |
|---|---|---|
| New booking request | — | ✓ (+ SMS if enabled) |
| Confirmed / declined / rescheduled / cancelled by shop | ✓ | — |
| Cancelled by client | — | ✓ |
| In inspection | ✓ | — |
| Quote sent | ✓ | — |
| Quote accepted / refused / partially accepted | — | ✓ |
| Quote expiring in 24 h | ✓ | ✓ |
| Quote expired | ✓ | ✓ |
| In progress | ✓ | — |
| Done — ready for pickup | ✓ | — |
| **Appointment reminder, 24 h before** | ✓ | — |
| New message | ✓ | ✓ |
| Document expiry (30 d, 7 d, day-of; once per threshold) | ✓ | — |
| Review request, the day after a job is done (10:00, once, only without a review) | ✓ | — |
| Service reminder, ~14 days before a service with an interval is due again (once per job; off in Account) | ✓ | — |
| New review / reply to review / report decided | reply → ✓ | review, decision → ✓ |
| Daily digest at opening (optional) | — | ✓ |
| Trial ending (7 d, 1 d), payment failed, account inactive | — | ✓ |
| Admin broadcast | ✓ | ✓ |

Every event also writes an **automatic message** into the client–shop thread where one exists, in the **recipient's** language.

### Email
Verification, resend, password reset, email-change verification, invoice/receipt, trial ending, payment failed, account suspended, staff invitation, reported-review notice to admin.

### SMS (shops, optional per shop)
New booking request. Provider: SMSO.

### In-app
Banners: email pending, push permission, location permission, document expiry, review request. **Unread badges** on Bookings and Messages tabs for both roles; reported-reviews badge for admin.

### Realtime
Bookings, messages, reviews, dashboard counters and admin lists update live over Supabase Realtime — no polling, no manual refresh. Auto-reconnect and resync after connection loss.

---

## 8. Data (summary)

profiles (role, display_id, verified flags, terms version) · shop_staff · shops (+ description, logo, split address fields, lat/lng, per-day hours, special closed dates, limits, fee, suspended, active) · shop_billing (legal_name, vat_id, reg_com, legal_address, vat_payer, bank_name, iban, billing_email, legal_rep — owner and admin only) · cars · bookings (+ snapshots, all statuses, no_show) · quotes + quote_items (with per-line approval) · reviews (+ reply, report) · threads · messages · favorites · history_reports (code, car snapshot, totals, payment, pdf) · push_subscriptions · notifications_log · subscriptions + invoices · service_catalog (DB-managed) · platform_settings · admin_audit_log.

Row Level Security on every table. Column-level grants where a role may change only some columns (e.g. client may change only a quote's decision, shop may change only a review's reply/report fields, nobody but the service role changes plan status).

---

## 9. External services

Email (Resend or Amazon SES, with SPF/DKIM/DMARC) · Web Push (VAPID) · SMS (SMSO) · Payments (Stripe) · Invoicing + e-Factura (SmartBill or Oblio) · **Geocoding** (address → coordinates; Google Geocoding or Nominatim) · Storage for logos (Supabase Storage) · Error monitoring (Sentry).

---

## 10. Quality rules (all screens)

- Every write button disables on tap, shows a spinner, submits once (idempotent on the server), and shows an inline error with "Try again" on failure — never a browser alert.
- Slim offline bar while the connection is down; the interface stays usable for reading.
- Lists show skeletons while loading; an empty state never appears before data has loaded.
- Session expiry during a write: a clear message and a sign-in action, keeping what the user was doing where feasible.
- Keyboard-accessible, visible focus ring, labels on every field, status never by color alone, tap targets ≥ 44 px, reduced motion respected, WCAG AA contrast.
- All times stored in UTC and displayed in Europe/Bucharest regardless of the device's time zone.
- US English for all English text.

## 11. Responsive rules (short)

- Mobile: fixed header, scrolling content, fixed bottom bar with 5 tabs per role.
- ≥1024 px: left sidebar (Account + Log out pinned at the bottom), content capped at 900 px, **lists stay single-column**; only day/time grids and the settings catalog gain columns.
- Public landing page at the root for visitors without an account.
- Full design tokens are in the separate design document.

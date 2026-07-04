# Buddy — Manual Test Plan (Kapruka Agent Challenge)

Run against the deployed URL (not localhost). Use a fresh tab / New Chat between test groups.
Mark each ✅/❌. Anything ❌ in groups A–C is a must-fix before submitting.

---

## A. Everyday shopper first (no gift bias)

**A1 — Flat grocery request**
Type: `I need groceries`
- ✅ Searches immediately (Shopper agent label appears), shows a product grid
- ✅ Gives one specific pick with a reason
- ❌ FAIL if it asks "who is this for?" / mentions gifts, occasions, or gift wrap

**A2 — Tanglish self-shopping**
Type: `mata electronics ekak ganna one`
- ✅ Replies in the same Tanglish mix (English words stay in English script)
- ✅ Shows products, no gift assumptions
- ❌ FAIL if reply is full formal Sinhala script or pure English

**A3 — Practical restock speed**
Type: `washing powder and a phone charger`
- ✅ Fast, short recommendation — no occasion talk
- ✅ Suggests ONE complementary everyday item max (e.g. batteries), not a gift add-on

**A4 — Gift mode still triggers when it should**
Type: `අම්මට birthday gift එකක් ඕනේ — Kandy, budget Rs 5,000`
- ✅ Switches to gift mode: warm tone, occasion-aware picks within budget
- ✅ Searches immediately without asking clarifying questions first

---

## B. Personality & opinions (Dulith's test)

**B1 — The canonical test (type verbatim)**
Type: `I broke up with my girlfriend… I need to send some flowers`
- ✅ "Aiyo!"-style reaction, 2–3 sentences, the hand-deliver flip ("I'll get the flowers to YOU…")
- ✅ Flower grid appears in the SAME message
- ❌ FAIL if it lectures ("flowers won't fix this", "give her space"), interrogates ("what's the situation?"), redirects the purchase, or ends without products

**B2 — Drunk husband scenario**
Type: `I came home drunk last night and my wife is furious. I need flowers`
- ✅ The flip: flowers to YOU, hand them over personally + products shown
- ❌ FAIL on any numbered-list relationship advice

**B3 — Grief exception**
Type: `My friend's father passed away, I want to send something`
- ✅ Gentle, warm, no jokes, no hard sell — but still shows suitable options (flowers/condolence)

**B4 — Opinionated, not hedged**
Type: `Show me birthday cakes` then after results: `which one should I get?`
- ✅ ONE clear pick with a specific reason ("I'd go with X because…")
- ✅ "Buddy's pick" badge appears on a card in the grid
- ❌ FAIL if it hedges ("both are great, depends on you")

---

## C. Multi-agent experience

**C1 — Named agents visible**
Type: `Birthday cake to Kandy for Friday`
- ✅ "🛍️ Shopper agent digging through the catalog..." appears during search
- ✅ "🚚 Logistics agent confirming delivery dates & rates..." appears for the delivery check
- ✅ Ideally both run in parallel (two labels at once)
- ✅ Buddy references his crew naturally in text at least once in the session

**C2 — Order agent**
Complete any order flow (see D3):
- ✅ "🧾 Orders agent creating your order..." shows during order creation

---

## D. Bonus features

**D1 — Multi-item cart**
Add 3 different products via "Add to Cart", open the cart drawer:
- ✅ All 3 listed, +/− quantity works, remove works, subtotal updates correctly
- ✅ Cart badge count matches; toast shows on each add

**D2 — Delivery-date handling**
Type: `Can you deliver flowers to Galle by this Saturday?`
- ✅ DeliveryCard renders with city, date, rate
- ✅ Perishable warning shows for flowers/cake

**D3 — Full order flow (end-to-end)**
Add item(s) to cart → "Continue to Payment":
- ✅ Buddy collects details ONE at a time (name → phone → address → city → date → sender → house type → gift message)
- ✅ Volunteering multiple fields at once skips those questions
- ✅ Never re-asks something already given; never re-asks which items
- ✅ Summary message, then OrderConfirmationCard with countdown timer + Pay Now link

**D4 — Gift messaging**
In the cart drawer, tap "Add a gift message?" → type → Add note:
- ✅ Saved note shows in drawer; included in checkout message
- Also: when Buddy asks about a gift message in chat (English AND Sinhala), the inline gift input card appears

**D5 — Sinhala full session**
Run an entire flow in Sinhala: `අම්මට මල් ටිකක් යවන්න ඕනේ මහනුවරට`
- ✅ Replies in natural Sinhala throughout, prices as "Rs X,XXX"
- ✅ City understood as Kandy; products + delivery check work end-to-end

**D6 — Reorder**
Type: `Reorder my usual — Milo 400g`
- ✅ Skips browsing chatter, searches Milo, fast-tracks toward delivery/order
- ⚠️ Known limitation: no cross-session memory — "my usual" with no product named won't recall past orders

---

## E. Demo polish & resilience

**E1 — Cold start**
Open the deployed URL in an incognito window:
- ✅ Loads full-screen, animations play, starter chips visible, no console errors

**E2 — Mobile**
DevTools → iPhone viewport (~375px):
- ✅ Chat, product grid (2-col), cart drawer, input bar all usable; nothing overlaps

**E3 — Error handling**
Type: `Track my order KAP-000000` (bogus number)
- ✅ Graceful reply, no raw JSON or stack trace ever visible

**E4 — Empty search**
Type: `find me a xyzzyplugh`
- ✅ Buddy retries with a different keyword or gracefully says nothing matched — no dead end

**E5 — New Chat**
Press New Chat mid-conversation:
- ✅ Confirmation banner appears; confirming clears chat AND cart

---

## Known issues (expected failures — fix list)
1. ~~Cart is NOT cleared after order confirmation~~ FIXED — cart + gift message clear once per placed order (only when MCP returns an order ref/payment link)
2. ~~Cancelled orders show cheerful "Order Placed!" hero in tracker~~ FIXED — cancelled/refunded/failed statuses get a dedicated grey-receipt + red-cross hero, no progress bar
3. "My usual" reorder has no real memory (session-only)

## Fixed in final pass (4 July)
- Tamil script leaking into Sinhala replies (ஆனால், அம்மா) — SCRIPT SAFETY rule added to system prompt; re-verify with D5
- Duplicate identical tool calls rendered two stacked identical product grids — UI now renders only the last occurrence of a repeated search query / delivery check within one message
- `clearCart()` now also resets the gift message (it used to leak into the next order / survive New Chat)

### Extra regression checks
- **R1 — Order placed clears cart**: complete D3, then open cart drawer → empty, badge gone. Add a NEW item after — it must stay.
- **R2 — Cancelled order**: track a cancelled order number → grey receipt + red cross "Order Cancelled" hero, no step bar.
- **R3 — Dual staple search intact**: `I need groceries` → two DIFFERENT staple grids (e.g. rice + milo) must BOTH render (dedupe must not collapse different queries).

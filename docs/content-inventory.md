# Vida Latina: content inventory

Collected 25 November 2026. This is everything Vida Latina currently publishes about itself, rewritten in plain English, with duplicates merged and contradictions flagged. It is the starting point for deciding what the new EmDash site shows and how.

## Sources

| Source | What was fetched | Notes |
| --- | --- | --- |
| vidalatinajapan.com | All 8 live pages: home (Japanese and English), lessons, events, venue hire, about, contact, links, media | Hand-written static HTML, mostly Japanese. `shop.html` and `subpage.html` are linked but return 404. No sitemap or robots.txt. |
| Flyer images on the site | November and December 2026 schedule calendars, venue hire collage | The weekly timetable exists only as images, so it was read off the flyers. |
| Instagram @vidalatinajapan | Profile plus the 200 most recent posts (26 September 2025 to 23 November 2026), via Apify `apify/instagram-scraper` | Saved in `research/instagram/`: `posts.json` (captions and stats), `images/` (every image, full size, not committed to git), and `index.html`, a local gallery for browsing them. 145 posts are the studio's own; 55 are collaborator posts shown on its grid (Mio, the puppet theatre, guest artists). |
| Earlier Claude artifact | Text only (English and Japanese copy) | Its copy is a cleaned-up version of the same site and Instagram facts. Images ignored as requested. |

Not fetched: Facebook page and events, YouTube channel, the three old blogs, the other Instagram accounts.

## 1. Who they are

- **Name:** Vida Latina Dance Co. (written VIDA LATINA™ on flyers). The logo says "Est. 2002".
- **What it is:** a Latin dance studio that is also a bar, a small theatre and a live music venue, all in one room. Instagram lists the business category as "Bar". They also call it a "home of artists".
- **Owners and instructors:** Lenny (from Santiago, Chile) and Mio (from Hiroshima). They met in Brisbane, Australia, in 2002 and started dancing as a pair. They have taught professionally for more than 20 years.
- **Timeline:**
  - 2002: Lenny and Mio start dancing together in Brisbane.
  - 2005: they open a studio in Brisbane, train dancers, and tour stage shows that mix Latin dance with acrobatics.
  - 2011: they move to Japan and open in Osaka (Juso).
  - 30 July 2015: the studio moves from Juso to the current, larger space in Awaza.
  - October 2026: 24th anniversary party.
- **Mission, in their words:** bring Japan and the world closer through dance, give people a place to meet through dancing, train dancers, collaborate with artists, and produce shows.
- **Languages:** you can talk and practise English and Spanish with native speakers at bar time. The home page also mentions Italian.
- **Other people:** Na-ko (dancer and instructor, performs with Mio), the Vida Latina Dancers show team (own Instagram account), and Mio also works as DJ Mio, as a pianist, and designed the current site.
- **Tone:** warm, exclamation-heavy, bilingual. Every caption says beginners and solo visitors are welcome and that you will make friends.

## 2. What they offer

There are six distinct things a visitor can buy or join. The current site scatters these across pages; this list is the de-duplicated version.

### 2.1 Weekly group lessons with a party

Every class night follows the same shape: a one-hour lesson, then a social dance party on the same floor. Every price includes one drink.

| Day | What | Times | Price |
| --- | --- | --- | --- |
| Monday | Closed (sometimes open on public holidays) | | |
| Tuesday | Bar time and social dancing, no class, no booking needed | 19:00 to 23:00 | ¥1,500 |
| Wednesday | Zouk, then salsa or bachata (alternating weeks), then party | 19:00 zouk, 20:00 salsa or bachata, 21:00 to 23:00 party | ¥3,500 two classes, ¥3,000 one class, ¥2,000 party only |
| Thursday | Salsa On1 (1st, 3rd, 5th weeks) or bachata (2nd, 4th weeks), then party | 19:30 class, 20:30 to 23:00 party | ¥3,000 class and party, ¥2,000 party only |
| Friday at the studio | Bachata, then salsa, then party | 19:00 bachata, 20:00 salsa, 21:00 to 24:00 party | ¥3,500 two classes, ¥3,000 one class, ¥2,000 party only |
| Saturday | Bachata or salsa (alternating weeks), then party. Some Saturdays are special events instead. | 19:30 class, 20:30 to 24:00 party | ¥3,000 class and party, ¥2,000 party only |
| Sunday | Closed | | |

- Taught by Lenny and Mio. Wednesday zouk is marked "NEW" on the site.
- Booking is asked for in advance, by phone or email. If they miss a call they call back.
- Public holidays get one-off specials, sometimes in the daytime (for example 20 July: lessons at 13:00 and 14:00, party until 18:00).
- Nights with guest DJs or artists are priced separately.
- The last week of July was a break with make-up sessions on other days, so the timetable is not perfectly regular.

### 2.2 Monthly hotel nights

On two Fridays a month the night moves to a hotel and the Awaza studio is closed.

| Night | Where | Times | Price |
| --- | --- | --- | --- |
| W Osaka Salsa & Latin Dance Night (Vol. 22 in December 2026) | Living Room, W Osaka, 4-1-3 Minami Semba, Chuo-ku | 19:00 beginner salsa lesson, 20:00 to 23:00 DJ party | ¥3,000 general, ¥4,000 seated in the sofa area. One drink, lesson and party included, as are tax and the 15% service charge. |
| Moxy Latin Dance Party (Vol. 7 in December 2026) | Moxy Osaka Honmachi, 2-2-9 Kawaramachi, Chuo-ku | 19:00 beginner salsa and bachata with Mio (30 minutes each), 20:00 to 23:00 party with DJ Mio | ¥2,500 with lesson and one drink. Food available at extra cost. |

- W Osaka is usually the 1st Friday, but in December 2026 it is the 2nd Friday (11 December), and the studio is open on the 1st.
- Moxy is the 3rd Friday. It started at Honmachi in June 2026 on 2nd Thursdays and moved to 3rd Fridays in September.
- The older Moxy Osaka Umeda party ran from November 2021 and ended on 21 August 2026.
- Moxy Honmachi also hosts their New Year's Eve party: 31 December, 20:00 to 01:00, lesson, dance show at 22:00, countdown. ¥3,500 general, ¥2,500 for hotel guests, with one drink and buffet; 180 minutes of free-flow drinks for ¥2,000 more.

### 2.3 Private lessons

One hour with Lenny and Mio teaching together, which they describe as rare. The price is the same if you ask for only one of them.

| Group size | Price per person, per hour |
| --- | --- |
| 1 person | ¥15,000 |
| 2 people | ¥11,000 |
| 3 people | ¥9,000 |
| 4 people | ¥8,000 |
| 5 or more | Ask |

- Prices were revised in May 2024.
- Packs: 5 lessons for 5% off (valid 6 months), 10 lessons for 10% off (valid 12 months).
- Styles: salsa On1, bachata, Brazilian zouk, kizomba, Brazilian samba, ladies styling, Latin fitness.
- Who it suits: people who want their own pace or schedule, faster progress, review of group classes, detailed styling or leading work, a wedding dance, competition preparation, or a path to teaching professionally.

### 2.4 Special events, concerts and shows

The room turns into a small theatre or live house. These are a mix of their own productions and events run by outside artists.

Upcoming at the time of collection:

| Date | Event | Details |
| --- | --- | --- |
| Fri 27 Nov | Gabriel Palatchi, solo piano | Doors 19:00, start 20:00. ¥4,000 booked, ¥4,500 at the door, plus a ¥500 drink. |
| Fri 11 Dec | W Osaka Salsa & Latin Dance Night Vol. 22 | See hotel nights. |
| Fri 18 Dec | Moxy Latin Dance Party Vol. 7 | See hotel nights. |
| Sat 19 Dec | Jazz Book Lounge Vol. 1 | 18:00 to 22:00 reading lounge with a jazz DJ, then social time until midnight. ¥2,000 booked, ¥2,500 at the door, with one drink. Bring your own food and a book in any language. |
| Sun 20 Dec | Lingo English Puppet Theatre, Christmas show | Kids' show in English. Doors 13:00, shows at 13:30 and 14:15. Booked by DM to the organiser. |
| Sat 26 Dec | Gozalo, Latin and flamenco trio | Doors 18:30, start 19:00. ¥3,000 cover, drinks extra, bring your own food. |
| Thu 31 Dec | New Year's Eve Latin Party at Moxy Osaka Honmachi | See hotel nights. |

Recurring formats worth their own treatment:

- **Open Stage:** an open-mic style show for dancers, singers and musicians of any level. Three so far in 2026 (9 May, 29 August, 3 November). Performers pay ¥3,500 to enter (cover and one drink, second piece ¥1,500 more, about 4 minutes each). Audience ¥3,000 plus a ¥500 drink, booking essential, with children's prices. These posts get the most engagement on Instagram.
- **Latin Potluck Party:** roughly monthly Saturday, presented by "Latin John". Bring your own food and drink, mini bachata class, party until midnight, ¥2,000 with one drink.
- **Lingo English Puppet Theatre:** a monthly daytime children's show in English run by Dean, who is also one of the Vida Latina dancers. Booked through the organiser's Google Form or DM.
- **Their own dance shows:** "IKIGAI" by the Vida Latina Dancers (May 2026), "Dreams, Love, Passion" (2020). The home page claims a show once a month.
- **Guest workshops and concerts:** fusion belly dance, flamenco, Latin jazz, tap, kizomba weekends, puppet shows, jazz nights, yoga nidra, a vogue ball.

The events page also carries about 250 past-event flyers going back to 2022, as images with no text.

### 2.5 Venue hire

The whole floor is rented out, with everything included.

- **Space:** main room 80 m², dressing room 10 m² with dressing tables. 7th floor.
- **Capacity:** 40 seated (concerts, recitals), 80 standing (dance parties).
- **Equipment:** stage lighting, sound system, red-curtained stage, grand piano, drum kit, bar counter, a sprung dance floor built for dancers, a full mirror wall. The flyer also shows aerial silk rigging in use.
- **Rates, tax included (confirmed by Lenny, 26 November 2026; he will still check them with Mio):** 2 hours ¥24,000, 3 hours ¥36,000, 6 hours ¥60,000, 12 hours ¥90,000 (the full day is 12 hours, not 9: corrected by Lenny on 2 December 2026). The minimum is 2 hours. The old website said 12 hours for ¥90,000. Time slots are flexible.
- **Online booking:** the studio's Spacemarket listing, https://www.spacemarket.com/p/BKRe87NGw-Mhzy_p (from Lenny, 2 December 2026; the old site's rental page links to it three times).
- **Drinks:** one ¥500 drink per guest is added on top. Further drinks are paid at the bar.
- **Staff:** reception staff included on request.
- **Used for:** recitals for dance and music schools, concerts, theatre, video and photo shoots, birthday and year-end parties, seminars, aerial shows.
- **How to book today:** phone, email, or Instagram DM.

### 2.6 Bar time

Tuesdays are the pure bar night: ¥1,500 with one drink, no reservation, social dancing if you like. On Saturdays after a workshop the room also runs as a bar until midnight.

### 2.7 Private Latin party package

Found only on Instagram (November 2025), not on the website. It sits between a class and a full venue hire, and is the easiest thing they sell to book and pay for online.

- A one-hour dance lesson in a style the group chooses (salsa, bachata, Brazilian zouk or kizomba), then a two-hour party.
- Music by the house DJ, or the group's own Spotify playlist.
- Minimum 10 people, ¥3,000 per person including one drink.
- Available Monday, Tuesday, Thursday and Saturday, by arrangement.
- Add-on: a dance show by Lenny and Mio, ¥5,000 for one dance or ¥10,000 for two.

### 2.8 Things the older posts add

- **The rooftop.** The building has a roof terrace one flight up from the 7th floor. They ran "International Social and Latin Dance Party on the Rooftop" picnics there in autumn 2025 (Vol. 3 on 25 October), with the after-party downstairs. It is a selling point the website never mentions.
- **IKIGAI, their own theatre show.** A seated show by the Vida Latina Dancers (Lenny and Mio, Dean, Na-ko), limited to 20 guests. Two short stages, then a party. ¥3,500 plus a ¥500 drink, booking essential. Ran in March, April and May 2026.
- **The potluck party is recent.** It started in November 2025 as the "International Latin Potluck Party", ran from late afternoon at first, and settled into a monthly Saturday. Guests bring food and drink; the after-party is bar-only for drinks.
- **W Osaka history.** The night started in March 2025, ran on Saturdays until early 2026, then moved to the 1st Friday. The first anniversary in March 2026 had a semi-formal dress code. The seated price was lowered in spring 2026. Dates shift at the hotel's request (May and December 2026 were both 2nd Fridays).
- **Spanish.** Through late 2025 and early 2026 many captions were in three languages: Japanese, English and Spanish.
- **Guest teachers use the room on a schedule.** In October 2025 a Cuban dance company from Nagoya taught Cuban casino there every Tuesday, with its own prices.
- **Walk-in visitors from abroad.** A steady stream of "thank you for visiting" posts with travelling dancers from other countries. Tourists and visiting dancers are a real audience, which strengthens the case for a good English site and an obvious "what's on tonight".

## 3. Practical information

- **Address:** Peony Building 7F, 4-3-16 Itachibori, Nishi-ku, Osaka 550-0012 (〒550-0012 大阪市西区立売堀4丁目3−16 ピオーニビル7F)
- **Access:** 2 minutes on foot from exit 2 of Awaza Station on the Osaka Metro.
- **Opening:** Tuesday to Saturday evenings. Closed Sunday and Monday except some public holidays.
- **Phone:** 090-8574-3272 (a mobile number)
- **Email:** vidalatinajapan@hotmail.com
- **Channels:**
  - Instagram: @vidalatinajapan (studio), @vidalatinadancers (show team), @lennyandmio, @mio_vidalatina, @na_ko.latindance
  - Facebook: facebook.com/vidalatina.osaka.japan, also used for event listings
  - YouTube: @VidaLatinaLive
  - Old blogs, probably dormant: Ameblo, Blogspot, Tumblr
- **Press:** Osaka Nichinichi Shimbun (23 March 2024), the TV programme "Konohen Traveler" (31 March 2012), Dance View magazine (February 2012, written when the studio was still in Juso), listed on osaka.com.
- **Videos on the site:** three YouTube clips of Lenny and Mio (a salsa improvisation at a Victor Manuelle concert at Namba Hatch, a zouk piece, a bachata piece).

## 4. What Instagram tells us

- 2,655 followers, 1,274 posts, business account. The bio is the tightest summary they have: Latin bar and dance school, 2 minutes from Awaza, hire prices and capacity, "Lessons and hire: DM us".
- About 14 posts a month. Every caption is bilingual, Japanese first.
- What they post, roughly in order of frequency:
  1. Event flyers with the full details pasted into the caption. The W Osaka and Moxy text is re-posted three or four times a month, nearly word for word.
  2. The monthly schedule calendar, posted around the 1st and re-posted when it changes.
  3. Thank-you recaps after events, usually a reel.
  4. Performance clips of Lenny and Mio.
  5. Posts by guest artists and hirers that tag the studio.
- What performs best: real photos and recap reels, not flyers. The top posts were a photographer's Open Stage set (121 likes), the farewell to the Moxy Umeda night (110), a simple "come and meet us in Osaka" portrait (105), and the Halloween party photos (103). Reels get 600 to 3,200 plays. Flyer posts sit around 10 to 30 likes.
- Instagram is the live source of truth. The website is updated by hand afterwards, with the same flyers uploaded again.
- A photographer, @tsumuri_f5, shot Open Stage Vol. 3 well. Those are the best current photos of the room and would need permission and credit.
- Over the 200 posts: 102 carousels, 63 videos, 35 single images. The rate holds at 10 to 20 posts a month all year.
- Video is a third of the feed and has no home on the current site beyond three old YouTube embeds. Short clips of Lenny and Mio teaching and dancing are their best advertisement (the top reels reach 3,000 plays or more).
- Images from other people's posts (guest artists, photographers, hirers) belong to them. Only the 145 posts from the studio's own account are clearly theirs to reuse.

## 5. Duplicates and contradictions to resolve

**Repeated content**

- Phone and email appear on every page, several times on some.
- The W Osaka event block is pasted in full on both the lessons page and the events page, and again in every Instagram caption.
- The schedule flyer, the weekday flyers and the Moxy block appear on both the lessons and events pages.
- The same YouTube videos are on the about page and the lessons page.
- The address and booking line are retyped into each event.
- The English home page is a partial copy of the Japanese one, and the inner pages mix both languages in one column.

**Contradictions and errors**

- The lessons page headline for bachata Thursdays says "Every 4th Thursday, salsa lesson" in English, while the Japanese says 2nd and 4th Thursdays, bachata.
- The Friday rule is stated as "2nd, 4th and 5th Fridays at the studio, 1st at W Osaka", but December 2026 breaks it.
- "Est. 2002" on the logo, studio founded 2005, Osaka since 2011, this room since 2015. All true, but the site never explains it in one place.
- The 2-hour hire rate is only on Instagram.
- The home page says there is a show once a month; the 2026 calendar does not show that.
- The home page links to a shop page that does not exist.
- The move from Juso in 2015 is still shown as a news notice on the contact page.

**Things nobody has written down**

Answered from our own experience as a regular (25 November 2026). Worth a quick confirmation from Lenny and Mio before publishing, but good enough to draft the FAQ.

- **Class languages:** classes are taught in English and Japanese. Mio speaks both. Lenny speaks English, and probably Spanish.
- **What to wear at the studio:** no hard rules. It is a dance night, so dressing for it is appreciated: a dress is lovely, jeans and a T-shirt are fine too.
- **What to wear at W Osaka:** stricter. Men should wear long trousers, not shorts, and proper shoes. No running shoes; clean sneakers are fine.
- **Trial lesson:** there is no trial price. The "trial lesson" wording on the media page just means a first visit at the normal price.
- **Payment today:** cash only, for everything (confirmed by Lenny, 26 November 2026).
- **Private lessons:** cancel at least 48 hours before, or the deposit is lost (confirmed by Lenny, 26 November 2026). The rule for venue hire is still open.
- **Events:** every event has a booking price and a door price, unless it says booking only.
- **Photos:** @tsumuri_f5's Open Stage photos may be used with credit.
- **Advance booking discount:** some events have a cheaper pre-booked price, but it is most likely just a name on a list, with payment still made in person on the night.

- **Walk-ins:** a first-timer can walk in to a regular class night without booking. Special events are different: they may require a booking or be full, so people cannot count on joining at the door.

Still unknown:

- Whether cards or QR payments are accepted at the bar.
- Cancellation rules for private lessons and venue hire.

## 6. How the new site could be organised

The core problem is that a visitor has three questions, and today each needs digging through flyers: what is on tonight or this week, how much is it, and how do I book. Structure the site around those.

**Proposed pages**

| Page | Job | Replaces |
| --- | --- | --- |
| Home | Say what this is in one line, show this week, show how a first night works, lead to booking | Home (both languages) |
| Schedule | The month as real text, not an image: every night, where it is, what it costs | The calendar flyers on two pages |
| Lessons and prices | Group classes, private lessons, packs, FAQ | Lessons page |
| Events | Upcoming special events as cards with their own pages; a short archive | Events page and its 250 flyers |
| Venue hire | Specs, rates, photos, uses, availability enquiry | Venue hire page |
| About | Lenny and Mio, the timeline, the team, press, videos | About, media and links pages |
| Access and contact | Map, directions, opening days, every contact channel | Contact page |

**Content worth storing as structured data instead of page text**

- **Events:** title, date, start and end, venue (studio, W Osaka, Moxy Honmachi), price tiers, organiser, flyer image, booking link. One record feeds the home page, the schedule, the events page and a shareable event page.
- **Weekly pattern:** the recurring nights by weekday and week-of-month, with exceptions. The monthly calendar could then be generated instead of drawn.
- **Venues:** the three addresses, written once.
- **Prices:** group, private, packs, hire, written once and reused.
- **Contact details:** written once in site settings.

The current template has no events collection and only marketing blocks, so events and the schedule are the main schema work.

**Language:** Japanese and English are both needed everywhere. Two clean language versions are better than the current mixed columns.

## 7. Contact and Instagram together

They answer enquiries by Instagram DM, phone and email. The site should send people to the channel they already watch.

- **One "Message us" action everywhere**, opening an Instagram DM directly through `ig.me/m/vidalatinajapan`. Offer email and a tap-to-call link beside it for people without Instagram.
- **Context-aware buttons:** "Ask about this event", "Ask about hiring the venue", "Book a private lesson". Instagram cannot pre-fill a DM, so each button can copy a short message for the visitor to paste, or the page can simply tell them what to include (date, time, number of people).
- **LINE is worth asking about.** Most small businesses in Japan take bookings through a LINE official account, and Japanese customers who are not on Instagram will expect it. They do not appear to have one.
- **Show Instagram on the site without making it the source of truth.** A "latest from Instagram" strip using the six most recent posts, linked out. Because they have a business account, this can come from the official Instagram API, or from a scheduled scrape as done for this document.
- **Reverse the workflow.** Today they design a flyer, post it, then hand-edit the website. If an event is entered once in the admin, the site can produce the event page and a ready-made bilingual caption to paste into Instagram. That removes the retyping that causes the errors in section 5.
- **Give Instagram better links.** The bio link can point at a schedule or "this week" page, and each event gets a short URL to put in captions and stories.
- **A short enquiry form for venue hire**, since those enquiries need the same five facts every time (date, hours, headcount, type of event, equipment). It can send an email and still offer DM as the alternative.

## 8. Booking and online payment

**Online payment is the one thing the new site adds that they do not have at all.** Today everything is cash at the door. Even the "pre-booked" event price is a name on a list that is paid in person, so they carry the no-show risk and guests need cash. Paying online turns a reservation into a real ticket: the advance price becomes a reason to buy now, the door list builds itself, and visitors from abroad can pay by card.

Each product needs something different, so one system for everything is probably the wrong shape.

| Product | What the customer needs | Suggestion |
| --- | --- | --- |
| Regular class nights | Know it is on, turn up, pay at the door | Walk-ins are welcome, so say so plainly: "No booking needed, just come". No prepayment. The current site asks for advance booking, which is stricter than what actually happens. |
| Hotel nights | Reserve, especially the seated W Osaka tier | Reserve online; pay online for the seated tier, since seats are limited. |
| Special events and concerts | A ticket, with the cheaper advance price | Online ticket sales. Their events already have advance and door prices, which is exactly what prepayment is for. |
| Open Stage | Performer entry and audience tickets | Entry form plus payment; audience tickets as above. |
| Private lessons | A time agreed with Lenny and Mio | Request form with preferred times, confirmed by them, then a payment link. Lesson packs (5 and 10) sold online. |
| Venue hire | Availability, a quote, a deposit | Enquiry form, optional availability calendar, deposit by payment link after they confirm. |
| Private Latin party | A date, a headcount, a style | The best candidate for full online booking: fixed per-person price, fixed format, fixed days. Pick a date, enter the headcount, pay a deposit. |

**Payment options to evaluate**

- **Stripe:** hosted checkout and payment links, works in Japan, supports cards and konbini payment. Fits a Cloudflare-hosted site well because nothing sensitive touches our server.
- **Square:** also available in Japan, and would cover the bar and door takings with the same account if they want a card reader.
- **Japanese booking services** such as STORES Reservations or RESERVA: class booking, tickets and passes out of the box, in Japanese, embedded or linked from the site. Less work, less control over the design.
- **Peatix:** widely used in Japan for event tickets, and guests may already have accounts.

A reasonable first version: structured events and schedule on the site, DM, email and phone for class reservations, and payment links for event tickets and lesson packs. Then decide on a full booking system once we know how many people actually prepay.

## 9. Questions for Lenny and Mio

1. Which of these do you want to take money for online first: event tickets, lesson packs, private lessons, hire deposits?
2. Answered: walking in to a regular class night is fine. Which events need a booking, and do any have a capacity limit we should show?
3. Answered: there is no trial price.
4. Is the 2-hour hire rate (from ¥24,000) official, and are there hourly rates between 2 and 6 hours?
5. Who updates the site, and how often? Would entering each event once in an admin screen be acceptable if it also produced the Instagram caption?
6. Do you have, or want, a LINE official account?
7. Answered in section 5: English and Japanese in class; no dress rules at the studio, smarter at W Osaka. Please confirm the wording.
8. Payment is cash at the door today. Would you accept online prepayment, and are you happy to pay a card fee of roughly 3 to 4% on those sales? Should the advance price only apply when paid online?
9. Which photos may we use, and can we credit and use @tsumuri_f5's Open Stage photos?
10. Should outside organisers (puppet theatre, potluck, guest concerts) appear on your site as your events, with their own booking links?
11. Is the past-events archive worth keeping, and how far back?

## 10. Next step

Design research is written up in `docs/design-research.md`: references from Japan and abroad, the patterns to adopt, and a proposed visual direction.

import { TemplateId } from "@/types/website";

export interface TemplateSeoContent {
  title: string;
  description: string;
  h1: string;
  keywordTarget: string;
  whoItIsFor: string;
  recipientSteps: { title: string; detail: string }[];
  includedSummary: string;
  faqs: { q: string; a: string }[];
}

export const TEMPLATE_SEO_CONTENT: Record<
  Exclude<TemplateId, "quiz" | "scratch" | "wheel" | "likely" | "wrapped">,
  TemplateSeoContent
> = {
  proposal: {
    title: "Will You Marry Me Proposal Website Template | LoveLink",
    description:
      "Create a private will you marry me proposal website with an open-book love letter, 60-second voice note, playful runaway No button, and printable QR card from ₹49.",
    h1: "Will You Marry Me Proposal Website",
    keywordTarget: "will you marry me proposal website",
    whoItIsFor:
      "Built for partners planning an unforgettable proposal, Valentine ask, or commitment milestone. Instead of sending a plain text or generic card, this will you marry me proposal website turns your real story, couple photos, and recorded voice into an intimate reveal they can revisit forever.",
    recipientSteps: [
      {
        title: "1. Deep Burgundy Velvet Envelope Reveal",
        detail:
          "Your partner opens the private link or scans your QR card to see a wax-sealed cotton-paper envelope addressed with their name. Tapping the seal unfolds your heartfelt proposal note.",
      },
      {
        title: "2. Open-Book Photo Spread & Personal Voice Note",
        detail:
          "Inside, your favourite couple photos appear beside your letter while your 60-second recorded voice note plays on an animated waveform player — letting them hear the emotion in your voice.",
      },
      {
        title: "3. Interactive 'Will You Say Yes?' Moment",
        detail:
          "At the climax, a playful interactive prompt invites them to answer. Clicking 'No' playfully dodges away, while tapping 'Yes' celebrates the moment with floating hearts.",
      },
    ],
    includedSummary:
      "Starts at ₹49 one-time payment (no subscription). Includes up to 5 photos free (expandable up to 20 photos in +₹10 packs of 5), your 60-second personal voice note, and 3 downloadable PNG QR keepsake cards (Burgundy Velvet, Cream Wax Seal, and Blush Linen). Optional +₹10 add-ons include a custom /s/your-name link and a secret password lock.",
    faqs: [
      {
        q: "How does the runaway 'No' button work on the proposal website?",
        a: "When your partner reaches the final proposal question, tapping or hovering over 'No' makes the button playfully dodge away so only 'Yes' can be selected.",
      },
      {
        q: "Can I record my real voice for the proposal?",
        a: "Yes. Every proposal website includes a built-in 60-second voice note recorder that you can preview before publishing.",
      },
      {
        q: "Is my proposal website hidden from Google Search?",
        a: "Yes. Every user-created /s/ page is marked noindex, nofollow by default, and you can add a +₹10 secret password lock for extra privacy.",
      },
      {
        q: "Can I print the QR card for a dinner or ring box?",
        a: "Yes. Right after checkout you can download 3 high-resolution PNG QR keepsake cards to print locally or tuck inside a ring box or bouquet.",
      },
    ],
  },
  birthday: {
    title: "Birthday Surprise Website for Girlfriend & Partner | LoveLink",
    description:
      "Build a birthday surprise website for girlfriend or partner with candlelit cake blowout, wish lanterns, 60-second voice note, and downloadable QR card from ₹49.",
    h1: "Birthday Surprise Website for Girlfriend & Partner",
    keywordTarget: "birthday surprise website for girlfriend",
    whoItIsFor:
      "Designed for anyone wanting a memorable midnight birthday wish or long-distance celebration. A birthday surprise website for girlfriend, boyfriend, or spouse replaces forgettable forwards with a warm, interactive keepsake built from your own photos, wishes, and voice.",
    recipientSteps: [
      {
        title: "1. Midnight Envelope & Birthday Greeting",
        detail:
          "They tap your private link at 12:00 AM (or scan the printed QR card on their cake box) to break the wax seal and read your personal birthday letter.",
      },
      {
        title: "2. Interactive Candlelit Cake Blowout & Wish Lanterns",
        detail:
          "Your partner taps to blow out glowing birthday candles, release warm floating wish lanterns, and listen to your 60-second recorded birthday voice note.",
      },
      {
        title: "3. Keepsake Photo Album & Printable Cards",
        detail:
          "They flip through your favourite shared memories in fast-loading WebP quality and can revisit the birthday page anytime from the same link.",
      },
    ],
    includedSummary:
      "Starts at ₹49 one-time with no recurring fees. Includes 5 photos free (up to 20 with +₹10 packs), a 60-second personal voice note, and 3 instant PNG QR card downloads. Add a custom /s/happy-birthday-name URL for +₹10 or a secret password lock for +₹10.",
    faqs: [
      {
        q: "Can I schedule or share the birthday website at midnight?",
        a: "Your link goes live immediately after checkout. Simply copy the link or QR card and send it on WhatsApp right at midnight.",
      },
      {
        q: "Are physical birthday cards shipped to an address?",
        a: "No, LoveLink is 100% digital. You get 3 instant PNG QR keepsake cards that you can share digitally or print locally.",
      },
      {
        q: "How many birthday photos can I upload?",
        a: "You can upload up to 5 photos in the ₹49 base plan, and add extra packs of 5 photos for +₹10 each up to 20 photos.",
      },
    ],
  },
  timeline: {
    title: "Love Story Timeline Website for Couples & Anniversaries | LoveLink",
    description:
      "Create a private love story timeline website featuring your first meet, favourite trips, 60s voice note, and printable QR card. Starts at ₹49, no subscription.",
    h1: "Love Story Timeline Website",
    keywordTarget: "love story timeline website",
    whoItIsFor:
      "Ideal for anniversaries, long-distance relationships, and couples who want to trace how far they have come. This love story timeline website organizes your relationship milestones — from your first chat to your favourite trip — into an emotional, scrollable chapter book.",
    recipientSteps: [
      {
        title: "1. Sealed Love Letter Opening",
        detail:
          "Your partner opens the burgundy velvet screen, taps the wax seal, and reads your opening dedication along with your special anniversary date.",
      },
      {
        title: "2. Milestone-by-Milestone Story Chapters",
        detail:
          "They scroll through your curated timeline chapters — first meeting, late-night calls, first trip, and promises for tomorrow — paired with your photos and 60s voice note.",
      },
      {
        title: "3. Private Dashboard & Anytime Revisit",
        detail:
          "Unlike social media posts, your timeline stays private. You can edit chapters or delete the page anytime via /manage.",
      },
    ],
    includedSummary:
      "One-time ₹49 base price includes 5 photos (expandable up to 20 in +₹10 packs), 60-second voice note, timeline chapter layout, and 3 downloadable PNG QR cards. Optional +₹10 custom link (/s/your-story) and +₹10 password lock.",
    faqs: [
      {
        q: "What milestones work best on the love story timeline website?",
        a: "Couples usually highlight their first conversation, first date, a memorable trip, overcoming distance, and a note for the year ahead.",
      },
      {
        q: "Can I update or delete our timeline later?",
        a: "Yes. Use your private edit link or visit /manage with your order email to update text, photos, or permanently delete the page.",
      },
      {
        q: "Can I protect our relationship story with a password?",
        a: "Yes. Add the +₹10 Secret Password Lock during checkout so only someone with your passcode can open the timeline.",
      },
    ],
  },
  reasons: {
    title: "Reasons I Love You Website — Interactive Love Jar Gift | LoveLink",
    description:
      "Make a reasons I love you website with an interactive love jar, heartfelt notes, 60-second voice note, and downloadable QR card. One-time ₹49, no subscription.",
    h1: "Reasons I Love You Website",
    keywordTarget: "reasons I love you website",
    whoItIsFor:
      "Made for partners who want to say all the little things they notice every day — the quiet habits, inside jokes, and moments of support. A reasons I love you website lets your girlfriend, boyfriend, or spouse draw note after note from an interactive love jar whenever they miss you.",
    recipientSteps: [
      {
        title: "1. Personalised Envelope & Voice Introduction",
        detail:
          "Your partner breaks the wax seal on your private LoveLink page, reads your main letter, and presses play on your 60-second personal voice note.",
      },
      {
        title: "2. Interactive Love Jar Notes",
        detail:
          "They tap the Love Jar to reveal each personal reason you adore them, accompanied by your shared couple photos.",
      },
      {
        title: "3. Printable QR Keepsake Card",
        detail:
          "Pair the page with one of 3 downloadable PNG QR cards so they can scan and pull a reason to smile on tough days.",
      },
    ],
    includedSummary:
      "Starts at ₹49 one-time. Includes the interactive Love Jar experience, 5 photos free (up to 20 with +₹10 packs), 60-second voice note, and 3 PNG QR keepsake cards. Optional +₹10 custom URL and +₹10 password lock available.",
    faqs: [
      {
        q: "How does the interactive Love Jar work?",
        a: "Your partner taps the Love Jar on screen to cycle through and reveal each heartfelt reason you wrote for them.",
      },
      {
        q: "Can I include inside jokes and personal memories?",
        a: "Yes! Every note, caption, and the 60-second voice recording can be customised with your own words and inside jokes.",
      },
      {
        q: "How fast do I receive my link and QR card?",
        a: "Immediately after checkout. Your live link and 3 downloadable PNG QR cards are ready on screen and emailed to you.",
      },
    ],
  },
  gallery: {
    title: "Digital Photo Album Gift — 3D Flip-Page Keepsake | LoveLink",
    description:
      "Turn your couple photos into a digital photo album gift with 3D flip pages, captions, 60-second voice note, and downloadable QR card from ₹49.",
    h1: "Digital Photo Album Gift",
    keywordTarget: "digital photo album gift",
    whoItIsFor:
      "Crafted for anniversaries, weddings, birthdays, and long-distance partners who have dozens of favourite photos sitting in phone folders. This digital photo album gift turns your snapshots into a tactile 3D flip-page book with your voice and captions.",
    recipientSteps: [
      {
        title: "1. Cotton-Paper Envelope & Letter",
        detail:
          "Your partner opens the sealed keepsake letter to see your dedication and hear your 60-second recorded voice note.",
      },
      {
        title: "2. 3D Page-Turning Photo Book",
        detail:
          "They flip through your memories page by page in crisp WebP clarity, complete with your personal captions beside each photograph.",
      },
      {
        title: "3. Downloadable Album & QR Cards",
        detail:
          "They can also view fullscreen photos and save your keepsake card PNGs as lasting mementos.",
      },
    ],
    includedSummary:
      "Starts at ₹49 one-time with 5 photos included free. Need more pages? Add extra 5-photo packs for +₹10 each (up to 20 photos total). Includes 60s voice note and 3 PNG QR cards; optional +₹10 custom link and +₹10 password lock.",
    faqs: [
      {
        q: "How many photos fit in the digital photo album gift?",
        a: "You get 5 photos included at ₹49, and you can add extra packs of 5 photos (+₹10 per pack) up to 20 photos.",
      },
      {
        q: "Do photos load quickly on mobile data?",
        a: "Yes. Images are automatically converted to lightweight WebP format so the flip-page album loads smoothly on mobile.",
      },
      {
        q: "Can I add a voice note over our photo album?",
        a: "Yes. A 60-second personal voice recording is included free with every LoveLink order.",
      },
    ],
  },
  wedding: {
    title: "Digital Wedding Invitation India with RSVP & Map | LoveLink",
    description:
      "Create a digital wedding invitation India with RSVP, Haldi/Sangeet/Shubh Vivah/Nikah schedule, Google Maps venue, countdown, and QR card from ₹199.",
    h1: "Digital Wedding Invitation India with RSVP",
    keywordTarget: "digital wedding invitation India with RSVP",
    whoItIsFor:
      "Designed for Indian couples and families celebrating Shubh Vivah, Nikah, Engagement, or Grand Reception. Instead of sending bulky PDFs that guests lose, a digital wedding invitation India with RSVP gives guests one royal, mobile-friendly link with every ceremony time, map pin, and WhatsApp RSVP.",
    recipientSteps: [
      {
        title: "1. Royal Crest Invitation & Live Countdown",
        detail:
          "Guests open a regal cream-and-gold invitation featuring the bride and groom names, parents' blessings, ceremony date and time, and a live countdown timer.",
      },
      {
        title: "2. Multi-Ceremony Schedule & Google Maps Venue",
        detail:
          "Guests view separate timings and dress codes for Haldi, Mehendi, Sangeet, Wedding / Nikah, and Reception, plus one-tap Google Maps directions and travel notes.",
      },
      {
        title: "3. WhatsApp RSVP & Downloadable QR Invite Card",
        detail:
          "Guests confirm their attendance directly via WhatsApp RSVP, and you get downloadable royal QR invitation cards to share on WhatsApp or print for family boxes.",
      },
    ],
    includedSummary:
      "Starts at ₹199 one-time (no subscription). Includes bride & groom portrait medallion, custom ceremony schedule, live countdown, Google Maps link, WhatsApp RSVP, couple gallery (5 photos free, up to 20), and downloadable QR wedding cards. Optional +₹10 custom /s/bride-weds-groom link.",
    faqs: [
      {
        q: "Can I add Haldi, Mehendi, Sangeet, and Nikah or Shubh Vivah timings?",
        a: "Yes. The wedding builder lets you customise ceremony occasion labels, dates, exact times, venues, and dress codes for each function.",
      },
      {
        q: "Does the wedding website include Google Maps and WhatsApp RSVP?",
        a: "Yes. You can paste your exact Google Maps link and WhatsApp RSVP number so guests can navigate and confirm attendance in one tap.",
      },
      {
        q: "Can I share a QR code card on printed sweets boxes or WhatsApp?",
        a: "Yes. You receive downloadable high-resolution PNG QR invitation cards immediately after checkout.",
      },
    ],
  },
  "ram-mandir": {
    title: "Ram Mandir Wedding Invitation Website | LoveLink",
    description:
      "Create an Ayodhya-inspired digital wedding invitation with a lamp-lit temple reveal, countdown, ceremony schedule, map and WhatsApp RSVP from ₹199.",
    h1: "Ram Mandir Wedding Invitation",
    keywordTarget: "Ram Mandir wedding invitation",
    whoItIsFor:
      "For couples who want Ayodhya-inspired artwork on a digital wedding invitation. Enter your actual venue and directions, wherever you are getting married. The temple is illustrated and is not the wedding venue or an endorsement.",
    recipientSteps: [
      { title: "Open the invitation", detail: "Tap to open the doors and see the couple’s names and wedding date above the lamp-lit temple illustration." },
      { title: "Reveal the date", detail: "Discover the countdown, family message and scratch-to-reveal date." },
      { title: "Plan the visit", detail: "Browse the ceremony schedule and photos, open the venue map or RSVP on WhatsApp." },
    ],
    includedSummary:
      "Starts at ₹199. Personalise names, date, venue, family details, photos and ceremony times in the same mobile and desktop wedding editor.",
    faqs: [
      { q: "Does my wedding have to take place in Ayodhya?", a: "No. The temple is the design. Add the city, address and directions for your actual wedding venue." },
      { q: "Can I replace the sample names and dates?", a: "Yes. Edit the names, wedding date, ceremonies, venues, dress codes and other details before checkout." },
      { q: "How much is the Ram Mandir wedding invitation?", a: "The base invitation is a one-time ₹199. Optional extras are shown before payment." },
    ],
  },
  kedarnath: {
    title: "Kedarnath Wedding Invitation Website | LoveLink",
    description:
      "Create a Kedarnath wedding invitation with animated temple doors, a Himalayan sunrise, your family blessings, ceremony schedule, venue map and WhatsApp RSVP.",
    h1: "Kedarnath Wedding Invitation",
    keywordTarget: "Kedarnath wedding invitation website",
    whoItIsFor:
      "For couples who want to bring a little of the Himalayas to their wedding. The artwork celebrates Kedarnath, while the invitation shows your own venue and directions, wherever you are getting married.",
    recipientSteps: [
      { title: "Open the temple doors", detail: "Guests tap the gold invitation button to see your names above Kedarnath at dawn." },
      { title: "Discover the date", detail: "Your invitation and family blessing accompany a countdown and a gold scratch card that reveals the wedding date and time." },
      { title: "Plan the visit", detail: "Guests can browse the ceremonies, look through your photos, get directions and reply on WhatsApp." },
    ],
    includedSummary:
      "Personalise your invitation with a portrait, a voice note, up to six ceremonies, directions and an optional WhatsApp RSVP number. Preview your changes on mobile or desktop before checkout.",
    faqs: [
      { q: "Can I use the Kedarnath theme for a wedding in another city?", a: "Yes. Enter the actual venue, city, address and map link. The Himalayan artwork stays the same." },
      { q: "Can we add a separate time and dress code for each event?", a: "Yes. Give each ceremony its own name, date, time, venue and dress code in the editor." },
      { q: "How do guests confirm attendance?", a: "Add your WhatsApp number, including the country code. Guests can enter their name and party size, then review and send the reply in WhatsApp." },
    ],
  },
  "royal-gateway": {
    title: "Royal Gateway — 3D Palace Doors Wedding Invitation | LoveLink",
    description:
      "Create a viral Royal Gateway digital wedding invitation with 3D opening peacock palace doors, golden sunset palace reveal, 4-arch countdown, gold Save-the-Date scratch card, and WhatsApp RSVP.",
    h1: "Royal Gateway — 3D Palace Doors Wedding Invitation",
    keywordTarget: "3D royal palace digital wedding invitation India",
    whoItIsFor:
      "Built for couples who want an unforgettable, cinematic wedding invitation that opens like a grand Rajasthani palace gateway. Guests tap the brass seal on carved peacock wooden doors to reveal a golden sunset palace, indigo mandalas, a gold Save-the-Date scratch card, and a royal scroll itinerary.",
    recipientSteps: [
      {
        title: "1. 3D Peacock Palace Doors & Sunset Reveal",
        detail:
          "Guests tap the ornate brass seal to swing open the carved wooden palace doors in 3D, revealing a golden Rajasthani palace under sunset clouds with bold couple typography.",
      },
      {
        title: "2. Indigo Mandala Arch Countdown & Gold Scratch Card",
        detail:
          "Framed by rotating indigo mandalas, four jewel-toned architectural arches count down to your wedding, followed by an interactive gold-foil Save-the-Date scratch card.",
      },
      {
        title: "3. Royal Festivities Scrolls, Map & WhatsApp RSVP",
        detail:
          "Guests glide through terracotta-and-gold ceremony scrolls with a swinging vintage wedding car timeline, view the Google Maps venue card, and RSVP in one tap.",
      },
    ],
    includedSummary:
      "Starts at ₹199 one-time (no subscription). Includes 3D opening palace doors, custom ceremony scrolls, 4-arch live countdown, Save-the-Date gold scratch card, bride & groom frames, Google Maps venue, WhatsApp RSVP, and downloadable QR cards.",
    faqs: [
      {
        q: "How is Royal Gateway different from the classic Royal Wedding Invite?",
        a: "Royal Gateway opens with interactive 3D swinging peacock palace doors, a golden Rajasthani palace sunset hero, indigo mandala medallions, a Save-the-Date scratch card, and hanging terracotta ceremony scrolls.",
      },
      {
        q: "Can I add Haldi, Mehendi, Sangeet, and Wedding or Nikah ceremonies?",
        a: "Yes! Every ceremony you add in the wedding builder automatically renders as a royal hanging scroll with date, time, venue, and dress code.",
      },
      {
        q: "Does it work smoothly on mobile phones via WhatsApp?",
        a: "Yes. Every 3D door animation, gold scratch foil, countdown arch, and map link is mobile-first and opens instantaneously inside WhatsApp's browser.",
      },
    ],
  },
};

// Confirmed real content (from the live site) vs. placeholder content is marked below.
// Swap PLACEHOLDER values once real brand assets/copy are supplied.

export const siteConfig = {
  name: "inKey DJ Collective",
  headline: ["Your night.", "Your DJ.", "Your kind of fun."],
  tagline: "Spinning Memories, Setting Vibes, Creating Moments.", // confirmed
  description:
    "Boutique wedding, corporate, and event DJs serving Austin and Tampa. Custom sets, pro sound and lighting, and a free consultation with the DJ you choose.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://inkeydjcollective.com",
  email: "info@inkeydjcollective.com",
  phone: "(512) 522-6023",
  phoneHref: "tel:+15125226023",
  areaServed: ["Austin, TX", "Tampa, FL"],
};

// Social profiles. Add Instagram, TikTok, Facebook, etc. here once the handles are confirmed.
// Verified Dec 10, 2026. The Facebook Page has no custom username yet, so it uses its numeric ID.
export const socialLinks = [
  { label: "Instagram", handle: "@inkeydjcollective", href: "https://www.instagram.com/inkeydjcollective/" },
  { label: "TikTok", handle: "@inkeydjcollective", href: "https://www.tiktok.com/@inkeydjcollective" },
  { label: "Facebook", handle: "inKey DJ Collective", href: "https://www.facebook.com/profile.php?id=61559005694887" },
  { label: "X", handle: "@inKeyDJs", href: "https://x.com/inKeyDJs" },
  { label: "Pinterest", handle: "@inkeydjcollective", href: "https://www.pinterest.com/inkeydjcollective/" },
  { label: "Twitch", handle: "inkeydjcollective", href: "https://www.twitch.tv/inkeydjcollective" },
];

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "The DJs", href: "/djs" },
  { label: "Your Night", href: "/your-night" },
  { label: "Moments", href: "/moments" },
  { label: "Find Your DJ", href: "/#match" },
  { label: "Vibe Recommender", href: "/vibe-recommender" },
  { label: "Book Now", href: "/contact" },
];

export const footerLinks = [
  { label: "Leave a Review", href: "/review" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms-of-use" },
];

// Only weddings carry a public starting price. Everything else is quoted.
export const pricing = {
  wedding: 3150,
  // The one price line on the home page, shown only after someone meets their DJ.
  quiet: "Weddings begin at $3,150. Everything else is quoted around your event.",
};

// Budget ranges offered on the booking form. The first cut is the wedding starting price.
export const budgetRanges = [
  "Under $3,150",
  "$3,150 – $5,000",
  "$5,000+",
  "Not sure yet",
];

export const consultationMethods = [
  "FaceTime",
  "Zoom",
  "Google Meet",
  "Phone",
  "In-person",
];

// Bios for DJ Musiek, DJ Rosé, and DJ Kickback are pulled from the live site.
// Andrew Venson's bio is adapted from an email he sent (Jun 25, 2024) into third person.
// Dec 2026: all four bios rewritten in the brand voice using only the facts and quotes above.
// city is where each DJ lives. Any of them can travel.
export const teamMembers = [
  {
    name: "James Nelson",
    role: "DJ Musiek — Music Experience Architect",
    city: "Austin",
    founder: true,
    icon: "compass",
    live: { label: "Watch DJ Musiek live on Twitch", href: "https://www.twitch.tv/dj_musiek" },
    bio: "Dayton, Ohio raised, Austin based, and 30+ years behind the decks. DJ Musiek learned the groove from Ohio Players and Bootsy Collins, then spent three decades connecting it to whatever the room needs now. Classic funk next to this year's hits, and somehow it all makes sense. To him, music is “a journey through time and emotion, a fusion of past and present that transcends boundaries.” He started inKey to bring DJs he trusts under one name.",
    photo: "/images/team/founder.jpg",
  },
  {
    name: "Andrew Venson",
    role: "DJ Skoolz — Rhythm Professor",
    city: "Austin",
    icon: "cap",
    bio: "New York born, California raised, and a Texan on and off since the '80s. DJ Skoolz has 20+ years of blending jazz, chillhop, and R&B, and he doesn't stop there. Latin, country, lite rock, reggae, happy hip-hop, house: if the crowd is feeling it, it's in play. He builds every set live, in the moment, “tuned for the musically mature ear.”",
    photo: "/images/team/andrew-venson.jpg",
  },
  {
    name: "Jay Roseboro",
    role: "DJ Rosé — Music Sommelier",
    city: "Tampa",
    icon: "wine",
    bio: "20+ years as a DJ, MC, and lighting engineer, so DJ Rosé hears the night and sees it too. He designs custom light shows that turn a dance floor into the photo everyone keeps. Intimate weddings, corporate events, club nights: he pairs the right track with the right light, every time.",
    photo: "/images/team/jay-roseboro.jpg",
    crateiqCreator: true,
  },
  {
    name: "Thomas Pinai",
    role: "DJ Kickback — Beatmatch Curator",
    city: "Austin",
    icon: "headphones",
    bio: "Bay Area roots, all the way back to the '80s. DJ Kickback moves from Latin freestyle to '90s R&B, from rap to bachata to indie rock, without dropping the energy. His goal is simple: “an electrifying atmosphere that lights up the room and brings smiles to faces.” Good vibes are the whole point.",
    photo: "/images/team/thomas-pinai.jpg",
  },
];

// Options for the "Preferred DJ" field on the booking form, e.g. "DJ Musiek".
export const djOptions = [
  "No preference",
  ...teamMembers.map((member) => member.role.split(" — ")[0]),
];

// confirmed note from live site
export const noSalespeopleNote =
  "Tell us who you'd like to work with, and we'll connect you directly.";

// Real event photos from past inKey gigs. Keep captions friendly, never at a guest's expense.
export const galleryImages = [
  { src: "/images/gallery/mcrae-dancefloor-1.jpg", alt: "Packed dance floor at the McRae wedding reception", caption: "Somebody always ends up in the middle." },
  { src: "/images/gallery/correa-dj-booth.jpg", alt: "DJ booth with purple uplighting at the Correa reception", caption: "Best view in the house." },
  { src: "/images/gallery/mcrae-dancefloor-2.jpg", alt: "Guests dancing under a chandelier at the McRae wedding", caption: "The lights went blue. Nobody sat down." },
  { src: "/images/gallery/mcrae-reception-wide.jpg", alt: "Wide shot of the McRae wedding reception dance floor", caption: "Dinner's over. Here we go." },
  { src: "/images/gallery/mcrae-atmosphere.jpg", alt: "Guests dancing under string lights at the McRae wedding", caption: "Grab a hand. Any hand." },
];

// Real client testimonials. Add more here as they come in — do not invent reviews.
export const reviews = [
  {
    quote:
      "This is clearly their passion, not just a job to them. … They knew just what to play next based on the mood of the crowd. The lights and smoke they set up for the dance floor created a magical and amazing ambience and we have the most gorgeous pictures because of it!",
    name: "Denise McRae",
    event: "Wedding · Mother of the Groom",
  },
];

// FAQ answers use only facts already on the site and in the Terms of Use.
export const faqs = [
  {
    q: "How much does inKey cost?",
    a: "Weddings start at $3,150. Corporate events and large celebrations get a custom quote, and private parties are by request. Your final quote is built around your date, hours, venue, and upgrades after a free consultation.",
  },
  {
    q: "Can we choose our DJ?",
    a: "Yes. That's the whole idea. Pick the DJ whose sound fits your crowd and we connect you directly. No salespeople, no hand-offs.",
  },
  {
    q: "How do we lock in our date?",
    a: "A signed agreement and a 50% non-refundable retainer hold your date. The balance is due 14 days before the event.",
  },
  {
    q: "Can we send must-plays and do-not-plays?",
    a: "Please do. Drop them in the booking form or share a Spotify playlist. Your DJ builds the set around your list, then reads the room live.",
  },
  {
    q: "What happens if gear fails?",
    a: "It's covered. Every booking runs on professional-grade sound and lighting with backup equipment on-site.",
  },
  {
    q: "Do you handle lighting too?",
    a: "Yes. DJ Rosé is a seasoned lighting engineer, and every wedding includes clean dance floor lighting. Uplighting in your colors, a monogram projection, and special effects are available as upgrades.",
  },
  {
    q: "How does the free consultation work?",
    a: "Your choice: FaceTime, Zoom, Google Meet, phone, or in person. You talk to your DJ, not a salesperson, and there's zero pressure to book.",
  },
  {
    q: "Where do you play?",
    a: "DJ Musiek, DJ Kickback, and DJ Skoolz are based in Austin, and DJ Rosé is based in Tampa. Any of them can travel, so choose the DJ you love and tell us where the party is. If your DJ travels, that cost is shown in your quote.",
  },
];

// The home page leads with the experience, so its cost answer has no figures. The Your Night page keeps them.
export const homeFaqs = faqs.map((item) =>
  item.q === "How much does inKey cost?"
    ? {
        ...item,
        a: "Every quote is personal. After a free consultation, your DJ builds it around your date, hours, venue, and upgrades.",
      }
    : item,
);

export const press = {
  name: "InFluential Magazine",
  issue: "July/August issue",
  url: "https://issuu.com/influentialmagazine/docs/influential_magazine_-_july_august_296348c0d27580/53",
};

export const aboutContent = {
  heading: "Trust us with the aux.",
  body: [
    "inKey started four years ago with a simple idea: bring together the DJs that DJ Musiek already knew and trusted, and put them under one name. Between them, that's over 70 years behind the decks.",
    "Every one of them has a different sound, from jazz to electronic and plenty in between. What they share is the habit of watching the crowd, not the clock. Your set is built around your people, and it moves when the room does.",
  ],
};

// Included in every wedding at the starting price.
export const weddingIncludes = [
  "Your DJ and host for the celebration",
  "A planning call with your DJ",
  "Professional sound and a wireless mic",
  "Clean dance floor lighting",
  "Backup gear on-site",
];

// Quoted per event, so no prices here.
export const upgrades = [
  { name: "Uplighting", body: "The whole room, glowing in your colors." },
  { name: "Ceremony or cocktail sound", body: "A separate setup, so every part of the day sounds right." },
  { name: "Monogram projection", body: "Your names or initials in lights." },
  { name: "Dancing on a cloud", body: "A low cloud across the floor for your first dance.", venue: true },
  { name: "Cold sparks", body: "A fountain of sparkle for the big moment.", venue: true },
  { name: "Photo and video", body: "The night, captured by people who know where to stand." },
  { name: "Photo booth", body: "Props, poses, and proof your uncle can dance." },
  { name: "Extra hours", body: "For when nobody's ready to go home." },
];

export const yourNightContent = {
  heading: "Your night doesn't come in a package.",
  intro:
    "No silver, gold, or platinum. The essentials are always covered, and everything else is built around your event, venue, and vision.",
  ctaLabel: "Book a Free Consultation",
};

// Legal copy reflects what this codebase actually does (contact form via Resend, Vibe
// Recommender via Anthropic). Deposit/cancellation terms below are pulled from the real
// inKey booking agreement (Velasco/Alejandro proposal, Jul 2026). Recommend an attorney
// review before relying on this in an actual dispute.
export const legal = {
  privacyPolicy: `Last updated: December 30, 2026

Information We Collect
When you submit our contact form, we collect the name, email address, event date, event type, venue or city, guest count, preferred DJ, budget range, music notes, and message you provide. When you leave a review, we collect your name, email address, event details, star rating, and the review you write. When you ask our team for a quote, we collect your name, email address, phone number, event date, event type, venue or city, guest count, budget, how you heard about us, and the quote we give you. When you use the Vibe Recommender tool, we collect the event type, mood, genres, guest count, and notes you enter.

How We Use It
We use this information only to respond to your inquiry, plan your event, and (for the Vibe Recommender) generate a sample genre and mood suggestion. We do not sell or rent your information to third parties, and we do not use it for advertising.

Third-Party Service Providers
Contact form messages are delivered using Resend, our email provider. Vibe Recommender submissions are sent to Anthropic's Claude API to generate a suggestion; the details you enter are transmitted to Anthropic for this single purpose. Booking requests, quotes, and reviews are also saved to our customer list in HubSpot so we can follow up. Quotes our team saves may also be kept in our quote tool's database, hosted by Upstash. These providers process your information on our behalf and are not permitted to use it for their own purposes.

Data Retention
We keep contact form submissions and quote details only as long as needed to respond to you and coordinate your event, plus a reasonable period afterward for business records. Vibe Recommender submissions are not stored after a response is generated. Reviews submitted through our review form are emailed to us; we only publish a review on this site, with your first name, if you check the box giving us permission.

Cookies & Analytics
This site does not use analytics or advertising trackers. The only cookie it sets keeps inKey team members signed in to our quote tool. If that changes, this policy will be updated first.

Your Rights
You can request access to, correction of, or deletion of the information we hold about you at any time by using the contact form on this site or calling (512) 522-6023.

Children's Privacy
This site is not directed at children under 13, and we do not knowingly collect information from them.

Changes to This Policy
We may update this policy from time to time. The current version will always be posted at this URL.

Contact
Questions about this policy can be sent through the contact form on this site or by calling (512) 522-6023.`,

  termsOfUse: `Last updated: December 5, 2026

Eligibility & Events for Minors
You must be 18 or older to request a quote or book our services. If your event honors a minor (such as a child's birthday, sweet sixteen, graduation, or school event), the booking agreement and retainer must be completed by a parent or legal guardian, who is responsible for the terms of that agreement.

Booking & Quotes
Pricing shown on this site is a starting range. A final quote is provided after a free consultation and is based on your event's date, duration, location, and requested services. A quote is not a confirmed booking.

Deposit & Payment
A 50% non-refundable retainer is required to reserve your date. The remaining balance is due no later than 14 days before the event. A date is not held until the signed agreement and retainer are received.

Cancellations & Rescheduling
If you cancel more than 30 days before the event, you forfeit the retainer only — the remaining balance will not be charged. If you cancel 30 days or fewer before the event, you remain responsible for the full remaining balance. Date changes are subject to DJ availability and must be agreed upon in writing.

Substitute DJ
If your assigned DJ becomes unable to perform due to illness, emergency, or other unforeseen circumstances, we will provide a qualified substitute DJ from the collective. If no substitute can be provided, we will refund all amounts you have paid.

Equipment & Performance
We provide professional-grade audio equipment and, where noted in your package, backup equipment on-site. We are not liable for performance issues caused by venue restrictions (power, noise ordinances, space), circumstances outside our control, or third-party vendor failures.

Liability
Our liability for any claim arising from services provided is limited to the amount paid for those services. We are not liable for indirect, incidental, or consequential damages. This site's general terms do not replace the liability and insurance terms in your signed booking agreement.

Force Majeure
Neither party is liable for failure to perform due to events beyond reasonable control, including severe weather, venue closure, or other emergencies. In such cases we will work in good faith to reschedule or refund according to the circumstances.

Photo & Video
We may photograph or record portions of an event for portfolio and marketing use unless you tell us in writing beforehand that you'd prefer we not.

Governing Law
These terms are governed by the laws of the State of Texas.

Contact
Questions about these terms can be sent through the contact form on this site or by calling (512) 522-6023.`,
};

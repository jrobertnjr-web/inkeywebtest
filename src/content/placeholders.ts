// Confirmed real content (from the live site) vs. placeholder content is marked below.
// Swap PLACEHOLDER values once real brand assets/copy are supplied.

export const siteConfig = {
  name: "inKey DJ Collective",
  headline: ["Your night.", "Your DJ.", "Your kind of fun."],
  tagline: "Spinning Memories, Setting Vibes, Creating Moments.", // confirmed
  description:
    "Boutique wedding, corporate, and event DJs serving Austin and Tampa. Custom sets, pro sound and lighting, a free consultation, and you choose the DJ.",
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
  { label: "Find Your DJ", href: "/find-your-dj" },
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
    bio: "20+ years as a DJ, MC, and lighting engineer, so DJ Rosé hears the night and sees it too. He designs custom light shows that turn a dance floor into the photo everyone keeps. '90s R&B, hip-hop, club favorites: he pairs the right track with the right light, every time.",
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

// Real event photos from past inKey gigs. Keep captions friendly, never at a guest's expense.
export const galleryImages = [
  { src: "/images/gallery/mcrae-dancefloor-1.jpg", alt: "Packed dance floor at the McRae wedding reception", caption: "Somebody always ends up in the middle." },
  { src: "/images/gallery/correa-dj-booth.jpg", alt: "DJ booth with purple uplighting at the Correa reception", caption: "Best view in the house." },
  { src: "/images/gallery/mcrae-dancefloor-2.jpg", alt: "Guests dancing under a chandelier at the McRae wedding", caption: "The lights went blue. Everybody danced." },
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
    a: "Yes. That's the whole idea. Pick the DJ whose sound fits your crowd, or name a song you love on Find Your DJ and we'll make the introduction.",
  },
  {
    q: "How do we lock in our date?",
    a: "A signed agreement and a 50% retainer hold your date. The balance is due 14 days before the event. Cancel before then and you'll never owe more than your retainer.",
  },
  {
    q: "Can we send must-plays and do-not-plays?",
    a: "Please do. Drop them in the booking form or share a Spotify playlist. Your DJ builds the set around your list, then reads the room live.",
  },
  {
    q: "Do you handle lighting too?",
    a: "Yes. DJ Rosé is a seasoned lighting engineer, and every wedding includes clean dance floor lighting. Uplighting in your colors, a monogram projection, and special effects are available as upgrades.",
  },
  {
    q: "How does the free consultation work?",
    a: "Your choice: FaceTime, Zoom, Google Meet, phone, or in person. We talk through the night with you, check that your DJ is available, and send a custom quote. You can meet your DJ before you sign, and there's zero pressure to book.",
  },
  {
    q: "Where do you play?",
    a: "DJ Musiek, DJ Kickback, and DJ Skoolz are based in Austin, and DJ Rosé is based in Tampa. Any of them can travel, so choose the DJ you love and tell us where the party is. If your DJ travels, that cost is shown in your quote.",
  },
];

export const press = {
  name: "InFluential Magazine",
  issue: "July/August issue",
  url: "https://issuu.com/influentialmagazine/docs/influential_magazine_-_july_august_296348c0d27580/53",
};

export const aboutContent = {
  heading: "Fluent in “Ooh, that’s my song!”",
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
];

// Quoted per event, so no prices here.
export const upgrades = [
  { name: "Uplighting", body: "The whole room, glowing in your colors." },
  { name: "Ceremony or cocktail sound", body: "A separate setup, so every part of the day sounds right." },
  { name: "Monogram projection", body: "Your names or initials in lights." },
  { name: "Dancing on a cloud", body: "A low cloud across the floor for your first dance.", venue: true },
  { name: "Cold sparks", body: "A fountain of sparkle for the big moment.", venue: true },
  { name: "Photo and video", body: "The night, captured by people who know where to stand." },
  { name: "Photo booth", body: "Props, poses, and pictures worth keeping." },
  { name: "Extra hours", body: "For when the night is too good to end." },
];

export const yourNightContent = {
  heading: "Your night doesn't come in a package.",
  intro:
    "No silver, gold, or platinum. The essentials are always covered, and everything else is built around your event, venue, and vision.",
  ctaLabel: "Book a Free Consultation",
};

// Legal copy reflects what this codebase actually does (contact form via Resend, Find
// Your DJ via Anthropic). Deposit/cancellation terms below are pulled from the real
// inKey booking agreement (Velasco/Alejandro proposal, Jul 2026). Recommend an attorney
// review before relying on this in an actual dispute.
export const legal = {
  privacyPolicy: `Last updated: January 1, 2027

Information We Collect
When you submit our contact form, we collect the name, email address, event date, event type, venue or city, guest count, preferred DJ, budget range, music notes, and message you provide. When you leave a review, we collect your name, email address, event details, star rating, and the review you write. When you ask our team for a quote, we collect your name, email address, phone number, event date, event type, venue or city, guest count, budget, how you heard about us, and the quote we give you. When we send you an agreement, we also collect your address, and when you sign it online we record your typed name, the time, and your device and network address as proof of signing. When you use Find Your DJ, we collect the song you name.

How We Use It
We use this information only to respond to your inquiry, plan your event, ask how it went afterward, and (for Find Your DJ) match your song to one of our DJs and suggest similar songs. We do not sell or rent your information to third parties, and we do not use it for advertising.

Who On Our Team Sees It
The inKey team member handling your booking and our founder see your details. We don't share your name or contact details with a DJ while we check whether they're free, unless that DJ is the one handling your request. Once you're booked, your DJ gets your contact details and music notes so you can plan together. Everyone on our team agrees to keep client details private.

Third-Party Service Providers
Contact form messages, agreements and booking updates are delivered using Resend, our email provider. Songs entered in Find Your DJ are sent to Anthropic's Claude API to find a match; the song is transmitted to Anthropic for this single purpose. Booking requests, quotes, and reviews are also saved to our customer list in HubSpot so we can follow up. Quotes our team saves and the agreements you sign are kept in our quote tool's database, hosted by Upstash. Online payments are made on QuickBooks' secure page, so we never see your card or bank details. These providers process your information on our behalf and are not permitted to use it for their own purposes.

Data Retention
We keep contact form submissions and quote details only as long as needed to respond to you and coordinate your event, plus a reasonable period afterward for business records. Songs entered in Find Your DJ are not stored after a match is made, unless you carry one into a booking request. Reviews submitted through our review form are emailed to us; we only publish a review on this site, with your first name, if you check the box giving us permission.

Cookies & Analytics
This site does not use analytics or advertising trackers. The only cookie it sets keeps inKey team members signed in to our quote tool. If that changes, this policy will be updated first.

Your Rights
You can request access to, correction of, or deletion of the information we hold about you at any time by using the contact form on this site or calling (512) 522-6023.

If You Work With inKey
Our DJs and sales team sign in to a private team area. For them we keep a name, email address, access level, training progress and, for DJs, the profile details they give us. We delete these after they leave, except for names on bookings they worked on. The team area has the full notice.

Children's Privacy
This site is not directed at children under 13, and we do not knowingly collect information from them.

Changes to This Policy
We may update this policy from time to time. The current version will always be posted at this URL.

Contact
Questions about this policy can be sent through the contact form on this site or by calling (512) 522-6023.`,

  termsOfUse: `Last updated: December 30, 2026

Eligibility & Events for Minors
You must be 18 or older to request a quote or book our services. If your event honors a minor (such as a child's birthday, sweet sixteen, graduation, or school event), the booking agreement and retainer must be completed by a parent or legal guardian, who is responsible for the terms of that agreement.

Booking & Quotes
Pricing shown on this site is a starting range. A final quote is provided after a free consultation and is based on your event's date, duration, location, and requested services. A quote is not a confirmed booking.

Retainer & Payment
A 50% retainer is required to reserve your date. The remaining balance is due 14 days before the event. If you book 14 days or fewer before the event, the full amount is due when you sign. A date is held once you and inKey have both signed the agreement and your first payment has arrived.

Cancellations & Rescheduling
If your event is more than 30 days away when you sign, you can cancel within 3 days after signing for a full refund. After that, if you cancel more than 90 days before the event, we refund half of the retainer. If you cancel 15 to 90 days before, we keep the retainer and you owe nothing more. If you cancel 14 days or fewer before, the full amount is due, less anything we earn by rebooking your date after any added costs. You can move your event once at no charge with 30 days' notice if a DJ is available and the new date is within 12 months of the original. After a date change, the half-retainer refund no longer applies.

Substitute DJ
If your assigned DJ can't perform because of illness or an emergency, we will offer a qualified substitute DJ. You can accept the substitute or get back everything you've paid. If we have no substitute, you get back everything you've paid.

Equipment & Performance
We provide professional-grade audio equipment. We are not liable for performance issues caused by venue restrictions (power, noise ordinances, space), circumstances outside our control, or third-party vendor failures.

Liability
Our liability for any claim arising from services provided is limited to the amount paid for those services. We are not liable for indirect, incidental, or consequential damages. If anything on this site differs from your signed booking agreement, the signed agreement applies.

Force Majeure
Neither party is at fault if severe weather, venue closure, a government order or another emergency makes the event unsafe or impossible. We will work with you on a new date. If we can't agree on one, we will refund what you've paid, less costs we already spent on your event and can't recover.

Photo & Video
We may photograph and film at events and share it to show our work. Clients can tell us in writing before the event if they'd rather we didn't. We'll ask before we feature one guest up close, and we'll get a parent's OK before we feature a child. If you're in a photo or video and want it taken down, contact us and we'll remove it.

Governing Law
These terms are governed by the laws of the State of Texas.

Contact
Questions about these terms can be sent through the contact form on this site or by calling (512) 522-6023.`,
};

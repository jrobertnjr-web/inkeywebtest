// The one master copy of the agreement's terms. Don't change it without James's OK.
// Agreements already sent keep the wording they were sent with.
export type Section = { title: string; points: string[]; /** Shown in bold, so nobody misses it. */ strong?: string };

/** The legal name on every agreement. The mailing address is private: this repo is public, so it lives in the server's settings. */
export const legalName = "inKey DJ Collective, LLC";

/** Sits above the terms. The full terms are what count. */
export const shortVersion = [
  "Your price is the Total Fee shown above. We won’t add to it unless you agree in writing.",
  "Half holds your date. The rest is due 14 days before your event.",
  "Changed your mind? You have 3 days for a full refund when your event is more than 30 days away.",
  "Need to cancel? Before your balance is due, you’ll never owe more than your retainer. More than 90 days out, you get half of it back.",
  "Need a new date? You get one free move with 30 days’ notice, if a DJ is available.",
  "If we can’t be there, you get a DJ you approve or all your money back.",
];

export const termsFor = (mailingAddress: string): Section[] => [
  { title: "Who this is between", points: [`“We” and “inKey” mean ${legalName}, ${mailingAddress}. “You” means the client named in Booking Details. You confirm that you are 18 or older and can sign for that client.`] },
  { title: "What you get", points: ["We will provide the DJ, hours and extras listed above. We bring the DJ and sound equipment needed for those services, set it up and take it down. Setup and takedown don’t count toward your hours."] },
  {
    title: "Price and payment",
    points: [
      "The Total Fee covers everything listed above. We won’t add sales tax unless it’s shown in Price before you sign.",
      "The retainer is 50% of the Total Fee and is due when you sign. The balance is due 14 days before your event. If you sign 14 days or fewer before your event, the full Total Fee is due when you sign.",
      "If a payment is late, we’ll remind you and give you 3 more days. If we still don’t have the retainer, we may release the date, this Agreement ends and you owe nothing. If we still don’t have the balance, we may treat the booking as canceled by you, and section 6 applies.",
    ],
  },
  {
    title: "When it’s official",
    points: [
      "You sign first. James Nelson then checks the details and signs for inKey within one business day. This Agreement becomes binding on both of us when James signs.",
      "If we don’t sign, you owe nothing and we’ll refund anything you’ve paid. Until we sign, you can withdraw at no cost.",
      "We hold your date once we’ve both signed and your first payment arrives.",
    ],
  },
  { title: "If you change your mind", points: ["If your event is more than 30 days away when you sign, you can cancel within 3 days after signing for a full refund. Just email us."] },
  {
    title: "If you cancel later",
    points: [
      "More than 90 days before your event: we refund half of your retainer, and you owe nothing more.",
      "15 to 90 days before your event: we keep the retainer, and you owe nothing more.",
      "14 days or fewer before your event: the full Total Fee is due. If we rebook your date, we’ll subtract what we earn from it, after any added costs, from what you owe or refund it to you.",
      "If you’ve already used your free date change, the half-retainer refund no longer applies.",
      "These amounts aren’t a penalty. When we hold your date we turn other events away, and the loss is hard to measure ahead of time. We both agree this is a fair estimate.",
    ],
  },
  { title: "If you need a new date", points: ["You can move your event once at no charge if you ask at least 30 days ahead and a DJ is available. Your payments move with you. The new date must be within 12 months of the original. We’ll confirm it in writing. A different location or longer event may change the price, and you’ll approve that first."] },
  { title: "If your DJ can’t make it", points: ["If your DJ is ill or has an emergency, we’ll tell you as soon as we can and offer a qualified substitute. You can accept the substitute or get back everything you’ve paid. If we have no substitute, you get back everything you’ve paid."] },
  {
    title: "If something outside our control happens",
    points: [
      "If severe weather, a venue closure, a government order or another emergency makes the event unsafe or impossible, neither of us is at fault. We’ll work with you on a new date and move your payments to it.",
      "If we can’t agree on one, we’ll refund what you’ve paid, less costs we already spent on your event and can’t recover. We’ll show you those costs.",
    ],
  },
  { title: "What we need from you", points: ["Please provide safe access, reliable power, enough space and, outdoors, cover from rain and direct sun. Please also get any venue permission the event needs. Our DJ may pause if people or equipment aren’t safe, and will restart as soon as it is."] },
  { title: "Extra time", points: ["If you’d like more time and your DJ can stay, we’ll agree on the price in writing before the extra time starts. A text message is fine."] },
  { title: "Damage to equipment", points: ["If you or your guests damage our equipment, you’ll pay the reasonable cost to repair or replace it. You aren’t responsible for normal wear or for damage we cause."] },
  {
    title: "Insurance and responsibility",
    points: ["We carry liability insurance for our DJs."],
    strong: "LIMIT ON WHAT WE OWE: IF WE BREAK THIS AGREEMENT, OR ARE NEGLIGENT, THE MOST WE WILL OWE YOU IS THE TOTAL FEE. THIS LIMIT DOES NOT APPLY TO INJURY, PROPERTY DAMAGE, GROSS NEGLIGENCE, INTENTIONAL HARM OR ANYTHING THE LAW DOESN’T ALLOW US TO LIMIT.",
  },
  { title: "Photos and video", points: [
    "You agree that we may photograph and film at your event and share it to show our work, such as on our website and social media. If you’d rather we didn’t share anything, tell us in writing before the event and we won’t.",
    "We share crowd and dance floor moments. We’ll ask before we feature one guest up close, and we’ll get a parent’s OK before we feature a child.",
    "If someone in a photo or video asks us to take it down, we will. Please let your guests know we may be filming.",
  ] },
  { title: "If there’s a problem", points: ["Tell us first, and we’ll work in good faith to make it right. If we can’t solve it together, either of us may use the courts, including small claims court."] },
  {
    title: "The last details",
    points: [
      "Texas law applies. You keep any consumer rights your home state’s law doesn’t allow this Agreement to take away.",
      "This Agreement is the full agreement between us. Changes must be agreed to by both of us in writing, and email or text counts. If a court finds one part invalid, the rest still applies.",
      "inKey is an independent contractor.",
      "Electronic signatures count the same as ink, and you can ask us for a paper copy at any time.",
    ],
  },
];

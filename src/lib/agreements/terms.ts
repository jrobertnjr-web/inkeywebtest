// The one master copy of the agreement's terms. James approved this wording on December 30, 2026.
// Don't change it without James's OK. Agreements already sent keep the wording they were sent with.
export type Section = { title: string; points: string[] };

export const termsIntro = [
  "WHEREAS, the Client desires to hire the DJ to provide musical entertainment services for an event; and",
  "WHEREAS, the DJ agrees to provide such services under the terms and conditions set forth in this Agreement.",
  "NOW, THEREFORE, in consideration of the mutual promises contained herein, the parties agree as follows:",
  "“inKey” means inKey DJ Collective. “The DJ” means inKey and the performer it assigns to the Event. “The Client” is the person or organization named in Booking Details.",
];

export const terms: Section[] = [
  { title: "Event Details", points: ["The Event Date, location, start time and end time are listed in Booking Details."] },
  {
    title: "Services Provided",
    points: [
      "The DJ agrees to provide music and entertainment services at the Event, including all necessary DJ equipment.",
      "If the assigned performer cannot perform because of illness, emergency or other unforeseen circumstances, inKey will provide a qualified substitute from the collective. If no substitute can be provided, inKey will refund all amounts the Client has paid.",
    ],
  },
  {
    title: "Payment Terms",
    points: [
      "The Total Fee, retainer and balance are listed under Price.",
      "The retainer is 50% of the Total Fee, is non-refundable except as stated in this Agreement, and is due when the Client signs.",
      "The balance is due no later than 14 days before the Event Date.",
      "If the Client signs 14 days or fewer before the Event Date, the full Total Fee is due at signing.",
    ],
  },
  {
    title: "Cancellation Policy",
    points: [
      "If the Client cancels more than 30 days before the Event Date, inKey keeps the retainer and the remaining balance will not be charged.",
      "If the Client cancels 30 days or fewer before the Event Date, the Client remains responsible for the full remaining balance.",
      "Date changes depend on DJ availability and must be agreed to in writing.",
    ],
  },
  {
    title: "Equipment and Setup",
    points: [
      "The DJ will provide all necessary equipment for the performance, including but not limited to speakers, mixers, turntables, and microphones.",
      "The Client will provide access to a power source and a performance area of sufficient size.",
    ],
  },
  {
    title: "Liability for Damages",
    points: [
      "The Client will be responsible for any damage to the DJ’s equipment caused by guests or attendees of the Event.",
      "The Client agrees to indemnify and hold harmless the DJ for any damages, claims, or expenses, including reasonable attorney’s fees, arising from such damage.",
    ],
  },
  { title: "Insurance", points: ["The DJ will maintain appropriate liability insurance coverage for the duration of the Event to cover any potential damages or claims arising from their services."] },
  {
    title: "Force Majeure",
    points: ["Neither party shall be liable for any failure to perform its obligations under this Agreement if such failure is caused by an event beyond its reasonable control, including but not limited to acts of God, war, riot, epidemic, fire, flood, or other natural disaster."],
  },
  { title: "Independent Contractor", points: ["The DJ is an independent contractor and not an employee of the Client. This Agreement does not create any partnership, joint venture, or employment relationship between the parties."] },
  { title: "Governing Law", points: ["This Agreement shall be governed by and construed in accordance with the laws of the State of Texas."] },
  { title: "Entire Agreement", points: ["This Agreement constitutes the entire agreement between the parties and supersedes all prior agreements, representations, and understandings, whether written or oral."] },
  { title: "Amendments", points: ["This Agreement may be amended only by a written document signed by both parties."] },
  { title: "Severability", points: ["If any provision of this Agreement is found to be invalid or unenforceable, the remaining provisions shall continue in full force and effect."] },
  {
    title: "Approval and Holding the Date",
    points: [
      "This Agreement is not final until it is signed by the Client and by James Nelson on behalf of inKey DJ Collective. A quote, a conversation, or the Client’s signature alone does not confirm a booking.",
      "The Event Date is not held until this Agreement is signed by both parties and inKey has received the retainer.",
      "If inKey does not sign this Agreement, inKey will refund any payment the Client has made toward it.",
    ],
  },
  {
    title: "Signatures",
    points: [
      "This Agreement may be executed in counterparts, each of which shall be deemed an original, but all of which together shall constitute one and the same instrument.",
      "This Agreement takes effect on the date of the last signature below.",
    ],
  },
];

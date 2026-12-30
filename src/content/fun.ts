// The two playful music tools: First Dance to Last Call, and Guilty Pleasures.
// Sample songs show before anyone taps anything, so the pages never open as a bare form.

export type Moment = { time: string; name: string; sound: string; tracks: string[] };

export const nightEvents = ["Wedding", "Company night", "Big birthday"] as const;
export type NightEvent = (typeof nightEvents)[number];

export const nightCrowds = ["Every generation", "Mostly friends", "People who swear they don't dance"] as const;
export const nightSounds = ["Soul and R&B", "Pop everyone knows", "Latin", "Country", "House", "Surprise us"] as const;

// Times and names stay fixed. The recommender only fills in the sound and the songs.
export const sampleNights: Record<NightEvent, Moment[]> = {
  Wedding: [
    { time: "5:30", name: "Cocktails", sound: "Warm soul, low enough to hear the gossip.", tracks: ["Lovely Day — Bill Withers", "Golden — Jill Scott"] },
    { time: "7:00", name: "First dance", sound: "One song. Everyone else disappears.", tracks: ["At Last — Etta James", "All of Me — John Legend"] },
    { time: "8:15", name: "The floor opens", sound: "Something Grandma and the groomsmen both know.", tracks: ["September — Earth, Wind & Fire", "Crazy in Love — Beyoncé"] },
    { time: "9:30", name: "Shoes off", sound: "Peak hour. Nobody is checking a phone.", tracks: ["Yeah! — Usher", "24K Magic — Bruno Mars"] },
    { time: "10:55", name: "Last call", sound: "Arms around shoulders, all the wrong notes.", tracks: ["Don't Stop Believin' — Journey", "(I've Had) The Time of My Life — Bill Medley & Jennifer Warnes"] },
  ],
  "Company night": [
    { time: "6:00", name: "Doors", sound: "Smooth enough for small talk.", tracks: ["Smooth Operator — Sade", "Sunday Morning — Maroon 5"] },
    { time: "7:15", name: "Dinner", sound: "Familiar, never in the way.", tracks: ["Isn't She Lovely — Stevie Wonder", "Put Your Records On — Corinne Bailey Rae"] },
    { time: "8:30", name: "The first brave dancer", sound: "It's always someone from accounting.", tracks: ["Uptown Funk — Mark Ronson ft. Bruno Mars", "Dancing Queen — ABBA"] },
    { time: "9:30", name: "Ties off", sound: "The org chart no longer applies.", tracks: ["Levitating — Dua Lipa", "Shut Up and Dance — WALK THE MOON"] },
    { time: "10:25", name: "Last call", sound: "One big singalong before the ride home.", tracks: ["Mr. Brightside — The Killers", "Sweet Caroline — Neil Diamond"] },
  ],
  "Big birthday": [
    { time: "7:00", name: "Doors", sound: "Easy grooves while the hugs happen.", tracks: ["Ain't No Stoppin' Us Now — McFadden & Whitehead", "Before I Let Go — Maze ft. Frankie Beverly"] },
    { time: "8:15", name: "The toast", sound: "Soft landing for the embarrassing stories.", tracks: ["Forever Young — Alphaville", "Golden Hour — Kacey Musgraves"] },
    { time: "9:00", name: "Your year", sound: "Straight back to when you were 21.", tracks: ["This Is How We Do It — Montell Jordan", "Poison — Bell Biv DeVoe"] },
    { time: "10:15", name: "Full send", sound: "The knees will complain tomorrow.", tracks: ["Got to Give It Up — Marvin Gaye", "Get Lucky — Daft Punk ft. Pharrell Williams"] },
    { time: "11:25", name: "Last call", sound: "Everybody in one circle.", tracks: ["I Wanna Dance with Somebody — Whitney Houston", "Celebration — Kool & The Gang"] },
  ],
};

export type Verdict = {
  song: string;
  verdict: string;
  reason: string;
  set: { track: string; note: string }[];
  // Where the guilty song sits in the set, counted from 0.
  guilty_index: number;
};

export const guiltyExamples = ["Barbie Girl", "MMMBop", "Achy Breaky Heart", "Who Let the Dogs Out"] as const;

export const sampleVerdict: Verdict = {
  song: "Barbie Girl — Aqua",
  verdict: "Not guilty.",
  reason: "Everyone in the room knows every word. They're just waiting for someone else to go first.",
  set: [
    { track: "Spice Up Your Life — Spice Girls", note: "Gets the brave ones up." },
    { track: "Everybody (Backstreet's Back) — Backstreet Boys", note: "Now the brave ones have choreography." },
    { track: "Barbie Girl — Aqua", note: "Yours. The room loses it." },
    { track: "Blue (Da Ba Dee) — Eiffel 65", note: "No time to be embarrassed." },
    { track: "Believe — Cher", note: "Hands up. No regrets." },
  ],
  guilty_index: 2,
};

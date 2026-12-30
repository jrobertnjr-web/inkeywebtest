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

const verdict = (song: string, line: string, reason: string, set: [string, string][]): Verdict => ({
  song,
  verdict: line,
  reason,
  set: set.map(([track, note]) => ({ track, note })),
  guilty_index: set.findIndex(([track]) => track === song),
});

// The suggested songs have verdicts ready, so they answer straight away.
export const readyVerdicts: Record<(typeof guiltyExamples)[number], Verdict> = {
  "Barbie Girl": sampleVerdict,
  MMMBop: verdict(
    "MMMBop — Hanson",
    "Case dismissed.",
    "Nobody has ever known the words. Nobody has ever stood still, either.",
    [
      ["I Want You Back — The Jackson 5", "Start with the family business."],
      ["Wannabe — Spice Girls", "Somebody screams. In a good way."],
      ["MMMBop — Hanson", "Yours. The whole room sings nonsense, together."],
      ["Steal My Sunshine — LEN", "Windows-down energy, indoors."],
      ["All Star — Smash Mouth", "Now even the bartender is in."],
    ],
  ),
  "Achy Breaky Heart": verdict(
    "Achy Breaky Heart — Billy Ray Cyrus",
    "Free to go.",
    "It comes with its own line dance. Most songs should be so considerate.",
    [
      ["Man! I Feel Like a Woman! — Shania Twain", "Three notes in, the floor is full."],
      ["Boot Scootin' Boogie — Brooks & Dunn", "The people with boots take over."],
      ["Achy Breaky Heart — Billy Ray Cyrus", "Yours. An uncle becomes the instructor."],
      ["Cotton Eye Joe — Rednex", "Hold on to your drink."],
      ["Friends in Low Places — Garth Brooks", "Arms around everyone. Big finish."],
    ],
  ),
  "Who Let the Dogs Out": verdict(
    "Who Let the Dogs Out — Baha Men",
    "All charges dropped.",
    "It asks one question, and a hundred people bark the answer. That's crowd work.",
    [
      ["Jump Around — House of Pain", "The floor starts to bounce."],
      ["Hey Ya! — OutKast", "Everyone shakes it as instructed."],
      ["Who Let the Dogs Out — Baha Men", "Yours. Your boss is barking."],
      ["Mambo No. 5 — Lou Bega", "Someone finds their own name in it."],
      ["Macarena — Los del Río", "The hands remember, even now."],
    ],
  ),
};

const wedding = (rows: [string, string, string][]): Moment[] =>
  rows.map(([sound, ...tracks], i) => ({ ...sampleNights.Wedding[i], sound, tracks }));

// Weddings by sound, for site previews, where the live recommender is off.
export const previewWeddings: Partial<Record<(typeof nightSounds)[number], Moment[]>> = {
  "Soul and R&B": wedding([
    ["Silky, unhurried, one more olive.", "Sweet Love — Anita Baker", "Cruisin' — Smokey Robinson"],
    ["The room goes quiet on its own.", "Let's Stay Together — Al Green", "Best Part — Daniel Caesar ft. H.E.R."],
    ["Shoulders first, then everything else.", "Got to Be Real — Cheryl Lynn", "Never Too Much — Luther Vandross"],
    ["The cousins form a circle.", "Return of the Mack — Mark Morrison", "No Diggity — Blackstreet ft. Dr. Dre"],
    ["Everyone gets a verse.", "Ain't No Mountain High Enough — Marvin Gaye & Tammi Terrell", "Before I Let Go — Maze ft. Frankie Beverly"],
  ]),
  "Pop everyone knows": wedding([
    ["Familiar enough to hum mid-sentence.", "Sunday Morning — Maroon 5", "Put Your Records On — Corinne Bailey Rae"],
    ["Phones up, then forgotten.", "Perfect — Ed Sheeran", "Thinking Out Loud — Ed Sheeran"],
    ["No one is too cool for this.", "I Wanna Dance with Somebody — Whitney Houston", "Dancing Queen — ABBA"],
    ["Every chorus is louder than the last.", "Levitating — Dua Lipa", "Uptown Funk — Mark Ronson ft. Bruno Mars"],
    ["The band is now the guests.", "Mr. Brightside — The Killers", "Sweet Caroline — Neil Diamond"],
  ]),
  Latin: wedding([
    ["Ice clinking, hips already thinking about it.", "Chan Chan — Buena Vista Social Club", "Oye Como Va — Santana"],
    ["Slow, close, no hurry at all.", "Bésame Mucho — Andrea Bocelli", "Contigo Aprendí — Armando Manzanero"],
    ["The aunts lead. Everyone follows.", "Vivir Mi Vida — Marc Anthony", "La Vida Es Un Carnaval — Celia Cruz"],
    ["Jackets on chairs. Chairs in the way.", "Danza Kuduro — Don Omar ft. Lucenzo", "Suavemente — Elvis Crespo"],
    ["One last spin, then one more.", "Livin' la Vida Loca — Ricky Martin", "Bailando — Enrique Iglesias"],
  ]),
  Country: wedding([
    ["Porch weather, good company.", "Tennessee Whiskey — Chris Stapleton", "Golden Hour — Kacey Musgraves"],
    ["Boots barely moving.", "Amazed — Lonestar", "Forever and Ever, Amen — Randy Travis"],
    ["Two-step now, ask questions later.", "Boot Scootin' Boogie — Brooks & Dunn", "Chattahoochee — Alan Jackson"],
    ["The bridesmaids have a routine.", "Man! I Feel Like a Woman! — Shania Twain", "Before He Cheats — Carrie Underwood"],
    ["Every arm around another.", "Friends in Low Places — Garth Brooks", "Wagon Wheel — Darius Rucker"],
  ]),
  House: wedding([
    ["Sunset tempo, long shadows.", "Sunset Lover — Petit Biscuit", "At the River — Groove Armada"],
    ["A slow one before the lights change.", "Teardrops — Womack & Womack", "You're the First, the Last, My Everything — Barry White"],
    ["The first real beat of the night.", "Show Me Love — Robin S.", "Finally — CeCe Peniston"],
    ["Eyes closed, hands up.", "One More Time — Daft Punk", "Music Sounds Better with You — Stardust"],
    ["Nobody believes it's the last one.", "I Gotta Feeling — The Black Eyed Peas", "Titanium — David Guetta ft. Sia"],
  ]),
};

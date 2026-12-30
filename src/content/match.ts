// "Find Your DJ": name a song you love, meet the DJ who knows that music.
// Each sound lists the DJs who play it, with the reason shown to visitors. A sound with two DJs
// introduces both, side by side. Every reason uses only facts already in that DJ's bio.

import { teamMembers } from "@/content/placeholders";

type DjName = "DJ Musiek" | "DJ Rosé" | "DJ Kickback" | "DJ Skoolz";
type Sound = { label: string; djs: Partial<Record<DjName, string>>; next: string[] };

const groove = "Learned the groove from Ohio Players and Bootsy Collins, and has 30+ years behind the decks.";
const energy = "Moves from Latin freestyle to '90s R&B, from rap to bachata to indie rock, without dropping the energy.";
const blend = "20+ years of blending jazz, chillhop, and R&B, with every set built live.";
const range = "Starts with jazz and R&B and doesn't stop there. If the crowd is feeling it, it's in play.";
const crate = "20+ years as a DJ and MC, with '90s R&B and hip-hop in the crate and a light show to match.";

export const sounds = {
  funk: { label: "Funk, soul, and disco", djs: { "DJ Musiek": groove }, next: ["Got to Give It Up — Marvin Gaye", "Good Times — Chic", "Love Rollercoaster — Ohio Players"] },
  pop: { label: "Pop and today's hits", djs: { "DJ Musiek": "Puts this year's hits next to classic funk, and somehow it all makes sense." }, next: ["Levitating — Dua Lipa", "Uptown Funk — Mark Ronson ft. Bruno Mars", "I Wanna Dance with Somebody — Whitney Houston"] },
  nineties: { label: "'90s R&B", djs: { "DJ Kickback": energy, "DJ Rosé": crate }, next: ["This Is How We Do It — Montell Jordan", "Poison — Bell Biv DeVoe", "Real Love — Mary J. Blige"] },
  hiphop: { label: "Hip-hop and rap", djs: { "DJ Kickback": energy, "DJ Rosé": crate }, next: ["California Love — 2Pac ft. Dr. Dre", "Hypnotize — The Notorious B.I.G.", "Yeah! — Usher ft. Lil Jon & Ludacris"] },
  latin: { label: "Latin", djs: { "DJ Kickback": energy }, next: ["Obsesión — Aventura", "Let the Music Play — Shannon", "Vivir Mi Vida — Marc Anthony"] },
  indie: { label: "Indie and alternative", djs: { "DJ Kickback": energy }, next: ["Mr. Brightside — The Killers", "Take Me Out — Franz Ferdinand", "Electric Feel — MGMT"] },
  smooth: { label: "Jazz and smooth R&B", djs: { "DJ Skoolz": blend }, next: ["Just the Two of Us — Grover Washington Jr. ft. Bill Withers", "Golden — Jill Scott", "Sweet Love — Anita Baker"] },
  rock: { label: "Classic and soft rock", djs: { "DJ Skoolz": range }, next: ["Dreams — Fleetwood Mac", "Africa — Toto", "Rich Girl — Hall & Oates"] },
  country: { label: "Country", djs: { "DJ Skoolz": range }, next: ["Friends in Low Places — Garth Brooks", "Tennessee Whiskey — Chris Stapleton", "Man! I Feel Like a Woman! — Shania Twain"] },
  reggae: { label: "Reggae", djs: { "DJ Skoolz": range }, next: ["Could You Be Loved — Bob Marley & The Wailers", "Bam Bam — Sister Nancy", "Night Nurse — Gregory Isaacs"] },
  house: { label: "House", djs: { "DJ Skoolz": range }, next: ["Finally — CeCe Peniston", "Show Me Love — Robin S.", "Gypsy Woman (She's Homeless) — Crystal Waters"] },
  club: { label: "Club and electronic", djs: { "DJ Rosé": "A lighting engineer as well as a DJ, so when the beat drops, the lights know about it." }, next: ["Titanium — David Guetta ft. Sia", "Wake Me Up — Avicii", "Around the World — Daft Punk"] },
} satisfies Record<string, Sound>;

export type SoundId = keyof typeof sounds;
export const soundIds = Object.keys(sounds) as [SoundId, ...SoundId[]];

export type SongMatch = { song: string; sound: SoundId; reason?: string; next: string[] };

// Suggested songs. Between them they introduce every DJ. These answer instantly, without asking the AI.
export const exampleMatches: Record<string, SongMatch> = {
  September: {
    song: "September — Earth, Wind & Fire",
    sound: "funk",
    reason: "Three seconds of that guitar and the whole room is already up.",
    next: ["Got to Give It Up — Marvin Gaye", "Good Times — Chic", "24K Magic — Bruno Mars"],
  },
  "No Scrubs": {
    song: "No Scrubs — TLC",
    sound: "nineties",
    reason: "The whole room sings the chorus, and it sounds great.",
    next: sounds.nineties.next,
  },
  "Smooth Operator": {
    song: "Smooth Operator — Sade",
    sound: "smooth",
    reason: "The room gets better looking the second it comes on.",
    next: sounds.smooth.next,
  },
  "One More Time": {
    song: "One More Time — Daft Punk",
    sound: "club",
    reason: "It tells the floor exactly what to do, and the floor listens.",
    next: sounds.club.next,
  },
};
export const exampleSongs = Object.keys(exampleMatches);

export function djsFor(sound: SoundId) {
  return Object.entries(sounds[sound].djs).map(([name, why]) => {
    const member = teamMembers.find((m) => m.role.startsWith(`${name} —`))!;
    return { name, why, title: member.role.split(" — ")[1], photo: member.photo, city: member.city };
  });
}

export const byArtist = (track: string) => track.replace(" — ", " by ");

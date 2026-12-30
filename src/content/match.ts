// The "Find Your DJ" match on the home page. Four playful questions, then one DJ.
// To add a DJ: add them to teamMembers in placeholders.ts, give them an entry in matchDjs,
// and give them points on the answers that suit them.
// Every "why" line uses only facts already in that DJ's bio.

import { teamMembers } from "@/content/placeholders";

export type MatchDj = {
  slug: string;
  name: string;
  title: string;
  photo: string;
  why: string;
};

export const matchDjs: MatchDj[] = [
  {
    slug: "musiek",
    name: "DJ Musiek",
    title: "Music Experience Architect",
    photo: "/images/team/founder.jpg",
    why: "30+ years of connecting classic funk to whatever the room needs now.",
  },
  {
    slug: "rose",
    name: "DJ Rosé",
    title: "Music Sommelier",
    photo: "/images/team/jay-roseboro.jpg",
    why: "A DJ, MC, and lighting engineer who designs custom light shows.",
  },
  {
    slug: "kickback",
    name: "DJ Kickback",
    title: "Beatmatch Curator",
    photo: "/images/team/thomas-pinai.jpg",
    why: "Moves from Latin freestyle to '90s R&B to bachata without dropping the energy.",
  },
  {
    slug: "skoolz",
    name: "DJ Skoolz",
    title: "Rhythm Professor",
    photo: "/images/team/andrew-venson.jpg",
    why: "20+ years of blending jazz, chillhop, and R&B, with every set built live.",
  },
];

type MatchOption = {
  label: string;
  // What the booking form is filled in with, when it differs from the label.
  value?: string;
  points?: Record<string, number>;
};

export type MatchQuestion = { question: string; aside: string; options: MatchOption[] };

export const matchQuestions: MatchQuestion[] = [
  {
    question: "What are we celebrating?",
    aside: "Or not celebrating. We respect a random Tuesday.",
    options: [
      { label: "A wedding", value: "Wedding" },
      { label: "A company night", value: "Corporate" },
      { label: "A milestone", value: "Milestone party" },
      { label: "Nothing. I just want to have fun", value: "Just for fun" },
    ],
  },
  {
    question: "It's 10 pm. What does your party look like?",
    aside: "Be honest.",
    options: [
      { label: "Shoes off, floor packed", points: { musiek: 2, kickback: 1 } },
      { label: "Good drinks, slow groove", points: { skoolz: 3 } },
      { label: "Everybody singing, badly", points: { kickback: 2, musiek: 1 } },
      { label: "Lights going, cameras out", points: { rose: 3 } },
    ],
  },
  {
    question: "You pick one song for the whole room. What goes on?",
    aside: "No pressure. Everyone is watching.",
    options: [
      { label: "Classic funk, then something new", points: { musiek: 4 } },
      { label: "'90s R&B or something Latin", points: { kickback: 4 } },
      { label: "Smooth jazz or R&B", points: { skoolz: 4 } },
      { label: "Whatever hits when the lights drop", points: { rose: 4 } },
    ],
  },
  {
    question: "Where's the party?",
    aside: "Last one. Then you meet your DJ.",
    options: [{ label: "Austin" }, { label: "Tampa" }, { label: "Somewhere else", value: "" }],
  },
];

export const homeCity = (dj: MatchDj) =>
  teamMembers.find((member) => member.role.startsWith(`${dj.name} —`))?.city;

// The city picked in the last question. Empty for "Somewhere else".
export function partyCity(answers: number[]) {
  const option = matchQuestions[3].options[answers[3]];
  return option ? (option.value ?? option.label) : "";
}

// The best fit who lives in the client's city comes first, then everyone else by taste, since
// any DJ can travel. With no city to go on, taste decides. Ties keep the order of matchDjs.
export function rankDjs(answers: number[]): MatchDj[] {
  const score = (dj: MatchDj) =>
    answers.reduce((sum, choice, i) => sum + (matchQuestions[i]?.options[choice]?.points?.[dj.slug] ?? 0), 0);
  const ranked = [...matchDjs].sort((a, b) => score(b) - score(a));
  const local = ranked.find((dj) => homeCity(dj) === partyCity(answers));
  return local ? [local, ...ranked.filter((dj) => dj !== local)] : ranked;
}

// Answers travel to the booking form as option numbers, such as "0-1-2-0".
export function parseMatch(code: unknown) {
  if (typeof code !== "string" || !/^\d(-\d){3}$/.test(code)) return null;
  const answers = code.split("-").map(Number);
  if (answers.some((choice, i) => !matchQuestions[i].options[choice])) return null;
  const picked = answers.map((choice, i) => matchQuestions[i].options[choice]);
  return {
    eventType: picked[0].value ?? picked[0].label,
    location: picked[3].value ?? picked[3].label,
    notes: `Our night: ${picked[1].label}. Our one song: ${picked[2].label}.`,
  };
}

// Saltbell Cove — species, spots, gear and the shape of a fishing day.

export const VIEW = { width: 1280, height: 720, waterY: 392 };

export const PHASES = [
  { name: "Dawn", from: 0.0, sky: ["#2b4a7a", "#e8906f", "#ffd9a0"], sun: 0.16, bite: 1.25 },
  { name: "Morning", from: 0.18, sky: ["#3d7ac2", "#8ec9e8", "#e8f6ff"], sun: 0.42, bite: 1.0 },
  { name: "Noon", from: 0.42, sky: ["#2f7fd0", "#a5dcf2", "#f4fbff"], sun: 0.72, bite: 0.82 },
  { name: "Golden hour", from: 0.66, sky: ["#4a4a8a", "#e87a5a", "#ffc98a"], sun: 0.9, bite: 1.3 },
  { name: "Dusk", from: 0.86, sky: ["#1d2a52", "#7a4a7a", "#e8906f"], sun: 1.02, bite: 1.15 },
];

export const SPOTS = [
  {
    id: "pier", name: "Pier Shallows", key: "1", depth: "2-4 m", tint: "#2e8aa8",
    blurb: "Warm planks, quick bites, small honest fish.",
    pool: ["sardine", "perch", "mullet", "crab", "perch", "sardine"],
  },
  {
    id: "kelp", name: "Kelp Garden", key: "2", depth: "5-9 m", tint: "#1f7a72",
    blurb: "Green shade. Fish hide, then commit hard.",
    pool: ["perch", "bream", "eel", "mullet", "koi", "bream"],
  },
  {
    id: "deep", name: "Deep Channel", key: "3", depth: "11-18 m", tint: "#17557f",
    blurb: "Cold current, heavy runs, the day's real money.",
    pool: ["bream", "tuna", "eel", "marlin", "koi", "tuna"],
  },
];

// body / fin / stripe colours make each species read at a glance underwater.
export const SPECIES = {
  sardine: { name: "Glass Sardine", rarity: "Common", kg: [0.08, 0.3], coins: 6, fight: 0.35, body: "#bcd8e2", fin: "#7fb2c4", stripe: "#e8f6fa", note: "Flashes like a dropped mirror." },
  perch: { name: "Amber Perch", rarity: "Common", kg: [0.3, 1.1], coins: 14, fight: 0.55, body: "#e8a24a", fin: "#b96a28", stripe: "#7a4218", note: "Bold at dawn, sulky at noon." },
  mullet: { name: "Silver Mullet", rarity: "Common", kg: [0.5, 1.8], coins: 20, fight: 0.7, body: "#c9d4d8", fin: "#8a9aa2", stripe: "#5f747e", note: "Jumps twice, apologises never." },
  crab: { name: "Bell Crab", rarity: "Uncommon", kg: [0.4, 1.2], coins: 34, fight: 0.5, body: "#d95f43", fin: "#a83c26", stripe: "#ffd9a0", note: "Rings faintly. Nobody knows why." },
  bream: { name: "Kelp Bream", rarity: "Uncommon", kg: [0.9, 3.2], coins: 46, fight: 0.95, body: "#5aa86e", fin: "#2f6e44", stripe: "#d8e89a", note: "Wears the garden like a coat." },
  eel: { name: "Ribbon Eel", rarity: "Rare", kg: [1.2, 4.0], coins: 78, fight: 1.15, body: "#4a5aa8", fin: "#2c386e", stripe: "#9ad8e8", note: "A knot that learned to swim." },
  koi: { name: "Moon Koi", rarity: "Rare", kg: [1.5, 5.0], coins: 120, fight: 1.05, body: "#f2e8d8", fin: "#e87a5a", stripe: "#d94a3a", note: "Said to bite only when the bell is quiet." },
  tuna: { name: "Channel Tuna", rarity: "Rare", kg: [3.0, 9.0], coins: 150, fight: 1.45, body: "#2f6ea8", fin: "#1d4a72", stripe: "#bcd8f2", note: "Runs first, negotiates later." },
  marlin: { name: "Saltbell Marlin", rarity: "Legendary", kg: [6.0, 16.0], coins: 340, fight: 1.9, body: "#3a4a9a", fin: "#e8b24a", stripe: "#9ad0f2", note: "The cove's bell was cast in its honour." },
};

export const GEAR = [
  { id: "rod", name: "Rod", icon: "🎣", levels: ["Bamboo Rod", "Glass Rod", "Carbon Rod", "Saltbell Rod"], costs: [0, 90, 240, 520], blurb: "Longer casts reach deeper water." },
  { id: "line", name: "Line", icon: "🧵", levels: ["Twine", "Braided Line", "Steel Leader", "Bellwire"], costs: [0, 80, 220, 480], blurb: "Holds more tension before it sings." },
  { id: "lure", name: "Lure", icon: "🪝", levels: ["Plain Hook", "Copper Spoon", "Glow Jig", "Moon Lure"], costs: [0, 70, 200, 450], blurb: "Faster bites, rarer visitors." },
  { id: "creel", name: "Creel", icon: "🧺", levels: ["Small Creel", "Wicker Creel", "Deep Creel", "Dock Chest"], costs: [0, 60, 170, 380], blurb: "Room for more of the day's catch." },
];

export const CREEL_SIZES = [6, 9, 13, 18];
export const DAY_SECONDS = 300;
export const QUOTA_COINS = 420;

export function phaseAt(dayT) {
  let current = PHASES[0];
  for (const phase of PHASES) if (dayT >= phase.from) current = phase;
  return current;
}

export function speciesList() {
  return Object.entries(SPECIES).map(([id, s]) => ({ id, ...s }));
}

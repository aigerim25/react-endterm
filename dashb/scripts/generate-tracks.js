import { mkdir, readFile, rm, writeFile } from "node:fs/promises";

const EXCLUDE = ["podcast", "text", "spoken", "speech", "sexe", "sex", "sexy", "erotic", "adult", "explicit", "nsfw", "porn"];

const catalogUrl = new URL("../data/catalog.json", import.meta.url);
const outDir = new URL("../public/api/", import.meta.url);
const tracksDir = new URL("tracks/", outDir);

const catalog = JSON.parse(await readFile(catalogUrl, "utf8"));

const BAD_WORDS = /\b(ass|fuck\w*|shit\w*|bitch\w*|dick|cock|porn\w*|sex\w*|nude|naked|pussy|cul|merde|putain|baise\w*)\b/i;

const isClean = (t) =>
  ![...t.genres, ...t.moodTags].some((tag) => EXCLUDE.includes(tag.toLowerCase())) &&
  !BAD_WORDS.test(`${t.title} ${t.artist} ${t.album}`) &&
  !(t.lyrics && BAD_WORDS.test(t.lyrics));

function cleanLyrics(raw) {
  if (!raw) return null;
  const text = raw.replace(/\r\n?/g, "\n").trim();
  const lines = text.split("\n").filter((l) => l.trim());
  return lines.length >= 4 && text.length >= 80 ? text : null;
}

const tracks = catalog.tracks.filter(isClean).map((t) => {
  const lyrics = cleanLyrics(t.lyrics);
  return { ...t, lyrics, hasLyrics: Boolean(lyrics) };
});

const COLORS = {
  chill: "#1e6f78", sleep: "#5b2a86", energy: "#e8590c", hiphop: "#d6336c",
  pop: "#e64980", rock: "#c92a2a", electronic: "#3b5bdb", jazz: "#b08900",
  lounge: "#2b8a3e", folk: "#8c6d1f", sad: "#495057",
};

const usedCategories = new Set(tracks.map((t) => t.category));
const TITLES = {
  chill: "Calm", sleep: "Sleep", energy: "Energy", hiphop: "Hip-hop", pop: "Pop", rock: "Rock",
  electronic: "Electronic", jazz: "Jazz & Funk", lounge: "Lounge", folk: "Folk & World", sad: "Sad",
};

const categories = catalog.categories
  .filter((c) => usedCategories.has(c.id))
  .map((c) => {
    const inCategory = tracks.filter((t) => t.category === c.id);
    const top = [...inCategory].sort((a, b) => b.listens - a.listens)[0];
    return { ...c, title: TITLES[c.id] ?? c.title, count: inCategory.length, color: COLORS[c.id] ?? "#8b5e3c", cover: top?.cover ?? null };
  });

await rm(tracksDir, { recursive: true, force: true });
await mkdir(tracksDir, { recursive: true });

const listItem = ({ lyrics, ...rest }) => rest;
await writeFile(new URL("tracks.json", outDir), JSON.stringify(tracks.map(listItem)));
await writeFile(new URL("categories.json", outDir), JSON.stringify(categories));
for (const t of tracks) {
  await writeFile(new URL(`${t.id}.json`, tracksDir), JSON.stringify(t));
}

console.log(`[api] ${tracks.length} tracks (${tracks.filter((t) => t.hasLyrics).length} with lyrics), ${categories.length} categories -> public/api/`);

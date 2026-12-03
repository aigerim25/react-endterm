import { getTracks, getTracksByIds } from "./tracksApi";
/**
 * @typedef {Object} Playlist
 * @property {string}   id           
 * @property {string}   name         
 * @property {string}   description  
 * @property {string[]} trackIds     
 * @property {"manual"|"smart-mix"} 
 * @property {Object|null} mix      
 * @property {string}   createdAt    
 * @property {string}   updatedAt    
 */

const STORAGE_PREFIX = "verse-playlists";
const CONFIG = { minDelay: 250, maxDelay: 700, errorChance: 0.05 };

export const NAME_MIN = 2;
export const NAME_MAX = 40;
export const DESCRIPTION_MAX = 200;
export const MIX_LENGTHS = [15, 30, 60]; 

function fakeRequest(operation) {
  return new Promise((resolve, reject) => {
    const delay = CONFIG.minDelay + Math.random() * (CONFIG.maxDelay - CONFIG.minDelay);
    setTimeout(async () => {
      if (Math.random() < CONFIG.errorChance) {
        reject(new Error("Server is busy, please try again"));
        return;
      }
      try {
        resolve(await operation());
      } catch (error) {
        reject(error);
      }
    }, delay);
  });
}
const keyFor = (userId) => `${STORAGE_PREFIX}:${userId || "guest"}`;

function readAll(userId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(keyFor(userId)) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(userId, playlists) {
  localStorage.setItem(keyFor(userId), JSON.stringify(playlists));
}

function findOrThrow(playlists, id) {
  const playlist = playlists.find((p) => p.id === id);
  if (!playlist) throw new Error("Playlist not found");
  return playlist;
}


/** @returns {Object<string,string>} */
export function validatePlaylist({ name = "", description = "" }, existing = [], currentId = null) {
  const errors = {};
  const trimmed = name.trim();
  if (trimmed.length < NAME_MIN) errors.name = `Name must be at least ${NAME_MIN} characters`;
  else if (trimmed.length > NAME_MAX) errors.name = `Name must be at most ${NAME_MAX} characters`;
  else if (existing.some((p) => p.id !== currentId && p.name.toLowerCase() === trimmed.toLowerCase())) {
    errors.name = "You already have a playlist with this name";
  }
  if (description.trim().length > DESCRIPTION_MAX) {
    errors.description = `Description must be at most ${DESCRIPTION_MAX} characters`;
  }
  return errors;
}

class ValidationError extends Error {
  constructor(fields) {
    super(Object.values(fields)[0]);
    this.name = "ValidationError";
    this.fields = fields;
  }
}


/** @returns {Promise<Playlist[]>}  */
export function getPlaylists(userId) {
  return fakeRequest(() =>
    readAll(userId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );
}

/** @returns {Promise<Playlist & {tracks: import("./tracksApi").Track[]}>} */
export function getPlaylist(userId, id) {
  return fakeRequest(async () => {
    const playlist = findOrThrow(readAll(userId), id);
    const tracks = await getTracksByIdsSafe(playlist.trackIds);
    return { ...playlist, tracks };
  });
}

async function getTracksByIdsSafe(ids) {
  try {
    return await getTracksByIds(ids);
  } catch {
    return getTracksByIds(ids);
  }
}

/** @returns {Promise<Playlist>} */
export function createPlaylist(userId, { name, description = "", trackIds = [], source = "manual", mix = null }) {
  return fakeRequest(() => {
    const playlists = readAll(userId);
    const errors = validatePlaylist({ name, description }, playlists);
    if (Object.keys(errors).length) throw new ValidationError(errors);

    const now = new Date().toISOString();
    const playlist = {
      id: `pl-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      trackIds: [...new Set(trackIds)],
      source,
      mix,
      createdAt: now,
      updatedAt: now,
    };
    writeAll(userId, [playlist, ...playlists]);
    return playlist;
  });
}

/**  @returns {Promise<Playlist>} */
export function updatePlaylist(userId, id, { name, description }) {
  return fakeRequest(() => {
    const playlists = readAll(userId);
    const playlist = findOrThrow(playlists, id);
    const next = {
      ...playlist,
      name: name ?? playlist.name,
      description: description ?? playlist.description,
    };
    const errors = validatePlaylist(next, playlists, id);
    if (Object.keys(errors).length) throw new ValidationError(errors);

    const updated = { ...next, name: next.name.trim(), description: next.description.trim(), updatedAt: new Date().toISOString() };
    writeAll(userId, playlists.map((p) => (p.id === id ? updated : p)));
    return updated;
  });
}

/** @returns {Promise<{id: string}>} */
export function deletePlaylist(userId, id) {
  return fakeRequest(() => {
    const playlists = readAll(userId);
    findOrThrow(playlists, id);
    writeAll(userId, playlists.filter((p) => p.id !== id));
    return { id };
  });
}

function changeTracks(userId, id, change) {
  return fakeRequest(() => {
    const playlists = readAll(userId);
    const playlist = findOrThrow(playlists, id);
    const updated = { ...playlist, trackIds: change(playlist.trackIds), updatedAt: new Date().toISOString() };
    writeAll(userId, playlists.map((p) => (p.id === id ? updated : p)));
    return updated;
  });
}

export function addTrackToPlaylist(userId, id, trackId) {
  return changeTracks(userId, id, (ids) => {
    if (ids.includes(trackId)) throw new Error("This song is already in the playlist");
    return [...ids, trackId];
  });
}

export function removeTrackFromPlaylist(userId, id, trackId) {
  return changeTracks(userId, id, (ids) => ids.filter((t) => t !== trackId));
}

function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * @param {string|null} userId
 * @param {{categories: string[], minutes: number, onlyLyrics?: boolean, maxPerArtist?: number, name?: string}} options
 * @param {{id: string, title: string}[]} categoryList  for the default name
 * @returns {Promise<{playlist: Playlist, summary: {songs: number, seconds: number, artists: number, target: number}}>}
 */
export async function createSmartMix(userId, options, categoryList = []) {
  const { categories, minutes, onlyLyrics = false, maxPerArtist = 2 } = options;
  if (!categories?.length) throw new ValidationError({ categories: "Choose at least one category" });
  if (!MIX_LENGTHS.includes(Number(minutes))) throw new ValidationError({ minutes: "Choose a length" });
  const pages = await Promise.all(
    categories.map((category) => {
      const query = new URLSearchParams({ category, limit: "48" });
      if (onlyLyrics) query.set("lyrics", "1");
      return getTracks(query.toString());
    }),
  );
  const candidates = shuffle(pages.flatMap((page) => page.data));
  if (candidates.length === 0) throw new Error("No songs match these settings");

  const target = Number(minutes) * 60;
  const picked = [];
  const perArtist = {};
  let total = 0;
  for (const track of candidates) {
    if (total >= target) break;
    if ((perArtist[track.artist] ?? 0) >= maxPerArtist) continue;
    if (total + track.duration > target + 120) continue; 
    picked.push(track);
    perArtist[track.artist] = (perArtist[track.artist] ?? 0) + 1;
    total += track.duration;
  }
  if (picked.length === 0) throw new Error("Could not build a mix, try a longer length");

  const titles = categories.map((id) => categoryList.find((c) => c.id === id)?.title ?? id);
  const existing = readAll(userId);
  let name = options.name?.trim() || `${titles.join(" + ")} Mix`;
  if (name.length > NAME_MAX) name = `${titles[0]} + more Mix`;
  let unique = name;
  for (let n = 2; existing.some((p) => p.name.toLowerCase() === unique.toLowerCase()); n++) unique = `${name} ${n}`;

  const playlist = await createPlaylist(userId, {
    name: unique,
    description: `Smart Mix · ${Math.round(total / 60)} min of ${titles.join(", ")}`,
    trackIds: picked.map((t) => t.id),
    source: "smart-mix",
    mix: { categories, minutes: Number(minutes), onlyLyrics, maxPerArtist },
  });

  return {
    playlist,
    summary: {
      songs: picked.length,
      seconds: total,
      artists: Object.keys(perArtist).length,
      target,
    },
  };
}

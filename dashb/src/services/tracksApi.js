/**
 * @typedef {Object} Track            
 * @property {string}   id            
 * @property {string}   title         
 * @property {string}   artist        
 * @property {string}   album         
 * @property {string}   cover        
 * @property {string}   audio         
 * @property {number}   duration      
 * @property {string}   releaseDate   
 * @property {number}   year          
 * @property {string}   category      
 * @property {string[]} genres        
 * @property {string[]} moodTags      
 * @property {string[]} instruments   
 * @property {boolean}  vocal        
 * @property {string|null} language   
 * @property {string|null} speed      
 * @property {boolean}  hasLyrics     
 * @property {string|null} lyrics    
 * @property {number}   listens       
 * @property {number}   likes         
 * @property {string}   license       
 * @property {string}   shareUrl      
 *
 * @typedef {Object} Category
 * @property {string} id     
 * @property {string} title 
 * @property {number} count  
 *
 * @typedef {Object} TracksPage     
 * @property {Track[]} data           
 * @property {number}  total        
 * @property {number}  page
 * @property {number}  limit
 * @property {number}  totalPages
 * @property {boolean} fromCache      
 */

const API_BASE = "/api";

export const API_CONFIG = {
  minDelay: 300,
  maxDelay: 900,
  errorChance: 0.05,
};

export const PAGE_SIZES = [12, 24, 48];
const DEFAULT_LIMIT = 12;

export const SORT_FIELDS = ["popular", "title", "year", "duration"];


function fakeRequest(operation, { signal } = {}) {
  return new Promise((resolve, reject) => {
    const delay =
      Math.floor(Math.random() * (API_CONFIG.maxDelay - API_CONFIG.minDelay + 1)) +
      API_CONFIG.minDelay;

    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Request aborted", "AbortError"));
    };
    if (signal?.aborted) return abort();
    signal?.addEventListener("abort", abort, { once: true });

    const timer = setTimeout(async () => {
      signal?.removeEventListener("abort", abort);
      if (Math.random() < API_CONFIG.errorChance) {
        reject(new Error("Simulated server error"));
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

async function fetchJson(path, signal) {
  const response = await fetch(`${API_BASE}${path}`, { signal });

  const isJson = (response.headers.get("content-type") || "").includes("json");
  if (response.status === 404 || (response.ok && !isJson)) {
    throw new Error("Track not found");
  }
  if (!response.ok) throw new Error(`Server error: ${response.status}`);

  return {
    data: await response.json(),
    fromCache: response.headers.get("X-From-SW-Cache") === "1",
  };
}

const LENGTH_RANGES = {
  short: [0, 180],
  medium: [180, 300],
  long: [300, Infinity],
};

function matchesSearch(track, q) {
  return [track.title, track.artist, track.album]
    .some((field) => field?.toLowerCase().includes(q));
}

function applyFilters(tracks, params) {
  const q = params.get("q")?.trim().toLowerCase();
  const category = params.get("category");
  const genre = params.get("genre");
  const decade = Number(params.get("decade"));
  const length = LENGTH_RANGES[params.get("length")];
  const vocal = params.get("vocal");
  const onlyLyrics = params.get("lyrics") === "1";
  const lang = params.get("lang");

  return tracks.filter((t) => {
    if (q && !matchesSearch(t, q) && !t.lyricsIndex?.includes(q)) return false;
    if (category && t.category !== category) return false;
    if (genre && !t.genres.includes(genre)) return false;
    if (decade && !(t.year >= decade && t.year < decade + 10)) return false;
    if (length && !(t.duration >= length[0] && t.duration < length[1])) return false;
    if (vocal === "vocal" && !t.vocal) return false;
    if (vocal === "instrumental" && t.vocal) return false;
    if (onlyLyrics && !t.hasLyrics) return false;
    if (lang && t.language !== lang) return false;
    return true;
  });
}

function applySort(tracks, sort, order) {
  const dir = order === "asc" ? 1 : -1;
  const by = {
    popular: (a, b) => a.listens - b.listens,
    title: (a, b) => a.title.localeCompare(b.title),
    year: (a, b) => a.year - b.year,
    duration: (a, b) => a.duration - b.duration,
  }[sort] ?? ((a, b) => a.listens - b.listens);
  return [...tracks].sort((a, b) => by(a, b) * dir);
}

let lyricsIndexPromise = null;
async function withLyricsIndex(tracks, signal) {
  lyricsIndexPromise ??= Promise.all(
    tracks
      .filter((t) => t.hasLyrics)
      .map((t) =>
        fetchJson(`/tracks/${t.id}.json`, signal)
          .then(({ data }) => [t.id, data.lyrics.toLowerCase()])
          .catch(() => [t.id, ""]),
      ),
  ).then((entries) => new Map(entries)).catch((e) => {
    lyricsIndexPromise = null;
    throw e;
  });
  const index = await lyricsIndexPromise;
  return tracks.map((t) => ({ ...t, lyricsIndex: index.get(t.id) }));
}



/**
 * @param {string|URLSearchParams} query  
 * @param {{signal?: AbortSignal}} [options]
 * @returns {Promise<TracksPage>}
 */
export function getTracks(query = "", { signal } = {}) {
  return fakeRequest(async () => {
    const params = new URLSearchParams(query);
    const sort = SORT_FIELDS.includes(params.get("sort")) ? params.get("sort") : "popular";
    const order = params.get("order") === "asc" ? "asc" : "desc";
    const limit = PAGE_SIZES.includes(Number(params.get("limit")))
      ? Number(params.get("limit"))
      : DEFAULT_LIMIT;

    let { data: tracks, fromCache } = await fetchJson("/tracks.json", signal);
    if (params.get("q")?.trim()) tracks = await withLyricsIndex(tracks, signal);

    const filtered = applySort(applyFilters(tracks, params), sort, order);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(Math.max(1, Number(params.get("page")) || 1), totalPages);
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit).map(({ lyricsIndex, ...t }) => t);

    return { data, total, page, limit, totalPages, fromCache };
  }, { signal });
}

/**
 * @param {string} id
 * @param {{signal?: AbortSignal}} [options]
 * @returns {Promise<Track & {fromCache: boolean}>}  
 */
export function getTrackById(id, { signal } = {}) {
  return fakeRequest(async () => {
    if (!/^jm-\d+$/.test(String(id))) throw new Error("Track not found");
    const { data, fromCache } = await fetchJson(`/tracks/${id}.json`, signal);
    return { ...data, fromCache };
  }, { signal });
}

/**
 * @param {string[]} ids
 * @returns {Promise<Track[]>} 
 */
export function getTracksByIds(ids, { signal } = {}) {
  return fakeRequest(async () => {
    const { data } = await fetchJson("/tracks.json", signal);
    const byId = new Map(data.map((t) => [t.id, t]));
    return ids.map((id) => byId.get(id)).filter(Boolean);
  }, { signal });
}

/** @returns {Promise<Category[]>} */
export function getCategories({ signal } = {}) {
  return fakeRequest(async () => (await fetchJson("/categories.json", signal)).data, { signal });
}

/**
 * @returns {Promise<{genres: string[], decades: number[], languages: string[]}>}
 */
export function getFilterOptions({ signal } = {}) {
  return fakeRequest(async () => {
    const { data } = await fetchJson("/tracks.json", signal);
    const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort();
    return {
      genres: uniq(data.flatMap((t) => t.genres)),
      decades: uniq(data.map((t) => Math.floor(t.year / 10) * 10)),
      languages: uniq(data.map((t) => t.language)),
    };
  }, { signal });
}

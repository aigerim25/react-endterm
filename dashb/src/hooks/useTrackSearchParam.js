import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { PAGE_SIZES } from "../services/tracksApi";

export const DEFAULTS = {
  q: "",
  category: "",
  genre: "",
  decade: "",
  length: "",
  vocal: "",
  lyrics: "",
  lang: "",
  sort: "popular",
  order: "desc",
  page: "1",
  limit: String(PAGE_SIZES[0]),
};

const FILTER_KEYS = ["category", "genre", "decade", "length", "vocal", "lyrics", "lang"];

export function useTrackSearchParam() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    const result = {};
    for (const key of Object.keys(DEFAULTS)) {
      result[key] = searchParams.get(key) ?? DEFAULTS[key];
    }
    return result;
  }, [searchParams]);

  const apiQuery = useMemo(() => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== "") query.set(key, value);
    }
    return query.toString();
  }, [params]);

  const update = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(changes)) {
            if (value === "" || value == null || String(value) === DEFAULTS[key]) next.delete(key);
            else next.set(key, String(value));
          }
          if (!("page" in changes)) next.delete("page");
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  const reset = useCallback(() => setSearchParams({}), [setSearchParams]);

  const activeFilters = FILTER_KEYS.filter((key) => key !== "category" && params[key] !== "").length;
  const isBrowsing = [...searchParams.keys()].every((key) => key === "limit");

  return { params, apiQuery, update, reset, activeFilters, isBrowsing };
}

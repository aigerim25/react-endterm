import { useEffect, useState } from "react";
import { getCategories, getFilterOptions } from "../services/tracksApi";

let cached = null;

export function useFilterOptions() {
  const [options, setOptions] = useState(cached);

  useEffect(() => {
    if (cached) return;
    const controller = new AbortController();
    Promise.all([
      getFilterOptions({ signal: controller.signal }),
      getCategories({ signal: controller.signal }),
    ])
      .then(([filters, categories]) => {
        cached = { ...filters, categories };
        setOptions(cached);
      })
      .catch(() => {
      });
    return () => controller.abort();
  }, []);

  return options ?? { genres: [], decades: [], languages: [], categories: [] };
}

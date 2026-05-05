import { useEffect, useMemo, useState } from "react";

import { fetchLiveMarketData, type LiveMarketData } from "@/lib/api/market";
import { mockMarketData } from "@/lib/mockData";

const LIVE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export const useMarketTicker = () => {
  const fallbackData = useMemo(
    () => mockMarketData.filter((market) => ["Or", "Sable", "Fer"].includes(market.substance)),
    []
  );

  const [marketData, setMarketData] = useState<LiveMarketData[]>(fallbackData);

  useEffect(() => {
    let isCancelled = false;

    const loadLiveData = async () => {
      try {
        const liveData = await fetchLiveMarketData();
        if (!isCancelled && liveData.length) {
          setMarketData(liveData);
        }
      } catch {
        // Fallback silencieux vers les données locales si l'API live est indisponible.
      }
    };

    loadLiveData();
    const timer = window.setInterval(loadLiveData, LIVE_REFRESH_INTERVAL_MS);

    return () => {
      isCancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  return marketData;
};


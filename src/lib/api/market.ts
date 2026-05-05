export interface LiveMarketData {
  substance: string;
  symbol: string;
  price_usd: number;
  change_24h: number;
}

export const fetchLiveMarketData = async (): Promise<LiveMarketData[]> => {
  const response = await fetch("/api/market/quotes", {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Market quotes API failed (${response.status})`);
  }

  const payload = (await response.json()) as { items?: LiveMarketData[] };
  return Array.isArray(payload.items) ? payload.items : [];
};

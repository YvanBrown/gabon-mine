/// <reference types="node" />

type VercelReq = { method?: string };
type VercelRes = {
  setHeader(name: string, value: string): void;
  status(code: number): VercelRes;
  json(body: unknown): unknown;
};

type MarketSource = {
  substance: string;
  symbol: string;
  yahooSymbol: string;
};

type YahooChartMeta = {
  regularMarketPrice?: number;
  previousClose?: number;
};

type YahooChartQuote = {
  close?: Array<number | null>;
};

type YahooChartPayload = {
  chart?: {
    result?: Array<{
      meta?: YahooChartMeta;
      indicators?: {
        quote?: YahooChartQuote[];
      };
    }>;
  };
};

type MarketQuote = {
  substance: string;
  symbol: string;
  price_usd: number;
  change_24h: number;
};

const MARKET_SOURCES: MarketSource[] = [
  { substance: "Or", symbol: "XAU", yahooSymbol: "GC=F" },
  { substance: "Fer", symbol: "FE", yahooSymbol: "TIO=F" },
  { substance: "Sable", symbol: "VMC", yahooSymbol: "VMC" },
];

const MARKET_CACHE_TTL_MS = 5 * 60 * 1000;

let cachedItems: MarketQuote[] | null = null;
let cachedAt = 0;

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const getLastValidClose = (values: Array<number | null> | undefined) => {
  if (!values?.length) return null;
  for (let i = values.length - 1; i >= 0; i -= 1) {
    const value = values[i];
    if (isFiniteNumber(value)) return value;
  }
  return null;
};

const getPreviousValidClose = (
  values: Array<number | null> | undefined,
  excludeValue: number | null
) => {
  if (!values?.length || !isFiniteNumber(excludeValue)) return null;
  let skippedCurrent = false;
  for (let i = values.length - 1; i >= 0; i -= 1) {
    const value = values[i];
    if (!isFiniteNumber(value)) continue;

    if (!skippedCurrent && value === excludeValue) {
      skippedCurrent = true;
      continue;
    }
    return value;
  }
  return null;
};

const parseYahooPayload = (
  source: MarketSource,
  payload: unknown
): MarketQuote | null => {
  const chart = payload as YahooChartPayload;
  const result = chart?.chart?.result?.[0];
  const meta = result?.meta;
  const quote = result?.indicators?.quote?.[0];

  const closeValues = quote?.close;
  const fallbackPrice = getLastValidClose(closeValues);
  const fallbackPreviousClose = getPreviousValidClose(closeValues, fallbackPrice);

  const price = isFiniteNumber(meta?.regularMarketPrice)
    ? meta.regularMarketPrice
    : fallbackPrice;
  const previousClose = isFiniteNumber(meta?.previousClose)
    ? meta.previousClose
    : fallbackPreviousClose;

  if (!isFiniteNumber(price) || !isFiniteNumber(previousClose) || previousClose === 0) {
    return null;
  }

  const changePercent = ((price - previousClose) / previousClose) * 100;

  return {
    substance: source.substance,
    symbol: source.symbol,
    price_usd: Number(price.toFixed(2)),
    change_24h: Number(changePercent.toFixed(2)),
  };
};

const fetchQuote = async (source: MarketSource): Promise<MarketQuote | null> => {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    source.yahooSymbol
  )}?interval=1d&range=5d`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0",
    },
  });

  if (!response.ok) {
    return null;
  }

  const payload = await response.json();
  return parseYahooPayload(source, payload);
};

const setCacheHeaders = (res: VercelRes) => {
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
};

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  setCacheHeaders(res);

  const now = Date.now();
  if (cachedItems?.length && now - cachedAt < MARKET_CACHE_TTL_MS) {
    return res.status(200).json({
      items: cachedItems,
      updated_at: new Date(cachedAt).toISOString(),
      cache: "hit",
    });
  }

  try {
    const settled = await Promise.allSettled(MARKET_SOURCES.map(fetchQuote));
    const items = settled
      .filter(
        (entry): entry is PromiseFulfilledResult<MarketQuote | null> =>
          entry.status === "fulfilled"
      )
      .map((entry) => entry.value)
      .filter((entry): entry is MarketQuote => Boolean(entry));

    if (!items.length) {
      if (cachedItems?.length) {
        return res.status(200).json({
          items: cachedItems,
          updated_at: new Date(cachedAt).toISOString(),
          cache: "stale",
        });
      }

      return res.status(502).json({
        error: "No market data available",
      });
    }

    cachedItems = items;
    cachedAt = now;

    return res.status(200).json({
      items,
      updated_at: new Date(now).toISOString(),
      cache: "miss",
    });
  } catch (error) {
    if (cachedItems?.length) {
      return res.status(200).json({
        items: cachedItems,
        updated_at: new Date(cachedAt).toISOString(),
        cache: "stale",
      });
    }

    console.error("[market-quotes] Fetch error:", error);
    return res.status(502).json({ error: "Market quotes fetch failed" });
  }
}

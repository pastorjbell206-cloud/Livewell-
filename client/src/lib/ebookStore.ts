/**
 * Whether the direct-sale store is on. The page asks the server, so turning
 * the flag on does not need a new client build. Until the answer arrives,
 * nothing for sale is shown.
 */
import { useEffect, useState } from "react";

export interface EbookProductStatus {
  priceCents: number;
  available: boolean;
}

export interface EbookStatus {
  enabled: boolean;
  products: Record<string, EbookProductStatus>;
}

let cache: Promise<EbookStatus | null> | null = null;

export function resetEbookStoreCache(): void {
  cache = null;
}

export function loadEbookStatus(): Promise<EbookStatus | null> {
  if (!cache) {
    cache = fetch("/api/ebook/status", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          cache = null;
          return null;
        }
        const data: unknown = await res.json();
        if (!data || typeof data !== "object" || !("enabled" in data) || typeof (data as { enabled: unknown }).enabled !== "boolean") {
          cache = null;
          return null;
        }
        return data as EbookStatus;
      })
      .catch(() => {
        cache = null;
        return null;
      });
  }
  return cache;
}

export function useEbookStatus(): EbookStatus | null {
  const [status, setStatus] = useState<EbookStatus | null>(null);
  useEffect(() => {
    let live = true;
    loadEbookStatus().then((next) => {
      if (live) setStatus(next);
    });
    return () => {
      live = false;
    };
  }, []);
  return status;
}

/** The product, when the store is on and the catalog marks it available. */
export function useProductForSale(product: string): EbookProductStatus | null {
  const status = useEbookStatus();
  if (!status?.enabled) return null;
  const row = status.products[product];
  if (!row?.available || typeof row.priceCents !== "number") return null;
  return row;
}

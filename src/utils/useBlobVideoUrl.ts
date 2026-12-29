import { useEffect, useState } from 'react';

/**
 * Module-level cache of fetched video Blob URLs so re-renders or repeated
 * mounts never re-download large video files over the network.
 */
const blobUrlCache = new Map<string, string>();
const inFlightFetches = new Map<string, Promise<string>>();
const activeConsumerCounts = new Map<string, number>();

async function fetchAndCreateBlobUrl(src: string): Promise<string> {
  const cached = blobUrlCache.get(src);
  if (cached) return cached;

  const existingPromise = inFlightFetches.get(src);
  if (existingPromise) return existingPromise;

  const requestPromise = fetch(src)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch video (${response.status}): ${src}`);
      }
      return response.blob();
    })
    .then((blob) => {
      const objectUrl = URL.createObjectURL(blob);
      blobUrlCache.set(src, objectUrl);
      inFlightFetches.delete(src);

      // If every consumer unmounted before fetch completed, release memory cleanly
      if ((activeConsumerCounts.get(src) ?? 0) <= 0) {
        URL.revokeObjectURL(objectUrl);
        blobUrlCache.delete(src);
      }

      return objectUrl;
    })
    .catch((err) => {
      inFlightFetches.delete(src);
      throw err;
    });

  inFlightFetches.set(src, requestPromise);
  return requestPromise;
}

/**
 * Fetches a static video into an in-memory Blob URL so seeking and looping
 * work reliably even on static hosts (such as Cloudflare Workers) that serve
 * HTTP 200 without 206 Partial Content byte-range headers.
 *
 * Falls back to the raw `src` string only if `fetch` fails.
 */
export function useBlobVideoUrl(src: string | undefined, enabled = true): string | undefined {
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(() => {
    if (!enabled || !src) return undefined;
    return blobUrlCache.get(src);
  });

  useEffect(() => {
    if (!enabled || !src) {
      setResolvedUrl(undefined);
      return;
    }

    let cancelled = false;
    activeConsumerCounts.set(src, (activeConsumerCounts.get(src) ?? 0) + 1);

    const cached = blobUrlCache.get(src);
    if (cached) {
      setResolvedUrl(cached);
    } else {
      fetchAndCreateBlobUrl(src)
        .then((objectUrl) => {
          if (!cancelled) {
            setResolvedUrl(objectUrl);
          }
        })
        .catch(() => {
          if (!cancelled) {
            // Fall back to raw src only if fetch fails
            setResolvedUrl(src);
          }
        });
    }

    return () => {
      cancelled = true;
      const nextCount = Math.max(0, (activeConsumerCounts.get(src) ?? 1) - 1);
      if (nextCount === 0) {
        activeConsumerCounts.delete(src);
        const urlToRevoke = blobUrlCache.get(src);
        if (urlToRevoke) {
          URL.revokeObjectURL(urlToRevoke);
          blobUrlCache.delete(src);
        }
      } else {
        activeConsumerCounts.set(src, nextCount);
      }
    };
  }, [src, enabled]);

  return resolvedUrl;
}

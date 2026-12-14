"use client";
import { useEffect, useState } from "react";
import { getMediaRecord } from "./idb";

export function useMediaUrl(assetId?: string | null): { url: string | null; loading: boolean; error: string } {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(assetId));
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    if (!assetId) {
      setUrl(null);
      setLoading(false);
      setError("");
      return;
    }
    setLoading(true);
    setError("");
    getMediaRecord(assetId)
      .then((record) => {
        if (!active) return;
        if (!record) {
          setUrl(null);
          setError("Asset not found in browser storage.");
        } else {
          createdUrl = URL.createObjectURL(record.blob);
          setUrl(createdUrl);
        }
      })
      .catch((err) => {
        if (active) setError((err as Error).message || "Failed to load media from IndexedDB.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [assetId]);

  return { url, loading, error };
}

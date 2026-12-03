"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface HeartsContextValue {
  getCount: (artworkId: string, fallback?: number) => number;
  isHearted: (artworkId: string) => boolean;
  isPending: (artworkId: string) => boolean;
  toggleHeart: (artworkId: string) => Promise<boolean>;
}

const HeartsContext = createContext<HeartsContextValue | null>(null);

interface HeartsProviderProps {
  artworkIds: string[];
  initialCounts: Record<string, number>;
  children: ReactNode;
}

export function HeartsProvider({
  artworkIds,
  initialCounts,
  children,
}: HeartsProviderProps) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [heartedMap, setHeartedMap] = useState<Record<string, boolean>>({});
  const [pendingMap, setPendingMap] = useState<Record<string, boolean>>({});

  // Tiene traccia delle opere già toccate dall'utente prima del completamento del fetch iniziale
  const touchedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (artworkIds.length === 0) return;

    const controller = new AbortController();
    const query = encodeURIComponent(artworkIds.join(","));

    fetch(`/api/hearts?ids=${query}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            heartedIds?: string[];
            counts?: Record<string, number>;
          } | null
        ) => {
          if (!data) return;

          if (Array.isArray(data.heartedIds) && data.heartedIds.length > 0) {
            setHeartedMap((prev) => {
              const next = { ...prev };
              for (const id of data.heartedIds!) {
                if (!touchedRef.current.has(id)) {
                  next[id] = true;
                }
              }
              return next;
            });
          }

          if (data.counts && Object.keys(data.counts).length > 0) {
            setCounts((prev) => {
              const next = { ...prev };
              for (const [id, count] of Object.entries(data.counts!)) {
                if (!touchedRef.current.has(id) && typeof count === "number") {
                  next[id] = count;
                }
              }
              return next;
            });
          }
        }
      )
      .catch(() => {
        // Ignora errori di rete silenziosamente: restano i conteggi SSR cached
      });

    return () => controller.abort();
  }, [artworkIds]);

  const getCount = useCallback(
    (artworkId: string, fallback = 0) => {
      return counts[artworkId] ?? initialCounts[artworkId] ?? fallback;
    },
    [counts, initialCounts]
  );

  const isHearted = useCallback(
    (artworkId: string) => Boolean(heartedMap[artworkId]),
    [heartedMap]
  );

  const isPending = useCallback(
    (artworkId: string) => Boolean(pendingMap[artworkId]),
    [pendingMap]
  );

  const toggleHeart = useCallback(
    async (artworkId: string): Promise<boolean> => {
      if (pendingMap[artworkId]) {
        return Boolean(heartedMap[artworkId]);
      }

      touchedRef.current.add(artworkId);
      const prevLiked = Boolean(heartedMap[artworkId]);
      const prevCount = counts[artworkId] ?? initialCounts[artworkId] ?? 0;
      const optimisticLiked = !prevLiked;
      const optimisticCount = Math.max(
        0,
        prevCount + (optimisticLiked ? 1 : -1)
      );

      setPendingMap((prev) => ({ ...prev, [artworkId]: true }));
      setHeartedMap((prev) => ({ ...prev, [artworkId]: optimisticLiked }));
      setCounts((prev) => ({ ...prev, [artworkId]: optimisticCount }));

      try {
        const res = await fetch("/api/hearts/toggle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ artworkId }),
        });

        if (!res.ok) {
          throw new Error("HEART_TOGGLE_FAILED");
        }

        const data = (await res.json()) as {
          hearted: boolean;
          count: number;
        };

        setHeartedMap((prev) => ({ ...prev, [artworkId]: data.hearted }));
        setCounts((prev) => ({ ...prev, [artworkId]: data.count }));
        return data.hearted;
      } catch {
        // Rollback in caso di errore o rate limit
        setHeartedMap((prev) => ({ ...prev, [artworkId]: prevLiked }));
        setCounts((prev) => ({ ...prev, [artworkId]: prevCount }));
        return prevLiked;
      } finally {
        setPendingMap((prev) => {
          const next = { ...prev };
          delete next[artworkId];
          return next;
        });
      }
    },
    [counts, heartedMap, initialCounts, pendingMap]
  );

  return (
    <HeartsContext.Provider
      value={{ getCount, isHearted, isPending, toggleHeart }}
    >
      {children}
    </HeartsContext.Provider>
  );
}

export function useHearts(): HeartsContextValue | null {
  return useContext(HeartsContext);
}

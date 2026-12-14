import { useEffect, useRef } from "react";

/**
 * Appelle load(isRefresh) une premiere fois, puis toutes les `intervalMs` ms.
 * - load(false) : chargement initial (affiche le spinner)
 * - load(true)  : rafraichissement silencieux
 * Pause automatique quand l'onglet est cache ou quand enabled = false.
 */
export default function useAutoRefresh(load, { intervalMs = 10000, enabled = true } = {}) {
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    const first = setTimeout(() => loadRef.current(false), 0);
    return () => clearTimeout(first);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const tick = () => {
      if (!document.hidden) loadRef.current(true);
    };
    const id = setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [enabled, intervalMs]);
}
// Petits utilitaires d'affichage partagés par le dashboard, les rapports et les alertes.

export const SEVERITY_ORDER = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

// Couleurs de criticité (ordre fixe, jamais "recyclées" pour autre chose)
export const SEVERITY_COLORS = {
  CRITICAL: "#ef4444",
  HIGH: "#f97316",
  MEDIUM: "#f59e0b",
  LOW: "#38bdf8",
};

/** Classe CSS du badge pour une criticité (les classes .badge-* existent dans App.css / soc.css). */
export function severityBadgeClass(severity) {
  switch (String(severity || "").toUpperCase()) {
    case "CRITICAL":
      return "badge badge-critical";
    case "HIGH":
      return "badge badge-high";
    case "MEDIUM":
      return "badge badge-warning";
    case "LOW":
      return "badge badge-info";
    default:
      return "badge badge-default";
  }
}

/** Durée en secondes -> texte lisible (MTTD). */
export function fmtSeconds(seconds) {
  if (seconds === null || seconds === undefined) return "—";
  if (seconds < 1) return "< 1 s";
  if (seconds < 60) return `${Math.round(seconds)} s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} min`;
  return `${(seconds / 3600).toFixed(1)} h`;
}

/** Durée en minutes -> texte lisible (MTTR). */
export function fmtMinutes(minutes) {
  if (minutes === null || minutes === undefined) return "—";
  if (minutes < 1) return `${Math.round(minutes * 60)} s`;
  if (minutes < 60) return `${minutes.toFixed(1)} min`;
  if (minutes < 1440) return `${(minutes / 60).toFixed(1)} h`;
  return `${(minutes / 1440).toFixed(1)} j`;
}

export function formatDateTime(date) {
  if (!date) return "-";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Date locale -> "YYYY-MM-DDTHH:mm:ss" (format attendu par le backend, sans fuseau). */
export function toApiDateTime(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

/** Télécharge un Blob (réponse axios responseType: "blob") sous le nom donné. */
export function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
/** "il y a ..." compact : 12s ago, 5m ago, 3h ago, 2d ago. */
export function timeAgo(date) {
  if (!date) return "-";
  const s = Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
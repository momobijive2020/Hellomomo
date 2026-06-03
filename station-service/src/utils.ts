export function formatFCFA(montant: number): string {
  return (
    new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
      Math.round(montant)
    ) + " FCFA"
  );
}

export function formatLitres(litres: number): string {
  return (
    new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(litres) +
    " L"
  );
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) {
    console.warn("[station-service] Date invalide :", iso);
    return "Date invalide";
  }
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function estAujourdhui(iso: string): boolean {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

import type { Produit, ProduitId } from "./types";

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
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function findProduit(produits: Produit[], id: ProduitId): Produit | undefined {
  return produits.find((p) => p.id === id);
}

export function getProduitNom(produits: Produit[], id: ProduitId): string {
  const p = findProduit(produits, id);
  return p ? p.nom : id;
}

export function parseNum(value: string): number {
  return parseFloat(value) || 0;
}

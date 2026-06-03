import type { AppData, Produit, Vente, Livraison } from "./types";

const STORAGE_KEY = "station-service-data-v1";

const produitsParDefaut: Produit[] = [
  {
    id: "gasoil",
    nom: "Gasoil",
    prix: 755,
    cout: 640,
    stock: 8200,
    capacite: 20000,
    seuilAlerte: 3000,
  },
  {
    id: "super",
    nom: "Super",
    prix: 775,
    cout: 655,
    stock: 5400,
    capacite: 15000,
    seuilAlerte: 2500,
  },
  {
    id: "petrole",
    nom: "Pétrole",
    prix: 595,
    cout: 500,
    stock: 1800,
    capacite: 10000,
    seuilAlerte: 2000,
  },
];

function donneesParDefaut(): AppData {
  return { produits: produitsParDefaut, ventes: [], livraisons: [] };
}

function estTableauValide(val: unknown): val is unknown[] {
  return Array.isArray(val);
}

function estProduitValide(p: unknown): p is Produit {
  if (typeof p !== "object" || p === null) return false;
  const o = p as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.nom === "string" &&
    typeof o.prix === "number" && Number.isFinite(o.prix) &&
    typeof o.cout === "number" && Number.isFinite(o.cout) &&
    typeof o.stock === "number" && Number.isFinite(o.stock) &&
    typeof o.capacite === "number" && Number.isFinite(o.capacite) &&
    typeof o.seuilAlerte === "number" && Number.isFinite(o.seuilAlerte)
  );
}

export function chargerDonnees(): AppData {
  try {
    const brut = localStorage.getItem(STORAGE_KEY);
    if (!brut) return donneesParDefaut();
    const data = JSON.parse(brut);
    if (
      typeof data !== "object" ||
      data === null ||
      !estTableauValide(data.produits) ||
      !estTableauValide(data.ventes) ||
      !estTableauValide(data.livraisons) ||
      !data.produits.every(estProduitValide)
    ) {
      return donneesParDefaut();
    }
    return data as AppData;
  } catch {
    return donneesParDefaut();
  }
}

export function sauvegarderDonnees(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function reinitialiserDonnees(): AppData {
  const data = donneesParDefaut();
  sauvegarderDonnees(data);
  return data;
}

export function genererId(): string {
  return crypto.randomUUID();
}

export type { AppData, Produit, Vente, Livraison };

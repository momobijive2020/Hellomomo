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

export function chargerDonnees(): AppData {
  try {
    const brut = localStorage.getItem(STORAGE_KEY);
    if (!brut) return donneesParDefaut();
    const data = JSON.parse(brut) as AppData;
    if (!data.produits || !data.ventes || !data.livraisons) {
      console.warn(
        "[station-service] Données locales incomplètes, réinitialisation."
      );
      return donneesParDefaut();
    }
    return data;
  } catch (err) {
    console.error(
      "[station-service] Impossible de charger les données sauvegardées :",
      err
    );
    return donneesParDefaut();
  }
}

export class StorageError extends Error {
  readonly originalCause: unknown;
  constructor(message: string, originalCause?: unknown) {
    super(message);
    this.name = "StorageError";
    this.originalCause = originalCause;
  }
}

export function sauvegarderDonnees(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === "QuotaExceededError"
        ? "Espace de stockage navigateur plein."
        : "Impossible de sauvegarder les données.";
    console.error("[station-service]", message, err);
    throw new StorageError(message, err);
  }
}

export function reinitialiserDonnees(): AppData {
  const data = donneesParDefaut();
  sauvegarderDonnees(data);
  return data;
}

export function genererId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export type { AppData, Produit, Vente, Livraison };

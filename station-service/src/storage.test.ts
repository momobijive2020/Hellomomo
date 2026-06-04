import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  chargerDonnees,
  sauvegarderDonnees,
  reinitialiserDonnees,
  genererId,
} from "./storage";
import type { AppData } from "./types";

const STORAGE_KEY = "station-service-data-v1";

function makeStorage() {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      for (const k of Object.keys(store)) delete store[k];
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn(() => null),
  };
}

beforeEach(() => {
  const mock = makeStorage();
  Object.defineProperty(globalThis, "localStorage", {
    value: mock,
    writable: true,
    configurable: true,
  });
});

describe("chargerDonnees", () => {
  it("returns default data when localStorage is empty", () => {
    const data = chargerDonnees();
    expect(data.produits).toHaveLength(3);
    expect(data.ventes).toEqual([]);
    expect(data.livraisons).toEqual([]);
  });

  it("returns default data when stored JSON is invalid", () => {
    localStorage.setItem(STORAGE_KEY, "not-json");
    const data = chargerDonnees();
    expect(data.produits).toHaveLength(3);
  });

  it("returns default data when stored object is missing fields", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ produits: [] }));
    const data = chargerDonnees();
    expect(data.produits).toHaveLength(3);
  });

  it("returns stored data when it is valid", () => {
    const stored: AppData = {
      produits: [
        {
          id: "gasoil",
          nom: "Gasoil",
          prix: 800,
          cout: 650,
          stock: 5000,
          capacite: 20000,
          seuilAlerte: 3000,
        },
      ],
      ventes: [],
      livraisons: [],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    const data = chargerDonnees();
    expect(data.produits).toHaveLength(1);
    expect(data.produits[0].prix).toBe(800);
  });

  it("default products have expected IDs", () => {
    const data = chargerDonnees();
    const ids = data.produits.map((p) => p.id);
    expect(ids).toContain("gasoil");
    expect(ids).toContain("super");
    expect(ids).toContain("petrole");
  });
});

describe("sauvegarderDonnees", () => {
  it("writes data to localStorage", () => {
    const data: AppData = {
      produits: [],
      ventes: [],
      livraisons: [],
    };
    sauvegarderDonnees(data);
    expect(localStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(data)
    );
  });
});

describe("reinitialiserDonnees", () => {
  it("returns default data and persists it", () => {
    const data = reinitialiserDonnees();
    expect(data.produits).toHaveLength(3);
    expect(data.ventes).toEqual([]);
    expect(data.livraisons).toEqual([]);
    expect(localStorage.setItem).toHaveBeenCalled();
  });
});

describe("genererId", () => {
  it("returns a non-empty string", () => {
    const id = genererId();
    expect(id).toBeTruthy();
    expect(typeof id).toBe("string");
  });

  it("generates unique IDs", () => {
    const ids = new Set(Array.from({ length: 100 }, () => genererId()));
    expect(ids.size).toBe(100);
  });
});

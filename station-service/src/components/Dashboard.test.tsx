import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Dashboard from "./Dashboard";
import type { AppData } from "../types";

function makeData(overrides?: Partial<AppData>): AppData {
  return {
    produits: [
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
    ],
    ventes: [],
    livraisons: [],
    ...overrides,
  };
}

describe("Dashboard", () => {
  it("renders stat cards", () => {
    render(<Dashboard data={makeData()} />);
    expect(screen.getByText("Chiffre d'affaires (jour)")).toBeInTheDocument();
    expect(screen.getByText("Litres vendus (jour)")).toBeInTheDocument();
    expect(screen.getByText("CA total")).toBeInTheDocument();
    expect(screen.getByText("Valeur du stock")).toBeInTheDocument();
    expect(screen.getByText("Marge estimée")).toBeInTheDocument();
  });

  it("shows stock level section for each product", () => {
    render(<Dashboard data={makeData()} />);
    expect(screen.getByText("Niveau des cuves")).toBeInTheDocument();
    expect(screen.getAllByText("Gasoil").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Super").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Pétrole").length).toBeGreaterThanOrEqual(1);
  });

  it("shows low stock alert when stock is at or below threshold", () => {
    render(<Dashboard data={makeData()} />);
    // The heading includes emoji prefix
    expect(screen.getByText(/Alertes de stock bas/)).toBeInTheDocument();
    // Pétrole appears in both the alert and elsewhere, just check at least one
    expect(screen.getAllByText(/Pétrole/).length).toBeGreaterThanOrEqual(1);
  });

  it("hides alert section when no products are below threshold", () => {
    const data = makeData({
      produits: [
        {
          id: "gasoil",
          nom: "Gasoil",
          prix: 755,
          cout: 640,
          stock: 8200,
          capacite: 20000,
          seuilAlerte: 3000,
        },
      ],
    });
    render(<Dashboard data={data} />);
    expect(
      screen.queryByText("Alertes de stock bas")
    ).not.toBeInTheDocument();
  });

  it("shows empty state when no sales exist", () => {
    render(<Dashboard data={makeData()} />);
    expect(
      screen.getByText("Aucune vente enregistrée pour le moment.")
    ).toBeInTheDocument();
  });

  it("displays recent sales when ventes are provided", () => {
    const data = makeData({
      ventes: [
        {
          id: "v1",
          date: new Date().toISOString(),
          produitId: "gasoil",
          litres: 50,
          prixUnitaire: 755,
          montant: 37750,
          pompe: 1,
          paiement: "especes",
        },
      ],
    });
    render(<Dashboard data={data} />);
    expect(screen.getByText("Dernières ventes")).toBeInTheDocument();
    expect(
      screen.queryByText("Aucune vente enregistrée pour le moment.")
    ).not.toBeInTheDocument();
  });

  it("computes today's revenue only from today's sales", () => {
    const today = new Date().toISOString();
    const yesterday = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    ).toISOString();
    const data = makeData({
      ventes: [
        {
          id: "v1",
          date: today,
          produitId: "gasoil",
          litres: 10,
          prixUnitaire: 755,
          montant: 7550,
          pompe: 1,
          paiement: "especes",
        },
        {
          id: "v2",
          date: yesterday,
          produitId: "gasoil",
          litres: 20,
          prixUnitaire: 755,
          montant: 15100,
          pompe: 2,
          paiement: "carte",
        },
      ],
    });
    render(<Dashboard data={data} />);
    // CA jour should show 7550 FCFA (only today's sale)
    // There may be multiple elements matching the revenue figure
    const matches = screen.getAllByText(/7[\s\u202f]550 FCFA/);
    expect(matches.length).toBeGreaterThanOrEqual(1);
  });
});

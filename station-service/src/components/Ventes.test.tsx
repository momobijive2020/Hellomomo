import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Ventes from "./Ventes";
import type { Produit, Vente } from "../types";

const produits: Produit[] = [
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
];

describe("Ventes", () => {
  it("renders the sale form", () => {
    render(<Ventes produits={produits} ventes={[]} onVente={vi.fn()} />);
    expect(screen.getByText("Enregistrer une vente")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Enregistrer la vente" })
    ).toBeInTheDocument();
  });

  it("shows empty state when no sales exist", () => {
    render(<Ventes produits={produits} ventes={[]} onVente={vi.fn()} />);
    expect(
      screen.getByText("Aucune vente enregistrée.")
    ).toBeInTheDocument();
  });

  it("displays the sales history table when ventes exist", () => {
    const ventes: Vente[] = [
      {
        id: "v1",
        date: new Date().toISOString(),
        produitId: "gasoil",
        litres: 25,
        prixUnitaire: 755,
        montant: 18875,
        pompe: 1,
        paiement: "especes",
      },
    ];
    render(<Ventes produits={produits} ventes={ventes} onVente={vi.fn()} />);
    expect(screen.getByText("Historique des ventes (1)")).toBeInTheDocument();
    expect(screen.queryByText("Aucune vente enregistrée.")).not.toBeInTheDocument();
  });

  it("shows error when submitting with zero litres", async () => {
    const user = userEvent.setup();
    render(<Ventes produits={produits} ventes={[]} onVente={vi.fn()} />);

    await user.click(
      screen.getByRole("button", { name: "Enregistrer la vente" })
    );

    expect(
      screen.getByText("Veuillez saisir un nombre de litres valide.")
    ).toBeInTheDocument();
  });

  it("shows error when requesting more than available stock", async () => {
    const user = userEvent.setup();
    const onVente = vi.fn();
    render(<Ventes produits={produits} ventes={[]} onVente={onVente} />);

    const litresInput = screen.getByPlaceholderText("ex: 25");
    await user.type(litresInput, "99999");

    await user.click(
      screen.getByRole("button", { name: "Enregistrer la vente" })
    );

    expect(screen.getByText(/Stock insuffisant/)).toBeInTheDocument();
    expect(onVente).not.toHaveBeenCalled();
  });

  it("calls onVente with correct data on valid submission", async () => {
    const user = userEvent.setup();
    const onVente = vi.fn();
    render(<Ventes produits={produits} ventes={[]} onVente={onVente} />);

    const litresInput = screen.getByPlaceholderText("ex: 25");
    await user.type(litresInput, "50");

    await user.click(
      screen.getByRole("button", { name: "Enregistrer la vente" })
    );

    expect(onVente).toHaveBeenCalledTimes(1);
    const call = onVente.mock.calls[0][0];
    expect(call.produitId).toBe("gasoil");
    expect(call.litres).toBe(50);
    expect(call.prixUnitaire).toBe(755);
  });

  it("clears the litres field after successful submission", async () => {
    const user = userEvent.setup();
    render(
      <Ventes produits={produits} ventes={[]} onVente={vi.fn()} />
    );

    const litresInput = screen.getByPlaceholderText("ex: 25") as HTMLInputElement;
    await user.type(litresInput, "10");
    await user.click(
      screen.getByRole("button", { name: "Enregistrer la vente" })
    );

    expect(litresInput.value).toBe("");
  });

  it("displays current stock info for the selected product", () => {
    render(<Ventes produits={produits} ventes={[]} onVente={vi.fn()} />);
    expect(screen.getByText(/Stock Gasoil/)).toBeInTheDocument();
  });
});

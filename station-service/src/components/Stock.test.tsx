import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Stock from "./Stock";
import type { Produit, Livraison } from "../types";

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

describe("Stock", () => {
  it("renders the products table", () => {
    render(
      <Stock
        produits={produits}
        livraisons={[]}
        onLivraison={vi.fn()}
        onMajProduit={vi.fn()}
      />
    );
    expect(screen.getByText("Produits & prix")).toBeInTheDocument();
    expect(screen.getAllByText("Gasoil").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Super").length).toBeGreaterThanOrEqual(1);
  });

  it("renders the delivery form", () => {
    render(
      <Stock
        produits={produits}
        livraisons={[]}
        onLivraison={vi.fn()}
        onMajProduit={vi.fn()}
      />
    );
    expect(
      screen.getByText("Nouvelle livraison (réapprovisionnement)")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Enregistrer la livraison" })
    ).toBeInTheDocument();
  });

  it("shows empty state when no deliveries exist", () => {
    render(
      <Stock
        produits={produits}
        livraisons={[]}
        onLivraison={vi.fn()}
        onMajProduit={vi.fn()}
      />
    );
    expect(
      screen.getByText("Aucune livraison enregistrée.")
    ).toBeInTheDocument();
  });

  it("displays deliveries when they exist", () => {
    const livraisons: Livraison[] = [
      {
        id: "l1",
        date: new Date().toISOString(),
        produitId: "gasoil",
        litres: 5000,
        coutUnitaire: 640,
        coutTotal: 3200000,
        fournisseur: "Total",
      },
    ];
    render(
      <Stock
        produits={produits}
        livraisons={livraisons}
        onLivraison={vi.fn()}
        onMajProduit={vi.fn()}
      />
    );
    expect(screen.getByText("Total")).toBeInTheDocument();
    expect(
      screen.queryByText("Aucune livraison enregistrée.")
    ).not.toBeInTheDocument();
  });

  it("shows error when submitting delivery with zero litres", async () => {
    const user = userEvent.setup();
    render(
      <Stock
        produits={produits}
        livraisons={[]}
        onLivraison={vi.fn()}
        onMajProduit={vi.fn()}
      />
    );

    await user.click(
      screen.getByRole("button", { name: "Enregistrer la livraison" })
    );

    expect(
      screen.getByText("Veuillez saisir une quantité valide.")
    ).toBeInTheDocument();
  });

  it("shows error when delivery exceeds tank capacity", async () => {
    const user = userEvent.setup();
    const onLivraison = vi.fn();
    render(
      <Stock
        produits={produits}
        livraisons={[]}
        onLivraison={onLivraison}
        onMajProduit={vi.fn()}
      />
    );

    // Gasoil: stock 8200, capacity 20000 → max delivery is 11800
    const litresInput = screen.getByLabelText("Litres livrés");
    await user.type(litresInput, "15000");

    await user.click(
      screen.getByRole("button", { name: "Enregistrer la livraison" })
    );

    expect(screen.getByText(/Capacité dépassée/)).toBeInTheDocument();
    expect(onLivraison).not.toHaveBeenCalled();
  });

  it("calls onLivraison with correct data on valid submission", async () => {
    const user = userEvent.setup();
    const onLivraison = vi.fn();
    render(
      <Stock
        produits={produits}
        livraisons={[]}
        onLivraison={onLivraison}
        onMajProduit={vi.fn()}
      />
    );

    const litresInput = screen.getByLabelText("Litres livrés");
    await user.type(litresInput, "1000");

    const coutInput = screen.getByLabelText("Coût d'achat/L");
    await user.type(coutInput, "640");

    const fournisseurInput = screen.getByLabelText("Fournisseur");
    await user.type(fournisseurInput, "Total");

    await user.click(
      screen.getByRole("button", { name: "Enregistrer la livraison" })
    );

    expect(onLivraison).toHaveBeenCalledTimes(1);
    const call = onLivraison.mock.calls[0][0];
    expect(call.produitId).toBe("gasoil");
    expect(call.litres).toBe(1000);
    expect(call.coutUnitaire).toBe(640);
    expect(call.fournisseur).toBe("Total");
  });

  it("calls onMajProduit when editing a product price", async () => {
    const user = userEvent.setup();
    const onMajProduit = vi.fn();
    render(
      <Stock
        produits={produits}
        livraisons={[]}
        onLivraison={vi.fn()}
        onMajProduit={onMajProduit}
      />
    );

    // Find price inputs — there should be one per product
    const priceInputs = screen.getAllByDisplayValue("755");
    expect(priceInputs.length).toBeGreaterThan(0);

    await user.clear(priceInputs[0]);
    await user.type(priceInputs[0], "800");

    expect(onMajProduit).toHaveBeenCalled();
  });
});

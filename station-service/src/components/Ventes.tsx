import { useState } from "react";
import type { Produit, Vente, ProduitId } from "../types";
import { formatFCFA, formatLitres, formatDate, findProduit, getProduitNom, parseNum } from "../utils";
import { ProductSelect, DataTable } from "./shared";

interface Props {
  produits: Produit[];
  ventes: Vente[];
  onVente: (v: Omit<Vente, "id" | "date" | "montant">) => void;
}

export default function Ventes({ produits, ventes, onVente }: Props) {
  const [produitId, setProduitId] = useState<ProduitId>(produits[0].id);
  const [litres, setLitres] = useState("");
  const [pompe, setPompe] = useState("1");
  const [paiement, setPaiement] = useState<Vente["paiement"]>("especes");
  const [erreur, setErreur] = useState("");

  const produit = findProduit(produits, produitId)!;
  const litresNum = parseNum(litres);
  const montant = litresNum * produit.prix;

  function valider(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    if (litresNum <= 0) {
      setErreur("Veuillez saisir un nombre de litres valide.");
      return;
    }
    if (litresNum > produit.stock) {
      setErreur(
        `Stock insuffisant : ${formatLitres(produit.stock)} disponibles.`
      );
      return;
    }
    onVente({
      produitId,
      litres: litresNum,
      prixUnitaire: produit.prix,
      pompe: parseInt(pompe, 10) || 1,
      paiement,
    });
    setLitres("");
  }

  const ventesColumns = [
    { header: "Date", render: (v: Vente) => formatDate(v.date) },
    { header: "Produit", render: (v: Vente) => getProduitNom(produits, v.produitId) },
    { header: "Litres", render: (v: Vente) => formatLitres(v.litres) },
    { header: "Montant", render: (v: Vente) => formatFCFA(v.montant) },
    { header: "Pompe", render: (v: Vente) => `#${v.pompe}` },
    { header: "Paiement", render: (v: Vente) => v.paiement },
  ];

  return (
    <div className="grid-2">
      <div className="card">
        <h3>Enregistrer une vente</h3>
        <form onSubmit={valider} className="form">
          <ProductSelect
            produits={produits}
            value={produitId}
            onChange={setProduitId}
            renderLabel={(p) => `${p.nom} — ${formatFCFA(p.prix)}/L`}
          />

          <label>
            Litres
            <input
              type="number"
              min="0"
              step="0.01"
              value={litres}
              onChange={(e) => setLitres(e.target.value)}
              placeholder="ex: 25"
            />
          </label>

          <div className="form-row">
            <label>
              Pompe n°
              <input
                type="number"
                min="1"
                value={pompe}
                onChange={(e) => setPompe(e.target.value)}
              />
            </label>
            <label>
              Paiement
              <select
                value={paiement}
                onChange={(e) =>
                  setPaiement(e.target.value as Vente["paiement"])
                }
              >
                <option value="especes">Espèces</option>
                <option value="carte">Carte</option>
                <option value="mobile">Mobile money</option>
              </select>
            </label>
          </div>

          <div className="total-box">
            <span>Montant à payer</span>
            <strong>{formatFCFA(montant)}</strong>
          </div>

          {erreur && <p className="erreur">{erreur}</p>}

          <button type="submit" className="btn-primary">
            Enregistrer la vente
          </button>
          <p className="muted">
            Stock {produit.nom} : {formatLitres(produit.stock)}
          </p>
        </form>
      </div>

      <div className="card">
        <h3>Historique des ventes ({ventes.length})</h3>
        <DataTable
          items={ventes}
          columns={ventesColumns}
          keyFn={(v) => v.id}
          emptyMessage="Aucune vente enregistrée."
        />
      </div>
    </div>
  );
}

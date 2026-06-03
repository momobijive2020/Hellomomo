import { useState } from "react";
import type { Produit, Livraison, ProduitId } from "../types";
import { formatFCFA, formatLitres, formatDate, findProduit, getProduitNom, parseNum } from "../utils";
import { ProductSelect, DataTable } from "./shared";

interface Props {
  produits: Produit[];
  livraisons: Livraison[];
  onLivraison: (l: Omit<Livraison, "id" | "date" | "coutTotal">) => void;
  onMajProduit: (p: Produit) => void;
}

export default function Stock({
  produits,
  livraisons,
  onLivraison,
  onMajProduit,
}: Props) {
  const [produitId, setProduitId] = useState<ProduitId>(produits[0].id);
  const [litres, setLitres] = useState("");
  const [coutUnitaire, setCoutUnitaire] = useState("");
  const [fournisseur, setFournisseur] = useState("");
  const [erreur, setErreur] = useState("");

  function validerLivraison(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    const litresNum = parseNum(litres);
    const coutNum = parseNum(coutUnitaire);
    const produit = findProduit(produits, produitId)!;
    if (litresNum <= 0) {
      setErreur("Veuillez saisir une quantité valide.");
      return;
    }
    if (produit.stock + litresNum > produit.capacite) {
      setErreur(
        `Capacité dépassée : la cuve ${produit.nom} ne peut contenir que ${formatLitres(
          produit.capacite
        )}.`
      );
      return;
    }
    onLivraison({
      produitId,
      litres: litresNum,
      coutUnitaire: coutNum,
      fournisseur: fournisseur.trim() || "—",
    });
    setLitres("");
    setCoutUnitaire("");
    setFournisseur("");
  }

  const livraisonsColumns = [
    { header: "Date", render: (l: Livraison) => formatDate(l.date) },
    { header: "Produit", render: (l: Livraison) => getProduitNom(produits, l.produitId) },
    { header: "Litres", render: (l: Livraison) => formatLitres(l.litres) },
    { header: "Coût total", render: (l: Livraison) => formatFCFA(l.coutTotal) },
    { header: "Fournisseur", render: (l: Livraison) => l.fournisseur },
  ];

  return (
    <div className="stock">
      <div className="card">
        <h3>Produits & prix</h3>
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Prix vente/L</th>
                <th>Coût achat/L</th>
                <th>Stock</th>
                <th>Capacité</th>
                <th>Seuil alerte</th>
              </tr>
            </thead>
            <tbody>
              {produits.map((p) => (
                <tr key={p.id}>
                  <td>{p.nom}</td>
                  <td>
                    <input
                      className="cell-input"
                      type="number"
                      value={p.prix}
                      onChange={(e) =>
                        onMajProduit({
                          ...p,
                          prix: parseNum(e.target.value),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input"
                      type="number"
                      value={p.cout}
                      onChange={(e) =>
                        onMajProduit({
                          ...p,
                          cout: parseNum(e.target.value),
                        })
                      }
                    />
                  </td>
                  <td>{formatLitres(p.stock)}</td>
                  <td>
                    <input
                      className="cell-input"
                      type="number"
                      value={p.capacite}
                      onChange={(e) =>
                        onMajProduit({
                          ...p,
                          capacite: parseNum(e.target.value),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input"
                      type="number"
                      value={p.seuilAlerte}
                      onChange={(e) =>
                        onMajProduit({
                          ...p,
                          seuilAlerte: parseNum(e.target.value),
                        })
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">
          Les prix, capacités et seuils sont modifiables directement.
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Nouvelle livraison (réapprovisionnement)</h3>
          <form onSubmit={validerLivraison} className="form">
            <ProductSelect
              produits={produits}
              value={produitId}
              onChange={setProduitId}
            />
            <div className="form-row">
              <label>
                Litres livrés
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={litres}
                  onChange={(e) => setLitres(e.target.value)}
                  placeholder="ex: 5000"
                />
              </label>
              <label>
                Coût d'achat/L
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={coutUnitaire}
                  onChange={(e) => setCoutUnitaire(e.target.value)}
                  placeholder="ex: 640"
                />
              </label>
            </div>
            <label>
              Fournisseur
              <input
                type="text"
                value={fournisseur}
                onChange={(e) => setFournisseur(e.target.value)}
                placeholder="ex: Total Énergies"
              />
            </label>
            {erreur && <p className="erreur">{erreur}</p>}
            <button type="submit" className="btn-primary">
              Enregistrer la livraison
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Historique des livraisons ({livraisons.length})</h3>
          <DataTable
            items={livraisons}
            columns={livraisonsColumns}
            keyFn={(l) => l.id}
            emptyMessage="Aucune livraison enregistrée."
          />
        </div>
      </div>
    </div>
  );
}

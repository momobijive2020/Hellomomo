import { useState } from "react";
import type { Produit, Livraison, ProduitId } from "../types";
import { formatFCFA, formatLitres, formatDate } from "../utils";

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
  const [produitId, setProduitId] = useState<ProduitId>(
    produits.length > 0 ? produits[0].id : ("gasoil" as ProduitId)
  );
  const [litres, setLitres] = useState("");
  const [coutUnitaire, setCoutUnitaire] = useState("");
  const [fournisseur, setFournisseur] = useState("");
  const [erreur, setErreur] = useState("");

  function validerLivraison(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    const litresNum = parseFloat(litres) || 0;
    const coutNum = parseFloat(coutUnitaire) || 0;
    const produit = produits.find((p) => p.id === produitId);
    if (!produit) {
      setErreur("Produit introuvable. Vérifiez votre sélection.");
      return;
    }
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
                          prix: parseFloat(e.target.value) || 0,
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
                          cout: parseFloat(e.target.value) || 0,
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
                          capacite: parseFloat(e.target.value) || 0,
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
                          seuilAlerte: parseFloat(e.target.value) || 0,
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
            <label>
              Produit
              <select
                value={produitId}
                onChange={(e) => setProduitId(e.target.value as ProduitId)}
              >
                {produits.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nom}
                  </option>
                ))}
              </select>
            </label>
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
          {livraisons.length === 0 ? (
            <p className="vide">Aucune livraison enregistrée.</p>
          ) : (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Produit</th>
                    <th>Litres</th>
                    <th>Coût total</th>
                    <th>Fournisseur</th>
                  </tr>
                </thead>
                <tbody>
                  {livraisons.map((l) => {
                    const p = produits.find((x) => x.id === l.produitId);
                    return (
                      <tr key={l.id}>
                        <td>{formatDate(l.date)}</td>
                        <td>{p ? p.nom : l.produitId}</td>
                        <td>{formatLitres(l.litres)}</td>
                        <td>{formatFCFA(l.coutTotal)}</td>
                        <td>{l.fournisseur}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

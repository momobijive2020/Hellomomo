import { useState } from "react";
import type { Produit, Vente, ProduitId } from "../types";
import { formatFCFA, formatLitres, formatDate } from "../utils";

interface Props {
  produits: Produit[];
  ventes: Vente[];
  onVente: (v: Omit<Vente, "id" | "date" | "montant">) => void;
}

export default function Ventes({ produits, ventes, onVente }: Props) {
  const [produitId, setProduitId] = useState<ProduitId>(
    produits.length > 0 ? produits[0].id : ("gasoil" as ProduitId)
  );
  const [litres, setLitres] = useState("");
  const [pompe, setPompe] = useState("1");
  const [paiement, setPaiement] = useState<Vente["paiement"]>("especes");
  const [erreur, setErreur] = useState("");

  const produit = produits.find((p) => p.id === produitId);
  const litresNum = parseFloat(litres) || 0;
  const montant = produit ? litresNum * produit.prix : 0;

  function valider(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    if (!produit) {
      setErreur("Produit introuvable. Veuillez en sélectionner un autre.");
      return;
    }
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

  return (
    <div className="grid-2">
      <div className="card">
        <h3>Enregistrer une vente</h3>
        <form onSubmit={valider} className="form">
          <label>
            Produit
            <select
              value={produitId}
              onChange={(e) => setProduitId(e.target.value as ProduitId)}
            >
              {produits.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom} — {formatFCFA(p.prix)}/L
                </option>
              ))}
            </select>
          </label>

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
          {produit && (
            <p className="muted">
              Stock {produit.nom} : {formatLitres(produit.stock)}
            </p>
          )}
        </form>
      </div>

      <div className="card">
        <h3>Historique des ventes ({ventes.length})</h3>
        {ventes.length === 0 ? (
          <p className="vide">Aucune vente enregistrée.</p>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Produit</th>
                  <th>Litres</th>
                  <th>Montant</th>
                  <th>Pompe</th>
                  <th>Paiement</th>
                </tr>
              </thead>
              <tbody>
                {ventes.map((v) => {
                  const p = produits.find((x) => x.id === v.produitId);
                  return (
                    <tr key={v.id}>
                      <td>{formatDate(v.date)}</td>
                      <td>{p ? p.nom : v.produitId}</td>
                      <td>{formatLitres(v.litres)}</td>
                      <td>{formatFCFA(v.montant)}</td>
                      <td>#{v.pompe}</td>
                      <td>{v.paiement}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

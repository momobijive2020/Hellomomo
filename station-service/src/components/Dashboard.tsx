import type { AppData } from "../types";
import { formatFCFA, formatLitres, estAujourdhui, formatDate } from "../utils";

interface Props {
  data: AppData;
}

export default function Dashboard({ data }: Props) {
  const { produits, ventes, livraisons } = data;

  const ventesJour = ventes.filter((v) => estAujourdhui(v.date));
  const caJour = ventesJour.reduce((s, v) => s + v.montant, 0);
  const litresJour = ventesJour.reduce((s, v) => s + v.litres, 0);
  const caTotal = ventes.reduce((s, v) => s + v.montant, 0);

  const valeurStock = produits.reduce((s, p) => s + p.stock * p.cout, 0);

  // Marge estimée sur l'ensemble des ventes
  const margeTotale = ventes.reduce((s, v) => {
    const p = produits.find((x) => x.id === v.produitId);
    const cout = p ? p.cout : 0;
    return s + (v.prixUnitaire - cout) * v.litres;
  }, 0);

  const alertes = produits.filter((p) => p.stock <= p.seuilAlerte);

  const caParProduit = produits.map((p) => {
    const montant = ventes
      .filter((v) => v.produitId === p.id)
      .reduce((s, v) => s + v.montant, 0);
    return { produit: p, montant };
  });
  const maxCa = Math.max(1, ...caParProduit.map((c) => c.montant));

  const dernieresVentes = ventes.slice(0, 5);

  return (
    <div className="dashboard">
      <div className="cards">
        <div className="card stat">
          <span className="stat-label">Chiffre d'affaires (jour)</span>
          <span className="stat-value">{formatFCFA(caJour)}</span>
          <span className="stat-sub">{ventesJour.length} vente(s)</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Litres vendus (jour)</span>
          <span className="stat-value">{formatLitres(litresJour)}</span>
          <span className="stat-sub">tous produits</span>
        </div>
        <div className="card stat">
          <span className="stat-label">CA total</span>
          <span className="stat-value">{formatFCFA(caTotal)}</span>
          <span className="stat-sub">{ventes.length} vente(s)</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Valeur du stock</span>
          <span className="stat-value">{formatFCFA(valeurStock)}</span>
          <span className="stat-sub">au prix d'achat</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Marge estimée</span>
          <span className="stat-value">{formatFCFA(margeTotale)}</span>
          <span className="stat-sub">ventes - coût</span>
        </div>
      </div>

      {alertes.length > 0 && (
        <div className="card alerte-card">
          <h3>⚠️ Alertes de stock bas</h3>
          <ul>
            {alertes.map((p) => (
              <li key={p.id}>
                <strong>{p.nom}</strong> : {formatLitres(p.stock)} restants
                (seuil {formatLitres(p.seuilAlerte)})
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3>Niveau des cuves</h3>
          {produits.map((p) => {
            const pct = Math.min(100, (p.stock / p.capacite) * 100);
            const bas = p.stock <= p.seuilAlerte;
            return (
              <div key={p.id} className="cuve">
                <div className="cuve-head">
                  <span>{p.nom}</span>
                  <span>
                    {formatLitres(p.stock)} / {formatLitres(p.capacite)}
                  </span>
                </div>
                <div className="barre">
                  <div
                    className={`barre-fill ${bas ? "barre-basse" : ""}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <h3>Chiffre d'affaires par produit</h3>
          {caParProduit.map(({ produit, montant }) => (
            <div key={produit.id} className="cuve">
              <div className="cuve-head">
                <span>{produit.nom}</span>
                <span>{formatFCFA(montant)}</span>
              </div>
              <div className="barre">
                <div
                  className="barre-fill barre-ca"
                  style={{ width: `${(montant / maxCa) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Dernières ventes</h3>
        {dernieresVentes.length === 0 ? (
          <p className="vide">Aucune vente enregistrée pour le moment.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Produit</th>
                <th>Litres</th>
                <th>Montant</th>
                <th>Pompe</th>
              </tr>
            </thead>
            <tbody>
              {dernieresVentes.map((v) => {
                const p = produits.find((x) => x.id === v.produitId);
                return (
                  <tr key={v.id}>
                    <td>{formatDate(v.date)}</td>
                    <td>{p ? p.nom : v.produitId}</td>
                    <td>{formatLitres(v.litres)}</td>
                    <td>{formatFCFA(v.montant)}</td>
                    <td>#{v.pompe}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <p className="muted">
        {livraisons.length} livraison(s) enregistrée(s) au total.
      </p>
    </div>
  );
}

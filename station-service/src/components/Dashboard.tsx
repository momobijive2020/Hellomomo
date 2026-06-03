import type { AppData, Vente } from "../types";
import { formatFCFA, formatLitres, estAujourdhui, formatDate, getProduitNom } from "../utils";
import { StatCard, BarreProgression, DataTable } from "./shared";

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

  const ventesColumns = [
    { header: "Date", render: (v: Vente) => formatDate(v.date) },
    { header: "Produit", render: (v: Vente) => getProduitNom(produits, v.produitId) },
    { header: "Litres", render: (v: Vente) => formatLitres(v.litres) },
    { header: "Montant", render: (v: Vente) => formatFCFA(v.montant) },
    { header: "Pompe", render: (v: Vente) => `#${v.pompe}` },
  ];

  return (
    <div className="dashboard">
      <div className="cards">
        <StatCard
          label="Chiffre d'affaires (jour)"
          value={formatFCFA(caJour)}
          sub={`${ventesJour.length} vente(s)`}
        />
        <StatCard
          label="Litres vendus (jour)"
          value={formatLitres(litresJour)}
          sub="tous produits"
        />
        <StatCard
          label="CA total"
          value={formatFCFA(caTotal)}
          sub={`${ventes.length} vente(s)`}
        />
        <StatCard
          label="Valeur du stock"
          value={formatFCFA(valeurStock)}
          sub="au prix d'achat"
        />
        <StatCard
          label="Marge estimée"
          value={formatFCFA(margeTotale)}
          sub="ventes - coût"
        />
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
          {produits.map((p) => (
            <BarreProgression
              key={p.id}
              label={p.nom}
              valueLabel={`${formatLitres(p.stock)} / ${formatLitres(p.capacite)}`}
              pourcentage={(p.stock / p.capacite) * 100}
              variante={p.stock <= p.seuilAlerte ? "barre-basse" : ""}
            />
          ))}
        </div>

        <div className="card">
          <h3>Chiffre d'affaires par produit</h3>
          {caParProduit.map(({ produit, montant }) => (
            <BarreProgression
              key={produit.id}
              label={produit.nom}
              valueLabel={formatFCFA(montant)}
              pourcentage={(montant / maxCa) * 100}
              variante="barre-ca"
            />
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Dernières ventes</h3>
        <DataTable
          items={dernieresVentes}
          columns={ventesColumns}
          keyFn={(v) => v.id}
          emptyMessage="Aucune vente enregistrée pour le moment."
        />
      </div>

      <p className="muted">
        {livraisons.length} livraison(s) enregistrée(s) au total.
      </p>
    </div>
  );
}

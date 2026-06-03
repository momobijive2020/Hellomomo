import { Component, useCallback, useState } from "react";
import type { ErrorInfo, ReactNode } from "react";
import "./App.css";
import type { AppData, Vente, Livraison, Produit } from "./types";
import {
  chargerDonnees,
  sauvegarderDonnees,
  reinitialiserDonnees,
  genererId,
  StorageError,
} from "./storage";
import Dashboard from "./components/Dashboard";
import Ventes from "./components/Ventes";
import Stock from "./components/Stock";

type Onglet = "dashboard" | "ventes" | "stock";

const onglets: { id: Onglet; label: string; icone: string }[] = [
  { id: "dashboard", label: "Tableau de bord", icone: "📊" },
  { id: "ventes", label: "Ventes", icone: "⛽" },
  { id: "stock", label: "Stock & Produits", icone: "🛢️" },
];

function sauvegarder(data: AppData): string | null {
  try {
    sauvegarderDonnees(data);
    return null;
  } catch (err) {
    return err instanceof StorageError
      ? err.message
      : "Erreur inattendue lors de la sauvegarde.";
  }
}

function App() {
  const [data, setDataRaw] = useState<AppData>(() => chargerDonnees());
  const [onglet, setOnglet] = useState<Onglet>("dashboard");
  const [erreurSauvegarde, setErreurSauvegarde] = useState<string | null>(null);

  const setData = useCallback(
    (updater: AppData | ((prev: AppData) => AppData)) => {
      setDataRaw((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        setErreurSauvegarde(sauvegarder(next));
        return next;
      });
    },
    []
  );

  function enregistrerVente(v: Omit<Vente, "id" | "date" | "montant">) {
    const produit = data.produits.find((p) => p.id === v.produitId);
    if (!produit) {
      console.error(
        `[station-service] Produit inconnu : "${v.produitId}". Vente ignorée.`
      );
      return;
    }
    const montant = v.litres * v.prixUnitaire;
    const vente: Vente = {
      ...v,
      id: genererId(),
      date: new Date().toISOString(),
      montant,
    };
    setData((d) => ({
      ...d,
      ventes: [vente, ...d.ventes],
      produits: d.produits.map((p) =>
        p.id === v.produitId
          ? { ...p, stock: Math.max(0, p.stock - v.litres) }
          : p
      ),
    }));
  }

  function enregistrerLivraison(
    l: Omit<Livraison, "id" | "date" | "coutTotal">
  ) {
    const produit = data.produits.find((p) => p.id === l.produitId);
    if (!produit) {
      console.error(
        `[station-service] Produit inconnu : "${l.produitId}". Livraison ignorée.`
      );
      return;
    }
    const coutTotal = l.litres * l.coutUnitaire;
    const livraison: Livraison = {
      ...l,
      id: genererId(),
      date: new Date().toISOString(),
      coutTotal,
    };
    setData((d) => ({
      ...d,
      livraisons: [livraison, ...d.livraisons],
      produits: d.produits.map((p) =>
        p.id === l.produitId
          ? { ...p, stock: Math.min(p.capacite, p.stock + l.litres) }
          : p
      ),
    }));
  }

  function majProduit(produit: Produit) {
    setData((d) => ({
      ...d,
      produits: d.produits.map((p) => (p.id === produit.id ? produit : p)),
    }));
  }

  function reinitialiser() {
    if (
      window.confirm(
        "Réinitialiser toutes les données (ventes, livraisons, stocks) ?"
      )
    ) {
      setData(reinitialiserDonnees());
    }
  }

  return (
    <div className="app">
      {erreurSauvegarde && (
        <div className="erreur-banner" role="alert">
          ⚠️ {erreurSauvegarde}
        </div>
      )}
      <header className="topbar">
        <div className="brand">
          <span className="brand-logo">⛽</span>
          <div>
            <h1>Station-Service</h1>
            <p>Gestion des produits pétroliers</p>
          </div>
        </div>
        <button className="btn-ghost" onClick={reinitialiser}>
          Réinitialiser
        </button>
      </header>

      <nav className="tabs">
        {onglets.map((o) => (
          <button
            key={o.id}
            className={`tab ${onglet === o.id ? "tab-active" : ""}`}
            onClick={() => setOnglet(o.id)}
          >
            <span className="tab-icone">{o.icone}</span>
            {o.label}
          </button>
        ))}
      </nav>

      <main className="content">
        {onglet === "dashboard" && <Dashboard data={data} />}
        {onglet === "ventes" && (
          <Ventes
            produits={data.produits}
            ventes={data.ventes}
            onVente={enregistrerVente}
          />
        )}
        {onglet === "stock" && (
          <Stock
            produits={data.produits}
            livraisons={data.livraisons}
            onLivraison={enregistrerLivraison}
            onMajProduit={majProduit}
          />
        )}
      </main>

      <footer className="footer">
        Données stockées localement dans votre navigateur.
      </footer>
    </div>
  );
}

interface EBState {
  error: Error | null;
}

class ErrorBoundary extends Component<{ children: ReactNode }, EBState> {
  state: EBState = { error: null };

  static getDerivedStateFromError(error: Error): EBState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[station-service] Erreur non attrapée :", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="erreur-boundary">
          <h2>Une erreur est survenue</h2>
          <p>{this.state.error.message}</p>
          <button
            className="btn-primary"
            onClick={() => this.setState({ error: null })}
          >
            Réessayer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function AppWithBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

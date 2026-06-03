export type ProduitId = "gasoil" | "petrole" | "super";

export interface Produit {
  id: ProduitId;
  nom: string;
  prix: number; // prix de vente par litre (FCFA)
  cout: number; // prix d'achat par litre (FCFA)
  stock: number; // litres en cuve
  capacite: number; // capacité de la cuve en litres
  seuilAlerte: number; // seuil d'alerte en litres
}

export interface Vente {
  id: string;
  date: string; // ISO
  produitId: ProduitId;
  litres: number;
  prixUnitaire: number;
  montant: number;
  pompe: number;
  paiement: "especes" | "carte" | "mobile";
}

export interface Livraison {
  id: string;
  date: string; // ISO
  produitId: ProduitId;
  litres: number;
  coutUnitaire: number;
  coutTotal: number;
  fournisseur: string;
}

export interface AppData {
  produits: Produit[];
  ventes: Vente[];
  livraisons: Livraison[];
}

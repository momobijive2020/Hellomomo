# Station-Service — Gestion des produits pétroliers

Application web de gestion d'une station-service vendant du **Gasoil**, du **Pétrole** et du **Super**.

## Fonctionnalités

- **Tableau de bord** : chiffre d'affaires (jour et total), litres vendus, valeur du stock, marge estimée, alertes de stock bas, niveau des cuves et CA par produit.
- **Ventes** : enregistrement d'une vente (produit, litres, pompe, mode de paiement) avec calcul automatique du montant et décrémentation du stock. Historique complet.
- **Stock & Produits** : modification des prix de vente / coûts d'achat / capacités / seuils d'alerte, enregistrement des livraisons (réapprovisionnement) et historique.

Les données sont persistées localement dans le navigateur (`localStorage`).

## Stack technique

- React 19 + TypeScript
- Vite
- CSS (sans dépendance UI externe)

## Développement

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production
npm run lint     # vérification ESLint
npm run preview  # prévisualiser le build
```

L'application démarre sur http://localhost:5173.

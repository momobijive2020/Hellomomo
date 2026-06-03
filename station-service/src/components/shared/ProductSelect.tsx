import type { Produit, ProduitId } from "../../types";

interface Props {
  produits: Produit[];
  value: ProduitId;
  onChange: (id: ProduitId) => void;
  renderLabel?: (p: Produit) => string;
}

export default function ProductSelect({
  produits,
  value,
  onChange,
  renderLabel,
}: Props) {
  return (
    <label>
      Produit
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as ProduitId)}
      >
        {produits.map((p) => (
          <option key={p.id} value={p.id}>
            {renderLabel ? renderLabel(p) : p.nom}
          </option>
        ))}
      </select>
    </label>
  );
}

interface Props {
  label: string;
  valueLabel: string;
  pourcentage: number;
  variante?: string;
}

export default function BarreProgression({
  label,
  valueLabel,
  pourcentage,
  variante,
}: Props) {
  return (
    <div className="cuve">
      <div className="cuve-head">
        <span>{label}</span>
        <span>{valueLabel}</span>
      </div>
      <div className="barre">
        <div
          className={`barre-fill ${variante ?? ""}`}
          style={{ width: `${Math.min(100, pourcentage)}%` }}
        />
      </div>
    </div>
  );
}

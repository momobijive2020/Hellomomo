interface Props {
  label: string;
  value: string;
  sub: string;
}

export default function StatCard({ label, value, sub }: Props) {
  return (
    <div className="card stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      <span className="stat-sub">{sub}</span>
    </div>
  );
}

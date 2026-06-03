import type { ReactNode } from "react";

interface Column<T> {
  header: string;
  render: (item: T) => ReactNode;
}

interface Props<T> {
  items: T[];
  columns: Column<T>[];
  keyFn: (item: T) => string;
  emptyMessage: string;
}

export default function DataTable<T>({
  items,
  columns,
  keyFn,
  emptyMessage,
}: Props<T>) {
  if (items.length === 0) {
    return <p className="vide">{emptyMessage}</p>;
  }

  return (
    <div className="table-scroll">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.header}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={keyFn(item)}>
              {columns.map((col) => (
                <td key={col.header}>{col.render(item)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

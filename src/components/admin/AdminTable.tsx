interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface Props<T extends Record<string, unknown>> {
  columns: Column<T>[];
  data: T[];
  emptyLabel?: string;
}

export default function AdminTable<T extends Record<string, unknown>>({ columns, data, emptyLabel }: Props<T>) {
  return (
    <div className="border border-blanc/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-blanc/10 bg-anthracite/50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left font-inter text-[9px] uppercase tracking-[0.3em] text-blanc/30"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center font-inter text-xs text-blanc/20">
                  {emptyLabel ?? 'Aucune donnée'}
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr key={i} className="border-b border-blanc/5 hover:bg-blanc/2 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 font-inter text-sm text-blanc/60">
                      {col.render ? col.render(row) : String(row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

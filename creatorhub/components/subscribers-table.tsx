type Row = { id: string; status: string; plan_type: string; created_at: string };

export function SubscribersTable({ rows }: { rows: Row[] }) {
  return (
    <table className="w-full table-auto text-sm">
      <thead>
        <tr className="text-left text-muted-foreground">
          <th className="p-3">ID</th>
          <th className="p-3">Plan</th>
          <th className="p-3">Estado</th>
          <th className="p-3">Fecha</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className="border-t">
            <td className="p-3 font-mono text-xs">{r.id}</td>
            <td className="p-3">{r.plan_type}</td>
            <td className="p-3">{r.status}</td>
            <td className="p-3">{new Date(r.created_at).toLocaleDateString()}</td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={4} className="p-6 text-center text-muted-foreground">Sin datos aún</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

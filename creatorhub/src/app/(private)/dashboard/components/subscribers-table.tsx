"use client";
import { useEffect, useState } from "react";

interface Row { email: string; status: string; created_at: string }

export function SubscribersTable() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    const fetcher = async () => {
      const res = await fetch("/api/subscribers/mock");
      if (res.ok) setRows(await res.json());
    };
    fetcher();
  }, []);

  return (
    <div className="rounded-2xl border overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-black/5 dark:bg-white/5">
            <th className="text-left p-3">Email</th>
            <th className="text-left p-3">Estado</th>
            <th className="text-left p-3">Fecha</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t">
              <td className="p-3">{r.email}</td>
              <td className="p-3">{r.status}</td>
              <td className="p-3">{new Date(r.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

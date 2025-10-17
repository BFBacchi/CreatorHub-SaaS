"use client";

import { ResponsiveContainer, AreaChart, Area, Tooltip, CartesianGrid, XAxis, YAxis } from "recharts";

export function Stats({ views, subscribers, revenue }: { views: number; subscribers: number; revenue: number }) {
  const data = [
    { name: "Lun", views, subscribers, revenue },
    { name: "Mar", views: views * 0.9, subscribers: subscribers * 0.95, revenue: revenue * 1.02 },
    { name: "Mié", views: views * 1.1, subscribers: subscribers * 1.05, revenue: revenue * 0.98 },
    { name: "Jue", views: views * 1.2, subscribers: subscribers * 1.1, revenue: revenue * 1.03 },
    { name: "Vie", views: views * 0.8, subscribers: subscribers * 0.9, revenue: revenue * 0.97 },
  ];

  return (
    <div className="col-span-3 grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border p-4">
        <h3 className="text-sm text-muted-foreground">Vistas</h3>
        <p className="text-2xl font-semibold">{Math.round(views)}</p>
      </div>
      <div className="rounded-2xl border p-4">
        <h3 className="text-sm text-muted-foreground">Suscriptores</h3>
        <p className="text-2xl font-semibold">{Math.round(subscribers)}</p>
      </div>
      <div className="rounded-2xl border p-4">
        <h3 className="text-sm text-muted-foreground">Ingresos</h3>
        <p className="text-2xl font-semibold">${Math.round(revenue)}</p>
      </div>

      <div className="md:col-span-3 rounded-2xl border p-4">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="views" stroke="#3b82f6" fillOpacity={1} fill="url(#colorViews)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

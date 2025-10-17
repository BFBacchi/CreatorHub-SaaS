import { getSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";
import { StatsChart } from "./components/stats";
import { UploadModal } from "./components/upload-modal";
import { SubscribersTable } from "./components/subscribers-table";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="flex items-center gap-3">
          <UploadModal />
          <Link href="/" className="underline">Ir al inicio</Link>
        </div>
      </div>
      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        <div className="rounded-2xl border p-4">Bienvenido {user?.email}</div>
        <div className="rounded-2xl border p-4">Ingresos: $0</div>
        <div className="rounded-2xl border p-4">Suscriptores: 0</div>
      </div>
      <div className="rounded-2xl border p-4">
        <h2 className="font-semibold mb-3">Ingresos (7 días)</h2>
        <StatsChart />
      </div>
      <div className="space-y-3">
        <h2 className="font-semibold">Suscriptores</h2>
        <SubscribersTable />
      </div>
    </div>
  );
}

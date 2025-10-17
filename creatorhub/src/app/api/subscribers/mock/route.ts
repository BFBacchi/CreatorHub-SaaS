export async function GET() {
  return Response.json([
    { email: "ana@example.com", status: "active", created_at: new Date().toISOString() },
    { email: "luis@example.com", status: "active", created_at: new Date().toISOString() },
    { email: "maria@example.com", status: "canceled", created_at: new Date().toISOString() },
  ]);
}

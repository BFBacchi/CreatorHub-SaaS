export const welcomeEmail = (name?: string) => `
  <div style="font-family:Inter,Arial,sans-serif;padding:24px">
    <h1 style="margin:0 0 8px">Bienvenido${name ? `, ${name}` : ""} 👋</h1>
    <p style="margin:0 0 16px;color:#555">Gracias por unirte a CreatorHub. Tu suscripción está activa.</p>
  </div>
`;

export const paymentConfirmation = (amount: string) => `
  <div style="font-family:Inter,Arial,sans-serif;padding:24px">
    <h1 style="margin:0 0 8px">Pago confirmado</h1>
    <p style="margin:0 0 16px;color:#555">Hemos recibido ${amount}. ¡Gracias!</p>
  </div>
`;

export const renewalReminder = (date: string) => `
  <div style="font-family:Inter,Arial,sans-serif;padding:24px">
    <h1 style="margin:0 0 8px">Tu renovación se acerca</h1>
    <p style="margin:0 0 16px;color:#555">La próxima renovación será el ${date}.</p>
  </div>
`;

export const weeklySummary = (stats: { views: number; subscribers: number; revenue: string }) => `
  <div style="font-family:Inter,Arial,sans-serif;padding:24px">
    <h1 style="margin:0 0 8px">Resumen semanal</h1>
    <ul style="color:#555">
      <li>Vistas: ${stats.views}</li>
      <li>Suscriptores: ${stats.subscribers}</li>
      <li>Ingresos: ${stats.revenue}</li>
    </ul>
  </div>
`;

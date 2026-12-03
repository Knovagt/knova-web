// Datos públicos del proyecto de Supabase de KNOVA.
// La llave "publishable" está hecha para ir en el navegador: la seguridad la ponen las reglas (RLS) de la base.
export const SUPABASE_URL = 'https://xxmpccythrarqrnkizba.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_7wS8schGUDaSB5weTCYW4w_xXYJd4x5';
export const APP_URL = 'https://app.knovagt.com';

// Cobro manual mientras no hay cobro automático (Recurrente).
// Deja vacío lo que no uses y esa opción no aparece en la página.
export const PAGO = {
  whatsapp: '',        // número de KNOVA con código de país, ej. '50255555555'
  enlaceTarjeta: '',   // enlace fijo de VisaLink u otro, si tienes uno; si no, se pide por WhatsApp
  transferencia: {     // datos para depósito o transferencia
    banco: '',         // ej. 'Banco Industrial'
    cuenta: '',        // número de cuenta
    tipo: '',          // 'Monetaria' o 'Ahorro'
    nombre: ''         // a nombre de quién
  }
};

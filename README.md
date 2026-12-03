# KNOVA · web

Sitio público de KNOVA, servido en https://app.knovagt.com con GitHub Pages.

- `arma/` — "Arma tu app": el cliente escoge logo, colores, menú, efectos y módulos, entra con su correo y se crea su negocio en Supabase (`registrar_mi_negocio`).
- `js/config.js` — URL y llave pública de Supabase (es pública a propósito; la seguridad la dan las reglas RLS).
- `js/orbe.js` — motor de orbes de [thinking-orbs](https://github.com/Jakubantalik/thinking-orbs) de Jakub Antalik (MIT, ver `js/thinking-orbs-LICENSE.txt`), con tinte de color.

Sin compilación: HTML, CSS y JavaScript simples. El SQL vive en el repo privado `Knovagt/knova-app`.

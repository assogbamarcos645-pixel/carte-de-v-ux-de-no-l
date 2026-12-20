function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanParam(raw: string | string[] | undefined, maxLen: number): string {
  const str = Array.isArray(raw) ? raw[0] : raw;
  if (!str) return "";
  return str.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

interface VercelReq {
  query: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
  url?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
}

/**
 * Génère des balises Open Graph dynamiques pour WhatsApp, Facebook, iMessage, Telegram & X
 * afin que chaque lien partagé affiche un aperçu personnalisé avec miniature festive.
 */
export default function handler(req: VercelReq, res: VercelRes) {
  const from = cleanParam(req.query.from, 60);
  const to = cleanParam(req.query.to, 60);
  const msg = cleanParam(req.query.msg, 180);

  const protoHeader = req.headers["x-forwarded-proto"];
  const proto = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader || "https";
  const hostHeader = req.headers["x-forwarded-host"] || req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader || "";
  const origin = host ? `${proto}://${host}` : "";

  const title = from
    ? to
      ? `🎁 ${from} a envoyé un cadeau de Noël à ${to} !`
      : `🎁 ${from} t'a envoyé un cadeau de Noël !`
    : "🎄 Noël Magique — Crée ta carte de vœux surprise !";

  const description = msg
    ? `« ${msg} » — Ouvre vite ton cadeau avec musique et confettis ! 🎄✨`
    : from
    ? `Ouvre vite le cadeau surprise de ${from} avec musique de Noël et pluie de confettis ! 🎄🎶`
    : "Crée ta carte de vœux de Noël personnalisée avec musique, confettis et partage WhatsApp en 1 clic.";

  const imageUrl = `${origin}/og-christmas.jpg`;
  const pageUrl = `${origin}${req.url || "/"}`;

  const html = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="Noël Magique" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
  </head>
  <body>
    <p>${escapeHtml(title)}</p>
  </body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).send(html);
}

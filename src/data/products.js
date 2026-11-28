// ============================================
// FICHIER : src/data/products.js
// RÔLE : Génère des images SVG (silhouettes VERIA) pour les produits
//        qui n'ont pas encore de vraies photos.
// OÙ ÇA S'AFFICHE : sur le portant et dans la fiche produit.
// UTILISÉ PAR : src/components/GarmentCard.jsx, ProductView.jsx, AdminPanel.jsx
// ============================================

export const BRAND_NAME = 'VERIA'

// Génère une silhouette SVG colorée
export function makePlaceholderSvg(baseColor, accentColor, side = 'front') {
  const collar = side === 'front'
    ? `<path d="M170 70 Q200 110 230 70" fill="none" stroke="${accentColor}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M172 74 Q200 96 228 74" fill="none" stroke="${accentColor}" stroke-width="6" stroke-linecap="round"/>`
  const label = side === 'front' ? 'AVANT' : 'ARRIÈRE'

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" role="img" aria-label="Silhouette ${label}">
  <rect width="400" height="480" fill="#ffffff" />
  <path d="M120 80 Q120 60 150 60 L250 60 Q280 60 280 80 L305 200 L310 420 Q200 440 90 420 L95 200 Z" fill="${baseColor}" />
  <path d="M120 90 L70 300 L100 310 L150 140 Z" fill="${baseColor}" />
  <path d="M280 90 L330 300 L300 310 L250 140 Z" fill="${baseColor}" />
  <rect x="70" y="300" width="30" height="14" fill="${accentColor}" />
  <rect x="300" y="300" width="30" height="14" fill="${accentColor}" />
  ${collar}
  ${side === 'front' ? `<path d="M140 300 Q200 280 260 300 L255 380 Q200 400 145 380 Z" fill="${accentColor}" opacity="0.28"/>` : ''}
  <text x="200" y="250" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="22" letter-spacing="6" fill="${accentColor}">VERIA</text>
  <text x="200" y="470" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="10" letter-spacing="4" fill="#999">${label}</text>
</svg>`.trim()

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

// Génère les deux vues (avant/arrière) pour une couleur
export function makeImages(baseColor, accentColor) {
  return {
    front: makePlaceholderSvg(baseColor, accentColor, 'front'),
    back: makePlaceholderSvg(baseColor, accentColor, 'back'),
  }
}

// Récupère l'image d'un produit (venant de Supabase ou fallback SVG)
export function getProductImage(product, colorId, side = 'front') {
  if (!product || !product.colors?.length) {
    return makePlaceholderSvg('#cccccc', '#111111', side)
  }
  const color = product.colors.find((c) => c.id === colorId) || product.colors[0]
  // Si l'image existe dans Supabase (images.front), on l'utilise
  if (color.images && color.images[side]) return color.images[side]
  // Sinon, on génère un placeholder avec la couleur
  return makePlaceholderSvg(color.hex, '#111111', side)
}
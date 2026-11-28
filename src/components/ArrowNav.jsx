// ============================================
// FICHIER : src/components/ArrowNav.jsx
// RÔLE : Flèches précédent / suivant sur les côtés de la fiche
//        produit. Boucle sur le catalogue. La navigation clavier
//        (← →) est gérée dans App.jsx.
// OÙ ÇA S'AFFICHE : à gauche et à droite de l'écran en mode fiche.
// UTILISÉ PAR : src/components/ProductView.jsx
// ============================================

export default function ArrowNav({ onPrev, onNext }) {
  return (
    <>
      {/* ===== Flèche précédente (gauche) ===== */}
      <button
        type="button"
        className="arrow arrow--prev"
        aria-label="Produit précédent"
        onClick={onPrev}
      >
        ←
      </button>

      {/* ===== Flèche suivante (droite) ===== */}
      <button
        type="button"
        className="arrow arrow--next"
        aria-label="Produit suivant"
        onClick={onNext}
      >
        →
      </button>
    </>
  )
}
// ============================================
// FICHIER : src/components/ViewToggle.jsx
// RÔLE : Boutons AVANT / ARRIÈRE.
// OÙ ÇA S'AFFICHE : sous le prix dans la fiche produit.
// ============================================

export default function ViewToggle({ side, onChange }) {
  return (
    <div className="view-toggle" role="group" aria-label="Choix de la vue">
      <button
        type="button"
        className="view-toggle__btn"
        aria-pressed={side === 'front'}
        onClick={() => onChange('front')}
      >
        AVANT
      </button>
      <button
        type="button"
        className="view-toggle__btn"
        aria-pressed={side === 'back'}
        onClick={() => onChange('back')}
      >
        ARRIÈRE
      </button>
    </div>
  )
}
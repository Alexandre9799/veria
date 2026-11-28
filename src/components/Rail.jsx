// ============================================
// FICHIER : src/components/Rail.jsx
// RÔLE : Affiche la barre horizontale et la liste des vêtements.
// OÙ ÇA S'AFFICHE : au milieu de la page d'accueil.
// UTILISÉ PAR : src/App.jsx
// ============================================

import GarmentCard from './GarmentCard.jsx'

export default function Rail({
  products,
  isDimmed,
  activeId,
  onSelect,
  onBackdropClick,
}) {
  return (
    <div
      className="rail"
      data-dimmed={isDimmed ? 'true' : 'false'}
      onClick={(e) => {
        // Si on clique dans le vide (hors d'un vêtement) et que la fiche est ouverte, on ferme
        if (onBackdropClick && e.target === e.currentTarget) {
          onBackdropClick()
        }
      }}
    >
      {/* La barre horizontale noire */}
      <div className="rail__bar" aria-hidden="true" />

      {/* La zone qui contient les vêtements */}
      <div className="rail__items" role="list" aria-label="Collection VERIA">
        {products.map((product, index) => (
          <div key={product.id} role="listitem" style={{ display: 'contents' }}>
            <GarmentCard
              product={product}
              index={index}
              isActive={product.id === activeId}
              onSelect={onSelect}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
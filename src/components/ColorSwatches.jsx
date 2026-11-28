// ============================================
// FICHIER : src/components/ColorSwatches.jsx
// RÔLE : Affiche les pastilles suspendues pour choisir la couleur.
// ============================================

export default function ColorSwatches({ colors, activeId, onChange }) {
  if (!colors?.length) return null
  
  return (
    <div className="swatches" role="group" aria-label="Choix de la couleur">
      {colors.map((color) => (
        <button
          key={color.id}
          type="button"
          className={`swatch ${color.id === activeId ? 'active' : ''}`}
          style={{ backgroundColor: color.hex }}
          aria-pressed={color.id === activeId}
          aria-label={`Couleur ${color.label}`}
          title={color.label}
          onClick={() => onChange(color.id)}
        >
          {/* Le petit fil de suspension */}
          <span className="swatch__string" aria-hidden="true"></span>
          {/* Le petit trou de l'étiquette */}
          <span className="swatch__hole" aria-hidden="true"></span>
        </button>
      ))}
    </div>
  )
}
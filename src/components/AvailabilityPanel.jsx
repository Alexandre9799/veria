// ============================================
// FICHIER : src/components/AvailabilityPanel.jsx
// RÔLE : Petit panneau listant chaque taille (en stock / épuisé).
//        Se ferme par clic extérieur ou touche Échap.
// OÙ ÇA S'AFFICHE : par-dessus la fiche produit, centré, quand on
//   clique sur le lien SEE AVAILABILITY.
// UTILISÉ PAR : src/components/ProductView.jsx
// ============================================

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export default function AvailabilityPanel({ sizes, onClose }) {
  const panelRef = useRef(null)

  // ============================================
  // FERMETURE : clic extérieur + touche Échap
  // -> contrôle la disparition du panneau
  // ============================================
  useEffect(() => {
    function onPointer(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose()
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <motion.div
      ref={panelRef}
      className="availability-panel"
      role="dialog"
      aria-modal="true"
      aria-label="Disponibilité des tailles"
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <h3 className="availability-panel__title">Disponibilité</h3>
      {sizes.map((s) => (
        <div key={s.label} className="availability-panel__row">
          <span>{s.label}</span>
          <span style={{ color: s.inStock ? 'var(--ink)' : 'var(--ink-mute)' }}>
            {s.inStock ? 'En stock' : 'Épuisé'}
          </span>
        </div>
      ))}
    </motion.div>
  )
}
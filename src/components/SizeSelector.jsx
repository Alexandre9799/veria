// ============================================
// FICHIER : src/components/SizeSelector.jsx
// RÔLE : Boutons des tailles (S, M, L, XL).
// OÙ ÇA S'AFFICHE : sous les boutons AVANT/ARRIÈRE.
// ============================================

import { motion } from 'framer-motion'

export default function SizeSelector({ sizes, selected, onSelect, shake }) {
  return (
    <div className={`sizes${shake ? ' sizes--shake' : ''}`} role="group" aria-label="Choix de la taille">
      {sizes.map((s) => (
        <motion.button
          key={s.label}
          type="button"
          className="size"
          disabled={!s.inStock}
          aria-pressed={s.label === selected}
          aria-label={s.inStock ? `Taille ${s.label}` : `Taille ${s.label}, épuisée`}
          onClick={() => onSelect(s.label)}
          whileTap={s.inStock ? { scale: 0.96 } : undefined}
        >
          {s.label}
        </motion.button>
      ))}
    </div>
  )
}
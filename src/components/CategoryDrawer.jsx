// ============================================
// FICHIER : src/components/CategoryDrawer.jsx
// RÔLE : Tiroir latéral pour choisir une catégorie.
// ============================================

import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext.jsx'

export default function CategoryDrawer({ isOpen, onClose, selectedCategory, onSelectCategory }) {
  const { categories } = useApp()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Fond sombre */}
          <motion.div
            className="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Tiroir (réutilise le style du panier) */}
          <motion.div
            className="cart-drawer"
            initial={{ x: '-100%' }} // Il vient de la gauche
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="cart-header">
              <h2>☰ Catégories</h2>
              <button onClick={onClose} aria-label="Fermer">×</button>
            </div>

            <div className="cart-items">
              {/* Option "Tout voir" */}
              <button 
                className={`category-btn ${selectedCategory === null ? 'active' : ''}`}
                onClick={() => { onSelectCategory(null); onClose(); }}
              >
                Tout voir
              </button>

              {/* Liste des catégories */}
              {categories.map(c => (
                <button 
                  key={c.id}
                  className={`category-btn ${selectedCategory === c.id ? 'active' : ''}`}
                  onClick={() => { onSelectCategory(c.id); onClose(); }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
// ============================================
// FICHIER : src/components/CartDrawer.jsx
// RÔLE : Tiroir latéral affichant le panier et le total.
// OÙ ÇA S'AFFICHE : glisse depuis la droite de l'écran.
// UTILISÉ PAR : src/App.jsx
// ============================================

import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext.jsx'
import { getProductImage } from '../data/products.js'

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, getCartTotal } = useApp()

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Fond sombre qui ferme le panier au clic */}
          <motion.div
            className="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
          />
          
          {/* Le tiroir */}
          <motion.div
            className="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="cart-header">
              <h2>Votre Panier</h2>
              <button onClick={() => setIsCartOpen(false)} aria-label="Fermer le panier">×</button>
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <p className="cart-empty">Votre panier est vide.</p>
              ) : (
                cart.map((item, idx) => (
                  <div key={`${item.id}-${item.size}-${item.colorId}-${idx}`} className="cart-item">
                    <img src={getProductImage(item, item.colorId)} alt={item.name} />
                    <div className="cart-item__info">
                      <h3>{item.name}</h3>
                      <p>Taille : {item.size} | Quantité : {item.quantity}</p>
                      <p className="cart-item__price">{(item.price * item.quantity).toLocaleString('fr-FR')} FCFA</p>
                    </div>
                    <button className="cart-item__remove" onClick={() => removeFromCart(item.id, item.size, item.colorId)}>
                      Retirer
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-total">
                  <span>Total</span>
                  <span>{getCartTotal().toLocaleString('fr-FR')} FCFA</span>
                </div>
                {/* On connectera ce bouton à la finalisation de commande plus tard */}
                <button className="cta cta--active" onClick={() => alert('Votre commande est validée ! (Simulation)')}>
                  PASSER COMMANDE
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
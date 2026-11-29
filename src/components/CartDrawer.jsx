// ============================================
// FICHIER : src/components/CartDrawer.jsx
// RÔLE : Tiroir latéral affichant le panier et le total.
// OÙ ÇA S'AFFICHE : glisse depuis la droite de l'écran.
// UTILISÉ PAR : src/App.jsx
// ============================================

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext.jsx'
import { getProductImage, BRAND_NAME } from '../data/products.js'

// Numéro WhatsApp de l'administrateur, au format international sans "+" ni espaces.
// 229 = indicatif du Bénin, suivi du numéro 0146078042. Pour le changer, modifie seulement cette ligne.
const WHATSAPP_NUMBER = '2290146078042'

// Écrit un montant avec des espaces normaux (ex. 15 000), lisibles aussi dans WhatsApp
const formatMoney = (n) => n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, getCartTotal } = useApp()

  // Informations du client pour la commande
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const handleField = (field, value) => {
    setCustomer({ ...customer, [field]: value })
    // On efface l'erreur du champ dès que le client le corrige
    if (errors[field]) setErrors({ ...errors, [field]: false })
    setSent(false)
  }

  // Vérifie que les trois informations sont remplies
  const validate = () => {
    const newErrors = {}
    if (!customer.name.trim()) newErrors.name = true
    if (customer.phone.replace(/\D/g, '').length < 8) newErrors.phone = true
    if (!customer.address.trim()) newErrors.address = true
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Construit le message de commande envoyé à l'administrateur
  const buildMessage = () => {
    const lines = cart.map((item, i) => {
      const color = item.colors?.find((c) => c.id === item.colorId)
      const colorLabel = color ? color.label : item.colorId
      return [
        `${i + 1}. ${item.name}`,
        `   Couleur : ${colorLabel} | Taille : ${item.size}`,
        `   Quantité : ${item.quantity} x ${formatMoney(item.price)} FCFA = ${formatMoney(item.price * item.quantity)} FCFA`,
      ].join('\n')
    })

    return [
      `*Nouvelle commande ${BRAND_NAME}*`,
      '',
      '*Client*',
      `Nom : ${customer.name.trim()}`,
      `Téléphone : ${customer.phone.trim()}`,
      `Livraison : ${customer.address.trim()}`,
      '',
      '*Articles*',
      lines.join('\n\n'),
      '',
      `*TOTAL À PAYER : ${formatMoney(getCartTotal())} FCFA*`,
      '',
      'Merci de confirmer ma commande.',
    ].join('\n')
  }

  // Ouvre WhatsApp avec le message déjà rédigé (le client n'a plus qu'à appuyer sur Envoyer)
  const handleCheckout = (e) => {
    e.preventDefault()
    if (!validate()) return

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage())}`
    const win = window.open(url, '_blank')
    // Si le navigateur bloque la nouvelle fenêtre, on ouvre WhatsApp dans cet onglet
    if (!win) window.location.href = url
    setSent(true)
  }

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

                {/* Ce bouton ouvre WhatsApp avec la commande, après avoir demandé les informations du client */}
                <form className="checkout-form" onSubmit={handleCheckout} noValidate>
                  <label htmlFor="checkout-name">Votre nom</label>
                  <input
                    id="checkout-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Ex. : Awa Dossou"
                    value={customer.name}
                    aria-invalid={errors.name ? 'true' : 'false'}
                    onChange={(e) => handleField('name', e.target.value)}
                  />

                  <label htmlFor="checkout-phone">Votre téléphone</label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="Ex. : 01 97 00 00 00"
                    value={customer.phone}
                    aria-invalid={errors.phone ? 'true' : 'false'}
                    onChange={(e) => handleField('phone', e.target.value)}
                  />

                  <label htmlFor="checkout-address">Lieu de livraison</label>
                  <input
                    id="checkout-address"
                    type="text"
                    autoComplete="street-address"
                    placeholder="Ex. : Abomey-Calavi, quartier Godomey"
                    value={customer.address}
                    aria-invalid={errors.address ? 'true' : 'false'}
                    onChange={(e) => handleField('address', e.target.value)}
                  />

                  {Object.keys(errors).length > 0 && (
                    <span className="error-msg">Merci de renseigner votre nom, un téléphone valide et le lieu de livraison.</span>
                  )}

                  <button type="submit" className="cta cta--active">
                    PASSER COMMANDE
                  </button>

                  <p className="checkout-note">
                    {sent
                      ? "WhatsApp s'est ouvert avec votre commande : appuyez sur Envoyer pour la valider."
                      : "WhatsApp s'ouvrira avec votre commande déjà rédigée. Il vous restera à appuyer sur Envoyer."}
                  </p>
                </form>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
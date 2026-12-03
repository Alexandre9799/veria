import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getProductImage } from '../data/products.js'
import { useApp } from '../context/AppContext.jsx'

import ColorSwatches from './ColorSwatches.jsx'
import SizeSelector from './SizeSelector.jsx'

export default function ProductView({
  product, colorId, side, size,
  onColorChange, onSideChange, onSizeChange,
  onPrev, onNext, onClose,
}) {
  const { addToCart } = useApp()
  const [shake, setShake] = useState(false)
  // La quantité est gardée sous forme de texte : ainsi on peut effacer le "1" et taper un autre nombre
  const [quantity, setQuantity] = useState('1')

  // --- PRÉCHARGEMENT DES IMAGES ---
  // Dès l'ouverture de la fiche, on télécharge en arrière-plan toutes les vues
  // (face, arrière, porté) de toutes les couleurs. Ainsi, le premier clic sur une
  // couleur ou une vue est instantané : l'image est déjà dans le cache du navigateur.
  useEffect(() => {
    const colors = product.colors || []
    // La couleur affichée est préchargée en premier, puis les autres
    const ordered = [
      ...colors.filter((c) => c.id === colorId),
      ...colors.filter((c) => c.id !== colorId),
    ]
    ordered.forEach((color) => {
      ['front', 'back', 'wear'].forEach((view) => {
        const url = color.images?.[view]
        if (!url) return
        const img = new Image()
        img.src = url
        // decode() prépare l'image pour l'affichage (évite un saccade à la première rotation)
        if (img.decode) img.decode().catch(() => {})
      })
    })
  }, [product, colorId])

  const image = getProductImage(product, colorId, side)

  // Au tout premier affichage, colorId est vide puis remplacé par la première couleur.
  // On utilise donc la couleur réellement affichée pour la clé, afin d'éviter une double animation.
  const shownColorId = colorId ?? product.colors?.[0]?.id
  const imageKey = `${product.id}-${shownColorId}-${side}`

  function handleAdd() {
    if (!size) {
      setShake(true)
      setTimeout(() => setShake(false), 400)
      return
    }
    // Champ vide : on prend 1. Le zéro n'est jamais possible
    const finalQuantity = Math.max(1, parseInt(quantity, 10) || 1)
    setQuantity(String(finalQuantity))
    addToCart(product, size, colorId, finalQuantity)
  }

  // On accepte uniquement des chiffres (3 au maximum), et jamais 0 :
  // un "0" tapé seul est ignoré, et "05" devient "5". Le champ peut être vide pendant la saisie.
  const handleQuantityChange = (e) => {
    let val = e.target.value.replace(/\D/g, '').slice(0, 3)
    val = val.replace(/^0+/, '')
    setQuantity(val)
  }

  // Si le client quitte le champ vide, on remet 1
  const handleQuantityBlur = () => {
    if (!quantity) setQuantity('1')
  }

  return (
    <motion.div className="product-view" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <button type="button" className="product-view__close" onClick={onClose}>×</button>
      <button type="button" className="arrow arrow--prev" onClick={onPrev}>←</button>
      <button type="button" className="arrow arrow--next" onClick={onNext}>→</button>

      <div className="product-view__media">
        <div className="product-view__img-wrap">
          {/* On ajoute une perspective sur le conteneur pour l'effet 3D */}
          <motion.div 
            layoutId={`garment-image-${product.id}`} 
            className="product-view__img-frame"
            style={{ perspective: 1000 }} 
          >
            <AnimatePresence mode="sync" initial={false}>
              <motion.img
                key={imageKey}
                className="product-view__img"
                src={image}
                alt={`${product.name} - ${side}`}
                // --- ANIMATION DE ROTATION 3D ---
                initial={{ rotateY: 90, opacity: 0 }} 
                animate={{ rotateY: 0, opacity: 1 }} 
                exit={{ rotateY: -90, opacity: 0 }} 
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} // 450ms pour un effet doux
                style={{ 
                  position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'contain',
                  backfaceVisibility: 'hidden' // Évite de voir l'image en miroir
                }}
              />
            </AnimatePresence>
          </motion.div>
          <ColorSwatches colors={product.colors} activeId={colorId} onChange={onColorChange} />
        </div>
      </div>

      <div className="product-view__info">
        <h2 className="product-view__name">{product.name}</h2>
        <p className="product-view__price">{product.price.toLocaleString('fr-FR')} FCFA</p>

        <div className="view-toggle">
          <button type="button" className="view-toggle__btn" aria-pressed={side === 'front'} onClick={() => onSideChange('front')}>AVANT</button>
          <button type="button" className="view-toggle__btn" aria-pressed={side === 'back'} onClick={() => onSideChange('back')}>ARRIÈRE</button>
          <button type="button" className="view-toggle__btn" aria-pressed={side === 'wear'} onClick={() => onSideChange('wear')}>PORTÉ</button>
        </div>

        <SizeSelector sizes={product.sizes} selected={size} onSelect={onSizeChange} shake={shake} />

        <div className="quantity-selector">
          <label htmlFor="product-quantity">Quantité</label>
          <input 
            id="product-quantity"
            type="text" 
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={3}
            value={quantity} 
            onChange={handleQuantityChange} 
            onBlur={handleQuantityBlur}
            onFocus={(e) => e.target.select()}
          />
        </div>

        <button type="button" className={`cta ${size ? 'cta--active' : ''}`} onClick={handleAdd}>
          {size ? `AJOUTER AU PANIER – ${size}` : 'SÉLECTIONNER UNE TAILLE'}
        </button>

        <p className="product-view__desc">{product.description}</p>
      </div>
    </motion.div>
  )
}
import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { getProductImage } from '../data/products.js'

export default function GarmentCard({ product, index, isActive, onSelect }) {
  const [isHovered, setIsHovered] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const timeoutRef = useRef(null)

  // Détecte si on est sur mobile (pas de survol souris)
  useEffect(() => {
    setIsMobile(window.matchMedia('(hover: none)').matches)
  }, [])

  const mainColorId = product.colors?.[0]?.id
  const frontImg = getProductImage(product, mainColorId, 'front')
  const sideImg = getProductImage(product, mainColorId, 'side') || frontImg

  // --- GESTION DU CLIC ---
  const handleClick = (e) => {
    e.preventDefault()
    
    // Sur ordinateur : on ouvre la fiche produit
    if (!isMobile) {
      onSelect(product.id)
      return
    }

    // Sur mobile : on déplie le vêtement (comme un survol)
    if (!isHovered) {
      setIsHovered(true)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      // Le vêtement se replie après 1.5 secondes
      timeoutRef.current = setTimeout(() => {
        setIsHovered(false)
      }, 1500)
    } else {
      // Si on clique à nouveau alors qu'il est déplié, on ouvre la fiche
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      onSelect(product.id)
    }
  }

  // --- GESTION DU SURVOL (DESKTOP) ---
  const handleMouseEnter = () => {
    if (!isMobile) setIsHovered(true)
  }
  
  const handleMouseLeave = () => {
    if (!isMobile) setIsHovered(false)
  }

  return (
    <motion.button
      type="button"
      className="garment"
      data-active={isActive ? 'true' : 'false'}
      aria-label={`Voir ${product.name}, ${product.price} FCFA`}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* IMAGE DE CÔTÉ (Cachée au survol) */}
      <motion.img
        className="garment__img"
        src={sideImg}
        alt=""
        draggable="false"
        loading="lazy"
        animate={{ opacity: isHovered ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        style={{ position: 'absolute', top: '0', left: 0, right: 0, margin: '0 auto' }}
      />

      {/* IMAGE DE FACE (Visible au survol) */}
      <motion.img
        layoutId={`garment-image-${product.id}`}
        className="garment__img"
        src={frontImg}
        alt=""
        draggable="false"
        loading="lazy"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
      
      <span className="garment__name" aria-hidden="true">{product.name}</span>
    </motion.button>
  )
}
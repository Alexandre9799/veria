import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { getProductImage } from '../data/products.js'

// Délai avant de déplier au toucher (évite un clignotement lors d'un simple toucher rapide)
const TOUCH_UNFOLD_DELAY = 120
// Au-delà de cette durée d'appui (en ms), la robe est juste dépliée : on n'ouvre pas la fiche au relâchement
const LONG_PRESS = 350
// Les premières robes (celles visibles en arrivant) sont chargées tout de suite, les autres au fil du défilement
const EAGER_COUNT = 4

export default function GarmentCard({ product, index, isActive, onSelect }) {
  const [isHovered, setIsHovered] = useState(false)
  // Le bouton de la carte, pour savoir si le doigt est dessus
  const nodeRef = useRef(null)
  const timeoutRef = useRef(null)
  // Vrai si la robe est dépliée par le doigt (et non par la souris)
  const unfoldedByTouchRef = useRef(false)
  // Vrai si le prochain clic doit être ignoré (après un appui long)
  const suppressClickRef = useRef(false)
  // Heure du dernier contact tactile, pour bloquer le menu de l'appui long
  const lastTouchAtRef = useRef(0)

  const mainColorId = product.colors?.[0]?.id
  const frontImg = getProductImage(product, mainColorId, 'front')
  const sideImg = getProductImage(product, mainColorId, 'side') || frontImg
  const loadingMode = index < EAGER_COUNT ? 'eager' : 'lazy'

  // --- SUIVI DU DOIGT (MOBILE / TABLETTE) ---
  // On écoute tout l'écran : ces événements continuent d'arriver même quand le portant défile.
  // La robe se déplie tant que le doigt est dessus, et se replie dès qu'il la quitte ou se lève.
  useEffect(() => {
    const node = nodeRef.current
    if (!node) return undefined

    let touchStartAt = 0
    let suppressTimer = null

    // Le doigt est-il actuellement sur cette robe ?
    const isUnderFinger = (touch) => {
      const el = document.elementFromPoint(touch.clientX, touch.clientY)
      return !!el && node.contains(el)
    }

    // Déplie la robe (après un petit délai, ou tout de suite si delay = 0)
    const unfold = (delay) => {
      if (unfoldedByTouchRef.current || timeoutRef.current) return
      if (delay === 0) {
        unfoldedByTouchRef.current = true
        setIsHovered(true)
        return
      }
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null
        unfoldedByTouchRef.current = true
        setIsHovered(true)
      }, delay)
    }

    // Replie la robe immédiatement
    const fold = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      if (unfoldedByTouchRef.current) {
        unfoldedByTouchRef.current = false
        setIsHovered(false)
      }
    }

    const onTouchStart = (e) => {
      lastTouchAtRef.current = Date.now()
      touchStartAt = Date.now()
      suppressClickRef.current = false
      const touch = e.touches[0]
      // Doigt posé sur cette robe : elle va se déplier
      if (touch && isUnderFinger(touch)) unfold(TOUCH_UNFOLD_DELAY)
    }

    const onTouchMove = (e) => {
      lastTouchAtRef.current = Date.now()
      const touch = e.touches[0]
      if (!touch) return
      // Le doigt arrive sur la robe : elle se déplie. Il la quitte : elle se replie
      if (isUnderFinger(touch)) unfold(0)
      else fold()
    }

    const onTouchEnd = (e) => {
      lastTouchAtRef.current = Date.now()
      // Un autre doigt est encore posé : on attend
      if (e.touches.length > 0) return

      // Appui long : la robe était juste dépliée, on n'ouvre pas la fiche au relâchement
      const wasLongPress = unfoldedByTouchRef.current && Date.now() - touchStartAt >= LONG_PRESS
      if (wasLongPress) {
        suppressClickRef.current = true
        if (suppressTimer) clearTimeout(suppressTimer)
        suppressTimer = setTimeout(() => { suppressClickRef.current = false }, 400)
      }

      // Doigt levé : la robe se replie
      fold()
    }

    const onTouchCancel = () => {
      // Le système reprend la main : on replie
      fold()
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: true })
    document.addEventListener('touchend', onTouchEnd, { passive: true })
    document.addEventListener('touchcancel', onTouchCancel, { passive: true })

    return () => {
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('touchend', onTouchEnd)
      document.removeEventListener('touchcancel', onTouchCancel)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      if (suppressTimer) clearTimeout(suppressTimer)
    }
  }, [])

  // --- GESTION DU CLIC ---
  const handleClick = (e) => {
    e.preventDefault()

    // Après un appui long (robe juste dépliée), on n'ouvre pas la fiche
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }

    // Partout (ordinateur, tablette, mobile) : un clic ou un toucher rapide ouvre la fiche produit
    onSelect(product.id)
  }

  // --- GESTION DU SURVOL (SOURIS ET STYLET UNIQUEMENT) ---
  // Le doigt est géré plus haut, par les événements tactiles
  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch') return
    setIsHovered(true)
  }

  const handlePointerLeave = (e) => {
    if (e.pointerType === 'touch') return
    setIsHovered(false)
  }

  // Empêche le menu "enregistrer l'image" lors d'un appui long au doigt
  const handleContextMenu = (e) => {
    if (Date.now() - lastTouchAtRef.current < 1500) e.preventDefault()
  }

  return (
    <motion.button
      ref={nodeRef}
      type="button"
      className="garment"
      data-active={isActive ? 'true' : 'false'}
      data-open={isHovered ? 'true' : 'false'}
      aria-label={`Voir ${product.name}, ${product.price} FCFA`}
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onContextMenu={handleContextMenu}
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
        loading={loadingMode}
        decoding="async"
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
        loading={loadingMode}
        decoding="async"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
      
      <span className="garment__name" aria-hidden="true">{product.name}</span>
    </motion.button>
  )
}
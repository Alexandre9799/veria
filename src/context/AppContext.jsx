// ============================================
// FICHIER : src/context/AppContext.jsx
// RÔLE : Gère l'état global (Produits, Catégories, Panier) via Supabase.
// OÙ ÇA S'AFFICHE : partout, c'est le cerveau qui relie l'interface à la base.
// UTILISÉ PAR : src/App.jsx, Header.jsx, ProductView.jsx, pages/Admin.jsx
// ============================================

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'

const AppContext = createContext()

// --- CACHE LOCAL DES PRODUITS ---
// Les produits et catégories sont gardés sur l'appareil du visiteur.
// À la visite suivante, la boutique s'affiche tout de suite avec ces données,
// puis elles sont mises à jour en arrière-plan depuis Supabase.
const PRODUCTS_CACHE_KEY = 'veria_products_cache'
const CATEGORIES_CACHE_KEY = 'veria_categories_cache'

function readCache(key) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Stockage plein ou bloqué : ce n'est pas grave, la boutique fonctionne sans cache
  }
}

// --- ALLÈGEMENT DES PHOTOS ---
// Avant l'envoi vers Supabase, chaque photo est redimensionnée et compressée.
// Les photos de téléphone (3 à 8 Mo) deviennent des fichiers de quelques centaines de Ko :
// le site charge beaucoup plus vite, surtout avec les données mobiles.
const MAX_SIDE = 1400                    // taille maximale (en pixels) du plus grand côté
const MIN_SIZE_TO_COMPRESS = 300 * 1024  // en dessous de 300 Ko, la photo est gardée telle quelle
const QUALITY = 0.85                     // qualité de compression (0 à 1), invisible à l'œil à 0.85

// Lit l'image en tenant compte de l'orientation du téléphone (photos prises à la verticale)
function loadBitmap(file) {
  const viaImageTag = () =>
    new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
      img.onerror = (err) => { URL.revokeObjectURL(url); reject(err) }
      img.src = url
    })

  if (window.createImageBitmap) {
    return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(viaImageTag)
  }
  return viaImageTag()
}

// Renvoie la photo allégée, ou la photo d'origine si l'allègement n'est pas possible ou pas utile
async function compressImage(file) {
  try {
    // On ne touche pas aux fichiers qui ne sont pas des photos classiques
    if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file
    // Les petites photos sont déjà légères
    if (file.size < MIN_SIZE_TO_COMPRESS) return file

    const bitmap = await loadBitmap(file)
    const ratio = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * ratio)
    const height = Math.round(bitmap.height * ratio)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')

    // PNG (souvent à fond transparent) -> WebP, qui garde la transparence. Les autres -> JPEG
    const outType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg'
    if (outType === 'image/jpeg') {
      // Le JPEG n'a pas de transparence : on met un fond blanc
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
    }
    ctx.drawImage(bitmap, 0, 0, width, height)
    if (bitmap.close) bitmap.close()

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, outType, QUALITY))
    // Si le navigateur n'a pas pu compresser, ou si le résultat est plus lourd, on garde l'original
    if (!blob || blob.type !== outType || blob.size >= file.size) return file

    const baseName = file.name.replace(/\.[^/.]+$/, '')
    const ext = outType === 'image/webp' ? 'webp' : 'jpg'
    return new File([blob], `${baseName}.${ext}`, { type: outType })
  } catch (err) {
    // En cas de souci, on envoie la photo d'origine : l'ajout du produit ne doit jamais être bloqué
    console.warn('Allègement de la photo impossible, envoi de la photo d\'origine :', err)
    return file
  }
}

export function AppProvider({ children }) {
  // Les produits et catégories démarrent avec le cache de l'appareil (s'il existe)
  const [products, setProducts] = useState(() => readCache(PRODUCTS_CACHE_KEY))
  const [categories, setCategories] = useState(() => readCache(CATEGORIES_CACHE_KEY))
  // Pas d'écran de chargement si on a déjà des produits en cache
  const [loading, setLoading] = useState(() => readCache(PRODUCTS_CACHE_KEY).length === 0)
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('veria_cart')
    return saved ? JSON.parse(saved) : []
  })
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isAdminOpen, setIsAdminOpen] = useState(false) 

  // --- Chargement des données ---
  const fetchProducts = useCallback(async () => {
    const { data, error } = await supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false })
    if (error) { console.error('Erreur chargement produits:', error); return }
    setProducts(data || [])
    writeCache(PRODUCTS_CACHE_KEY, data || [])
  }, [])

  const fetchCategories = useCallback(async () => {
    const { data, error } = await supabase.from('categories').select('*').order('name')
    if (error) { console.error('Erreur chargement catégories:', error); return }
    setCategories(data || [])
    writeCache(CATEGORIES_CACHE_KEY, data || [])
  }, [])

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()]).finally(() => setLoading(false))
  }, [fetchProducts, fetchCategories])

  // --- Panier ---
  useEffect(() => {
    localStorage.setItem('veria_cart', JSON.stringify(cart))
  }, [cart])

  // Modification ici : la fonction prend maintenant 'quantity' en paramètre
  const addToCart = (product, size, colorId, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id && item.size === size && item.colorId === colorId)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.size === size && item.colorId === colorId
            ? { ...item, quantity: item.quantity + quantity } : item
        )
      }
      return [...prev, { ...product, size, colorId, quantity }]
    })
    setIsCartOpen(true)
  }

  const removeFromCart = (id, size, colorId) => {
    setCart((prev) => prev.filter((item) => !(item.id === id && item.size === size && item.colorId === colorId)))
  }

  // Vide le panier (utilisé juste après l'ouverture de WhatsApp avec la commande)
  const clearCart = () => setCart([])

  // Remet un panier précédent (utilisé si le client n'a finalement pas envoyé sa commande)
  const restoreCart = (items) => setCart(items)

  const getCartTotal = () => cart.reduce((total, item) => total + item.price * item.quantity, 0)

  // --- UPLOAD IMAGE ---
  const uploadImage = async (file) => {
    if (!file) return null
    try {
      // La photo est d'abord allégée (voir compressImage plus haut)
      const optimized = await compressImage(file)

      const fileExt = optimized.name.split('.').pop()
      const fileName = `${Date.now()}.${fileExt}`
      
      // cacheControl : 1 an. Chaque photo a un nom unique (date), donc elle ne change jamais :
      // le navigateur peut la garder en mémoire et ne la retélécharge pas aux visites suivantes.
      const { data, error } = await supabase.storage.from('products').upload(fileName, optimized, {
        cacheControl: '31536000',
        contentType: optimized.type || undefined,
        upsert: false,
      })
      if (error) { alert('Erreur Supabase Storage : ' + error.message); return null }

      const { data: publicUrlData } = supabase.storage.from('products').getPublicUrl(fileName)
      return publicUrlData.publicUrl
    } catch (err) {
      console.error("Erreur critique upload:", err)
      return null
    }
  }

  // --- ACTIONS ADMIN ---
  const addProduct = async (newProduct) => {
    const { error } = await supabase.from('products').insert(newProduct)
    if (error) { alert('Erreur ajout produit: ' + error.message); return }
    await fetchProducts()
  }

  const updateProduct = async (id, updates) => {
    const { error } = await supabase.from('products').update(updates).eq('id', id)
    if (error) { alert('Erreur modification produit: ' + error.message); return }
    await fetchProducts()
  }

  const deleteProduct = async (id) => {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) { alert('Erreur suppression produit: ' + error.message); return }
    await fetchProducts()
  }

  const addCategory = async (name) => {
    const { error } = await supabase.from('categories').insert({ name })
    if (error) { alert('Erreur ajout catégorie: ' + error.message); return }
    await fetchCategories()
  }

  const deleteCategory = async (id) => {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) { alert('Erreur suppression catégorie: ' + error.message); return }
    await fetchCategories()
  }

  return (
    <AppContext.Provider
      value={{
        products, categories, loading,
        addProduct, updateProduct, deleteProduct, addCategory, deleteCategory,
        cart, addToCart, removeFromCart, clearCart, restoreCart, getCartTotal,
        isCartOpen, setIsCartOpen,
        isAdminOpen, setIsAdminOpen,
        uploadImage,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
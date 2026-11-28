// ============================================
// FICHIER : src/context/AppContext.jsx
// RÔLE : Gère l'état global (Produits, Catégories, Panier) via Supabase.
// OÙ ÇA S'AFFICHE : partout, c'est le cerveau qui relie l'interface à la base.
// UTILISÉ PAR : src/App.jsx, Header.jsx, ProductView.jsx, pages/Admin.jsx
// ============================================

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'

const AppContext = createContext()

export function AppProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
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
  }, [])

  const fetchCategories = useCallback(async () => {
    const { data, error } = await supabase.from('categories').select('*').order('name')
    if (error) { console.error('Erreur chargement catégories:', error); return }
    setCategories(data || [])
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

  const getCartTotal = () => cart.reduce((total, item) => total + item.price * item.quantity, 0)

  // --- UPLOAD IMAGE ---
  const uploadImage = async (file) => {
    if (!file) return null
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}.${fileExt}`
      
      const { data, error } = await supabase.storage.from('products').upload(fileName, file, { cacheControl: '3600', upsert: false })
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
        cart, addToCart, removeFromCart, getCartTotal,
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
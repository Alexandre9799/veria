import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useApp } from './context/AppContext.jsx'

import Header from './components/Header.jsx'
import Rail from './components/Rail.jsx'
import ProductView from './components/ProductView.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import CategoryDrawer from './components/CategoryDrawer.jsx'

import Login from './pages/Login.jsx'
import Admin from './pages/Admin.jsx'

function Shop() {
  const { products, loading } = useApp()
  const [mode, setMode] = useState('collection')
  const [selectedId, setSelectedId] = useState(null)
  const [colorId, setColorId] = useState(null)
  const [side, setSide] = useState('front')
  const [size, setSize] = useState(null)

  // --- ÉTATS FILTRAGE ---
  const [isCategoryOpen, setIsCategoryOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)

  // Filtrer les produits selon la catégorie choisie
  const filteredProducts = selectedCategory 
    ? products.filter(p => p.category_id === selectedCategory) 
    : products

  const currentProduct = products.find((p) => p.id === selectedId) || null

  useEffect(() => {
    if (!currentProduct) {
      setColorId(null); setSide('front'); setSize(null);
      return
    }
    setColorId(currentProduct.colors?.[0]?.id ?? null)
    setSide('front'); setSize(null)
  }, [currentProduct])

  const closeProduct = () => {
    setMode('collection')
    setTimeout(() => setSelectedId(null), 700)
  }

  // Navigation
  const goToPrev = () => {
    if (!currentProduct) return
    const idx = filteredProducts.findIndex((p) => p.id === currentProduct.id)
    setSelectedId(filteredProducts[(idx - 1 + filteredProducts.length) % filteredProducts.length].id)
  }
  const goToNext = () => {
    if (!currentProduct) return
    const idx = filteredProducts.findIndex((p) => p.id === currentProduct.id)
    setSelectedId(filteredProducts[(idx + 1) % filteredProducts.length].id)
  }

  if (loading) return <div className="loading">Chargement de la collection...</div>

  return (
    <div className="app" data-mode={mode}>
      <Header onOpenCategories={() => setIsCategoryOpen(true)} />
      
      {/* On passe filteredProducts au portant */}
      <Rail
        products={filteredProducts}
        isDimmed={mode === 'product'}
        activeId={selectedId}
        onSelect={(id) => { setSelectedId(id); setMode('product') }}
        onBackdropClick={mode === 'product' ? closeProduct : undefined}
      />

      <AnimatePresence>
        {mode === 'product' && currentProduct && (
          <ProductView
            product={currentProduct}
            colorId={colorId}
            side={side}
            size={size}
            onColorChange={setColorId}
            onSideChange={setSide}
            onSizeChange={setSize}
            onClose={closeProduct}
            onPrev={goToPrev}
            onNext={goToNext}
          />
        )}
      </AnimatePresence>

      <CartDrawer />
      
      {/* Le tiroir des catégories */}
      <CategoryDrawer
        isOpen={isCategoryOpen}
        onClose={() => setIsCategoryOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/connexion" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}
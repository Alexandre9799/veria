import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

const COLOR_MAP = {
  rose: '#f4c2c2', rouge: '#e05252', blanc: '#ffffff', noir: '#111111',
  bleu: '#3d6fb4', vert: '#3f8f5f', jaune: '#f2c94c', marron: '#8B4513',
  gris: '#cccccc', violet: '#800080', orange: '#FFA500', or: '#D4AF37',
  diamant: '#E0F7FA', argent: '#C0C0C0', turquoise: '#40E0D0', bordeaux: '#800020',
  beige: '#F5F5DC', kaki: '#C3B091', 'bleu nuit': '#191970', 'vert sapin': '#095228',
  corail: '#FF7F50', lavande: '#E6E6FA', fuchsia: '#FF00FF', nude: '#E3BC9A',
  cuivre: '#B87333', bronze: '#CD7F32',
}

export default function Admin() {
  const navigate = useNavigate()
  const { addProduct, updateProduct, uploadImage, categories, addCategory, deleteCategory, products, deleteProduct } = useApp()

  useEffect(() => {
    const isAuth = localStorage.getItem('veria_admin_auth')
    if (isAuth !== 'true') navigate('/connexion')
  }, [navigate])

  const [activeTab, setActiveTab] = useState('manage')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({ name: '', category_id: '', description: '', price: '' })
  const [colors, setColors] = useState([])
  const [newColorName, setNewColorName] = useState('')
  const [newColorHex, setNewColorHex] = useState('#000000')
  const [sizes, setSizes] = useState(['S', 'M', 'L', 'XL'])
  const [showNewCat, setShowNewCat] = useState(false)
  const [newCatName, setNewCatName] = useState('')

  const handleColorNameChange = (e) => {
    const name = e.target.value.toLowerCase()
    setNewColorName(e.target.value)
    const foundColor = Object.keys(COLOR_MAP).find(key => name.includes(key))
    if (foundColor) setNewColorHex(COLOR_MAP[foundColor])
  }

  const addColor = () => {
    if (!newColorName.trim()) return alert("Veuillez donner un nom à la couleur.")
    setColors([...colors, { 
      id: newColorName.toLowerCase().replace(/\s/g, '-'), 
      label: newColorName, 
      hex: newColorHex, 
      files: { front: null, back: null, side: null, wear: null },
      existingImages: null
    }])
    setNewColorName('')
    setNewColorHex('#000000')
  }

  const removeColor = (id) => setColors(colors.filter(c => c.id !== id))

  const handleColorFileChange = (colorId, type, file) => {
    setColors(colors.map(c => c.id === colorId ? { ...c, files: { ...c.files, [type]: file } } : c))
  }

  const toggleSize = (size) => setSizes(sizes.includes(size) ? sizes.filter(s => s !== size) : [...sizes, size])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price) return alert('Le nom et le prix sont obligatoires.')
    if (!form.category_id) return alert('Veuillez choisir une catégorie.')
    if (colors.length === 0) return alert('Veuillez ajouter au moins une couleur.')
    
    setIsSubmitting(true)
    try {
      const processedColors = []
      for (const color of colors) {
        let frontUrl = color.existingImages?.front || null
        let backUrl = color.existingImages?.back || null
        let sideUrl = color.existingImages?.side || null
        let wearUrl = color.existingImages?.wear || null

        if (color.files.front) frontUrl = await uploadImage(color.files.front)
        if (color.files.back) backUrl = await uploadImage(color.files.back)
        if (color.files.side) sideUrl = await uploadImage(color.files.side)
        if (color.files.wear) wearUrl = await uploadImage(color.files.wear)

        processedColors.push({
          id: color.id, label: color.label, hex: color.hex,
          images: { front: frontUrl, back: backUrl, side: sideUrl, wear: wearUrl }
        })
      }

      const productData = {
        name: form.name.toUpperCase(), price: parseInt(form.price), currency: 'FCFA',
        category_id: form.category_id, description: form.description,
        colors: processedColors, sizes: sizes.map(s => ({ label: s, inStock: true })),
      }

      if (editingId) { await updateProduct(editingId, productData); alert('Article modifié !') }
      else { await addProduct(productData); alert('Article ajouté !') }
      
      resetForm()
      setActiveTab('manage')
    } catch (err) {
      alert("Erreur lors de l'enregistrement.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setForm({ name: '', category_id: '', description: '', price: '' })
    setColors([]); setSizes(['S', 'M', 'L', 'XL']); setEditingId(null)
  }

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer cet article ?")) await deleteProduct(id)
  }
  const handleDeleteCategory = async (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer cette catégorie ?")) await deleteCategory(id)
  }

  const handleEdit = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name, category_id: product.category_id,
      description: product.description || '', price: product.price,
    })
    setColors(product.colors.map(c => ({
      id: c.id, label: c.label, hex: c.hex,
      files: { front: null, back: null, side: null, wear: null },
      existingImages: c.images || { front: null, back: null, side: null, wear: null }
    })))
    setSizes(product.sizes.map(s => s.label))
    setActiveTab('add')
    window.scrollTo(0, 0)
  }

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return
    await addCategory(newCatName)
    setNewCatName(''); setShowNewCat(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('veria_admin_auth')
    navigate('/')
  }

  return (
    <div className="admin-page">
      {/* En-tête de l'admin */}
      <div className="admin-header-top">
        <h1>Administration</h1>
        <div className="admin-header-actions">
          <button onClick={() => navigate('/')} className="btn-secondary">Voir le site</button>
          <button onClick={handleLogout} className="btn-danger">Déconnexion</button>
        </div>
      </div>

      {/* Onglets */}
      <div className="admin-tabs">
        <button className={activeTab === 'add' ? 'active' : ''} onClick={() => { resetForm(); setActiveTab('add') }}>
          {editingId ? 'Modifier un article' : 'Ajouter un article'}
        </button>
        <button className={activeTab === 'manage' ? 'active' : ''} onClick={() => setActiveTab('manage')}>
          Gérer le catalogue ({products.length})
        </button>
      </div>

      {/* Formulaire d'ajout / modification */}
      {activeTab === 'add' && (
        <form onSubmit={handleSubmit} className="admin-form-card">
          <section className="form-section">
            <h2>A. Informations générales</h2>
            <div className="input-group">
              <label>Nom du produit</label>
              <input type="text" placeholder="Ex. : Robe polo rose" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>

            <div className="input-group">
              <label>Catégorie</label>
              <div className="category-tags">
                {categories.map(c => (
                  <span key={c.id} className="category-tag">
                    {c.name}
                    <button type="button" onClick={() => handleDeleteCategory(c.id)}>×</button>
                  </span>
                ))}
              </div>
              <div className="category-select-row">
                <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                  <option value="">-- Choisir une catégorie --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button type="button" onClick={() => setShowNewCat(!showNewCat)} className="btn-secondary">+ Nouvelle</button>
              </div>
              {showNewCat && (
                <div className="new-category-row">
                  <input type="text" placeholder="Nom de la catégorie" value={newCatName} onChange={e => setNewCatName(e.target.value)} />
                  <button type="button" onClick={handleCreateCategory} className="btn-primary">Créer</button>
                </div>
              )}
            </div>

            <div className="input-group">
              <label>Description du produit</label>
              <textarea placeholder="Décrivez votre produit..." rows="4" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
          </section>

          <section className="form-section">
            <h2>B. Prix</h2>
            <div className="input-group">
              <label>Prix de vente (FCFA)</label>
              <input type="number" placeholder="15000" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
            </div>
          </section>

          <section className="form-section">
            <h2>D. Variantes du produit</h2>
            {colors.length === 0 && <p className="empty-message">Commencez par ajouter une couleur ci-dessous.</p>}

            {colors.map(color => (
              <div key={color.id} className="color-block">
                <div className="color-block-header">
                  <h3><span style={{ backgroundColor: color.hex }}></span> {color.label}</h3>
                  <button type="button" onClick={() => removeColor(color.id)} className="btn-text-danger">Supprimer</button>
                </div>
                <div className="upload-grid">
                  <div className="upload-box"><input type="file" id={`front-${color.id}`} onChange={(e) => handleColorFileChange(color.id, 'front', e.target.files[0])} /><label htmlFor={`front-${color.id}`}><span>＋</span>{color.files.front ? color.files.front.name : 'Face'}</label></div>
                  <div className="upload-box"><input type="file" id={`back-${color.id}`} onChange={(e) => handleColorFileChange(color.id, 'back', e.target.files[0])} /><label htmlFor={`back-${color.id}`}><span>＋</span>{color.files.back ? color.files.back.name : 'Arrière'}</label></div>
                  <div className="upload-box"><input type="file" id={`side-${color.id}`} onChange={(e) => handleColorFileChange(color.id, 'side', e.target.files[0])} /><label htmlFor={`side-${color.id}`}><span>＋</span>{color.files.side ? color.files.side.name : 'Côté'}</label></div>
                  <div className="upload-box"><input type="file" id={`wear-${color.id}`} onChange={(e) => handleColorFileChange(color.id, 'wear', e.target.files[0])} /><label htmlFor={`wear-${color.id}`}><span>＋</span>{color.files.wear ? color.files.wear.name : 'Porté'}</label></div>
                </div>
              </div>
            ))}

            <div className="add-color-row">
              <div className="input-group">
                <label>Nom de la couleur</label>
                <input type="text" placeholder="Ex: Jaune, Or..." value={newColorName} onChange={handleColorNameChange} />
              </div>
              <div className="color-picker-group">
                <label>Code</label>
                <input type="color" value={newColorHex} onChange={e => setNewColorHex(e.target.value)} />
              </div>
              <button type="button" onClick={addColor} className="btn-secondary">+ Ajouter</button>
            </div>

            <div className="variants-group">
              <label>Tailles disponibles</label>
              <div className="pills-container">
                {['S', 'M', 'L', 'XL', 'XXL'].map(s => (
                  <button type="button" key={s} className={`pill size-pill ${sizes.includes(s) ? 'active' : ''}`} onClick={() => toggleSize(s)}>{s}</button>
                ))}
              </div>
            </div>
          </section>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Enregistrement...' : (editingId ? 'Enregistrer les modifications' : 'Ajouter au catalogue')}
          </button>
        </form>
      )}

      {/* Gestion du catalogue */}
      {activeTab === 'manage' && (
        <div className="admin-manage">
          <h2>Vos Articles</h2>
          {products.length === 0 ? <p className="empty-message">Aucun article.</p> : (
            <div className="admin-products-list">
              {products.map(p => (
                <div key={p.id} className="admin-product-card">
                  <div className="admin-product-info">
                    <h3>{p.name}</h3>
                    <p>{p.price.toLocaleString('fr-FR')} FCFA</p>
                  </div>
                  <div className="admin-product-actions">
                    <button onClick={() => handleEdit(p)} className="btn-secondary">Modifier</button>
                    <button onClick={() => handleDeleteProduct(p.id)} className="btn-danger">Supprimer</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h2>Vos Catégories</h2>
          <div className="admin-categories-list">
            {categories.map(c => (
              <div key={c.id} className="admin-category-item">
                <span>{c.name}</span>
                <button onClick={() => handleDeleteCategory(c.id)} className="btn-text-danger">Supprimer</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
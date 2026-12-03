import { BRAND_NAME } from '../data/products.js'
import { useApp } from '../context/AppContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function Header({ onOpenCategories }) {
  const { cart, setIsCartOpen } = useApp()
  const navigate = useNavigate()
  
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <header className="header">
      <div className="header__top">
        <button onClick={onOpenCategories} className="header__nav-btn">
          <span className="header__nav-icon">☰</span> Catégories
        </button>

        <div 
          className="header__logo" 
          onClick={() => navigate('/')} 
          role="button" 
          tabIndex={0}
          aria-label="Retour à l'accueil"
        >
          <img src="/ve.jpeg" alt={BRAND_NAME} width="1054" height="372" />
        </div>
        
        <div className="header__actions">
          <button 
            onClick={() => setIsCartOpen(true)} 
            className="cart-btn"
            aria-label={`Ouvrir le panier, ${cartCount} articles`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {cartCount > 0 && <span className="cart-btn__badge">{cartCount}</span>}
          </button>
        </div>
      </div>
      <p className="header__tagline">Le code du luxe adapté au budget du quotidien.</p>
    </header>
  )
}
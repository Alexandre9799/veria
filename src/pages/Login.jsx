// ============================================
// FICHIER : src/pages/Login.jsx
// RÔLE : Page de connexion sécurisée pour l'admin.
// OÙ ÇA S'AFFICHE : sur http://localhost:5173/connexion
// ============================================

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = (e) => {
    e.preventDefault()
    // Mot de passe secret (tu peux le changer ici)
    if (password === 'veria2024') {
      localStorage.setItem('veria_admin_auth', 'true')
      navigate('/admin')
    } else {
      setError('Mot de passe incorrect.')
    }
  }

  return (
    <div className="login-page">
      <form onSubmit={handleLogin} className="login-form">
        <h1>Accès Restreint</h1>
        <p>Espace réservé à l'administration de VERIA.</p>
        
        <input 
          type="password" 
          placeholder="Mot de passe" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          autoFocus
        />
        
        {error && <span className="error-msg">{error}</span>}
        
        <button type="submit" className="cta cta--active">Se connecter</button>
      </form>
    </div>
  )
}
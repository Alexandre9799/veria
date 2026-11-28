// ============================================
// FICHIER : src/lib/supabase.js
// RÔLE : Initialise le client Supabase pour toute l'app.
// OÙ ÇA S'AFFICHE : nulle part, c'est la connexion à la base.
// UTILISÉ PAR : src/context/AppContext.jsx
// ============================================

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
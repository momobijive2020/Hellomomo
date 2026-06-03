import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root');
if (!root) {
  throw new Error(
    'Élément #root introuvable. Vérifiez que index.html contient <div id="root"></div>.'
  );
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

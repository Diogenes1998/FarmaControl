import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ProveedorNavegacion from './context/ProveedorNavegacion.jsx'
import ProveedorChat from './context/ProveedorChat.jsx'

// Los proveedores envuelven la app: cualquier componente puede leer la
// navegación y el chat con useContext (hooks useNavegacion y useChat)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProveedorNavegacion>
      <ProveedorChat>
        <App />
      </ProveedorChat>
    </ProveedorNavegacion>
  </StrictMode>,
)

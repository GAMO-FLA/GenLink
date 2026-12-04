import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { readStoredTheme, resolveTheme } from './contexts/ThemeContext'
import './index.css'

// Import Geist fonts
import '@fontsource/geist-sans'
import '@fontsource/geist-mono'

// Apply the starting theme before rendering, so the page never flashes the wrong one (light unless chosen).
document.documentElement.classList.add(resolveTheme(readStoredTheme()));

createRoot(document.getElementById("root")!).render(<App />);

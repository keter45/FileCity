import { createRoot } from 'react-dom/client'
import '@fontsource/jersey-15/latin-400.css'
import '@fontsource-variable/atkinson-hyperlegible-next'
import './styles.css'
import './moves.css'
import './evolution.css'
import { App } from './App.tsx'

createRoot(document.getElementById('root')!).render(<App />)

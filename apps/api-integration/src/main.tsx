import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AppLayout } from './layouts/AppLayout'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <AppLayout>
            <App />
        </AppLayout>
    </StrictMode>,
)

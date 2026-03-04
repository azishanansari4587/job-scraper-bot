import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/clerk-react'
import App from './App.jsx'
import './index.css'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
    console.error("Missing Clerk Publishable Key: Please set VITE_CLERK_PUBLISHABLE_KEY in your .env file.")
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        {PUBLISHABLE_KEY ? (
            <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
                <BrowserRouter>
                    <App />
                </BrowserRouter>
            </ClerkProvider>
        ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#050505', color: '#fff', fontFamily: 'sans-serif' }}>
                <h1 style={{ color: '#f87171', marginBottom: '1rem' }}>Missing Clerk Publishable Key ⚠️</h1>
                <p>You need to connect to Clerk Authentication.</p>
                <div style={{ backgroundColor: '#111', padding: '20px', borderRadius: '8px', marginTop: '20px', border: '1px solid #333' }}>
                    <p>1. Create a file named <code>.env</code> in the <code>dashboard</code> folder.</p>
                    <p>2. Add your key like this:</p>
                    <pre style={{ color: '#60a5fa', marginTop: '10px' }}>VITE_CLERK_PUBLISHABLE_KEY=pk_test_...</pre>
                </div>
            </div>
        )}
    </React.StrictMode>,
)

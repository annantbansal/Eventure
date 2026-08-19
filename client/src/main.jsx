import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {BrowserRouter} from 'react-router-dom'
import {ToastContainer} from 'react-toastify'
import AuthProvider from './context/AuthContext.jsx'
import UserProvider from './context/UserContext.jsx'
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key')
}
createRoot(document.getElementById('root')).render(
    <BrowserRouter>
    <AuthProvider><UserProvider><ToastContainer position='top-right' autoClose={3000}></ToastContainer><App /></UserProvider></AuthProvider>
  </BrowserRouter>
)

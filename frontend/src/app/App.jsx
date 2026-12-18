import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import authRoutes from '../auth/routes.jsx'
import catalogRoutes from '../catalog/routes.jsx'
import shoppingRoutes from '../shopping/routes.jsx'
import adminRoutes from '../admin/routes.jsx'
import { Cursor } from '../shared/fx/Cursor'
import { FlyToCart } from '../shared/fx/FlyToCart'
import { Grain } from '../shared/fx/Grain'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { Preloader } from './Preloader'
import { PageTransition } from './PageTransition'
import { ScrollProgress } from './ScrollProgress'
import { Home } from './Home'
import { StyleGuide } from './StyleGuide'
import { NotFound } from './NotFound'
import './App.css'

const MODULE_ROUTES = [
  ...authRoutes,
  ...catalogRoutes,
  ...shoppingRoutes,
  ...adminRoutes,
]

export default function App() {
  const [cartCount, setCartCount] = useState(0)

  const addToCart = (qty = 1) => {
    setCartCount((c) => c + qty)
  }

  return (
    <div className="ink-shell">
      <Grain />
      <Cursor />
      <FlyToCart />
      <Preloader />
      <ScrollProgress />
      <Navbar cartCount={cartCount} />
      <PageTransition>
        <Routes>
          <Route path="/" element={<Home onAddToCart={addToCart} />} />
          <Route path="/design" element={<StyleGuide onAddToCart={addToCart} />} />
          {MODULE_ROUTES.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageTransition>
      <Footer />
    </div>
  )
}

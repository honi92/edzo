import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'motion/react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollProgress from './components/ScrollProgress'
import CursorGlow from './components/CursorGlow'
import Seo from './components/Seo'
import FloatingActions from './components/FloatingActions'
import CookieBanner from './components/CookieBanner'
import Home from './pages/Home'
import Services from './pages/Services'
import ServiceDetail from './pages/ServiceDetail'
import Companies from './pages/Companies'
import About from './pages/About'
import Contact from './pages/Contact'
import Prices from './pages/Prices'
import GiftVoucher from './pages/GiftVoucher'
import Downloads from './pages/Downloads'
import Impresszum from './pages/Impresszum'
import Privacy from './pages/Privacy'
import Cookies from './pages/Cookies'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'

// A foglalás és az admin a Firebase-t használja – külön töltődnek be, hogy a többi oldal könnyű maradjon.
const Booking = lazy(() => import('./pages/Booking'))
const Admin = lazy(() => import('./pages/Admin'))

export default function App() {
  const location = useLocation()

  // Egységes, perjel nélküli címek (pl. /arak/ -> /arak).
  if (location.pathname.length > 1 && location.pathname.endsWith('/')) {
    return <Navigate to={{ ...location, pathname: location.pathname.replace(/\/+$/, '') }} replace />
  }

  return (
    <MotionConfig reducedMotion="user">
      <Seo />
      <ScrollProgress />
      <CursorGlow />
      <Navbar />
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/foglalas" element={<Suspense fallback={<div className="route-loading" />}><Booking /></Suspense>} />
          <Route path="/admin" element={<Suspense fallback={<div className="route-loading" />}><Admin /></Suspense>} />
          <Route path="/szolgaltatasok" element={<Services />} />
          <Route path="/szolgaltatasok/:slug" element={<ServiceDetail />} />
          <Route path="/cegeknek" element={<Companies />} />
          <Route path="/rolam" element={<About />} />
          <Route path="/kapcsolat" element={<Contact />} />
          <Route path="/arak" element={<Prices />} />
          <Route path="/ajandekutalvany" element={<GiftVoucher />} />
          <Route path="/ingyenes-anyagok" element={<Downloads />} />
          <Route path="/impresszum" element={<Impresszum />} />
          <Route path="/adatkezeles" element={<Privacy />} />
          <Route path="/sutik" element={<Cookies />} />
          <Route path="/aszf" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
      <Footer />
      <FloatingActions />
      <CookieBanner />
    </MotionConfig>
  )
}

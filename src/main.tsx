import { lazy, StrictMode, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import './index.css'
import { StoreProvider } from './lib/store'
import { Shell } from './components/shell'
import { PageSkeleton } from './components/ui'
import Catch, { healStalePages } from './components/guard'
import Home from './pages/Home'

const Explore = lazy(() => import('./pages/Explore'))
const Restaurants = lazy(() => import('./pages/Restaurants'))
const Dhaka = lazy(() => import('./pages/Dhaka'))
const Restaurant = lazy(() => import('./pages/Restaurant'))
const Food = lazy(() => import('./pages/Food'))
const Offers = lazy(() => import('./pages/Offers'))
const About = lazy(() => import('./pages/About'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Auth = lazy(() => import('./pages/Auth'))
const Profile = lazy(() => import('./pages/Profile'))
const Track = lazy(() => import('./pages/Track'))
const NotFound = lazy(() => import('./pages/NotFound'))

healStalePages()
const Safe = ({ children }: { children: ReactNode }) => <Catch at={useLocation().pathname}>{children}</Catch>

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <BrowserRouter>
          <Safe><Suspense fallback={<PageSkeleton />}><Routes>
            <Route path="/login" element={<Auth key="login" mode="login" />} />
            <Route path="/signup" element={<Auth key="signup" mode="signup" />} />
            <Route path="/forgot" element={<Auth key="forgot" mode="forgot" />} />
            <Route element={<Shell />}>
              <Route index element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/restaurants" element={<Restaurants />} />
              <Route path="/restaurants/:id" element={<Restaurant />} />
              <Route path="/dhaka" element={<Dhaka />} />
              <Route path="/food/:id" element={<Food />} />
              <Route path="/offers" element={<Offers />} />
              <Route path="/about" element={<About />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/track" element={<Track />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes></Suspense></Safe>
        </BrowserRouter>
      </StoreProvider>
    </MotionConfig>
  </StrictMode>,
)

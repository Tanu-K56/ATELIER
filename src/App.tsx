import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AtelierProvider } from './context/AtelierContext';
import {
  AboutPage,
  ContactPage,
  LoginPage,
  OrdersPage,
  ProfilePage,
  RegisterPage,
} from './pages/AccountAndInfoPages';
import { AdminPage } from './pages/AdminPage';
import { CartPage, CheckoutPage, SizeGuidePage, WishlistPage } from './pages/CommercePages';
import { HomePage } from './pages/HomePage';
import { CollectionsPage, ProductDetailPage, ShopPage } from './pages/ShopPages';
import { AIStudioPage, CustomizePage, Preview3DPage } from './pages/StudioPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ProductDetailRoute() {
  const { id } = useParams<{ id: string }>();
  return <ProductDetailPage productId={id || ''} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AtelierProvider>
          <ScrollToTop />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:id" element={<ProductDetailRoute />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/studio" element={<AIStudioPage />} />
              <Route path="/customize" element={<CustomizePage />} />
              <Route path="/preview-3d" element={<Preview3DPage />} />
              <Route path="/size-guide" element={<SizeGuidePage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </AtelierProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

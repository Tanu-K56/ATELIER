import React, { useState } from 'react';
import {
  Check,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAtelier } from '../context/AtelierContext';
import { FABRICS, formatINR, GARMENT_MODEL_IMAGES } from '../data/atelierData';
import { SafeImage } from './GarmentVisual';

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    wishlist,
    user,
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
    toastMessage,
  } = useAtelier();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [qvSize, setQvSize] = useState<'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'>('M');
  const [qvColorIdx, setQvColorIdx] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/shop', label: 'Shop' },
    { to: '/collections', label: 'Collections' },
    { to: '/studio', label: 'AI Studio' },
    { to: '/preview-3d', label: '3D Preview' },
    { to: '/about', label: 'About' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#2A2220]">
      {/* Slim Prototype Transparency Strip (<= 36px) */}
      <div className="bg-[#2A2220] text-[#FAF7F2] text-xs px-4 py-1.5 text-center flex items-center justify-center gap-3">
        <span>Interactive Frontend Prototype · Sample catalog & local browser persistence</span>
        <span aria-hidden="true" className="hidden sm:inline text-[#B68D40]">·</span>
        <Link to="/admin" className="hidden sm:inline underline underline-offset-2 hover:text-[#E5C98B] whitespace-nowrap">
          Admin Console
        </Link>
      </div>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 border-b border-[#E6DDD1]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 text-[#2A2220] hover:text-[#752230]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[0.14em] text-[#2A2220] whitespace-nowrap shrink-0"
            >
              ATELIER
            </Link>
          </div>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E625B]" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                    active
                      ? 'text-[#752230] border-[#752230]'
                      : 'border-transparent hover:text-[#2A2220] hover:border-[#2A2220]/30'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action cluster */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((s) => !s)}
              aria-label="Search catalog"
              className="p-2 text-[#2A2220] hover:text-[#752230] transition-colors"
            >
              <Search className="w-4 h-4" strokeWidth={1.7} />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="hidden sm:flex items-center gap-1 p-2 text-[#2A2220] hover:text-[#752230] transition-colors text-xs tabular-nums"
            >
              <Heart className="w-4 h-4" strokeWidth={1.7} />
              <span>{wishlist.length}</span>
            </Link>

            <Link
              to={user ? '/profile' : '/login'}
              aria-label={user ? 'Customer Profile' : 'Sign In'}
              className="hidden sm:flex items-center gap-1.5 p-2 text-[#2A2220] hover:text-[#752230] transition-colors text-xs whitespace-nowrap"
            >
              <User className="w-4 h-4" strokeWidth={1.7} />
              <span className="max-w-[90px] truncate">{user ? user.name.split(' ')[0] : 'Account'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 bg-[#752230] text-[#FAF7F2] text-xs font-medium flex items-center gap-2 hover:bg-[#5B1925] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Inline Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E6DDD1] bg-[#FDFBF8] px-4 sm:px-8 py-3">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-3">
              <Search className="w-4 h-4 text-[#6E625B] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search silk anarkali, charmeuse gown, velvet, linen..."
                className="flex-1 bg-transparent text-sm text-[#2A2220] placeholder:text-[#6E625B] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium whitespace-nowrap"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-[#6E625B] hover:text-[#2A2220]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E6DDD1] bg-[#F2ECE3] text-[#2A2220]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="font-editorial text-3xl font-semibold tracking-[0.14em]">
              ATELIER
            </Link>
            <p className="mt-3 text-sm text-[#6E625B] leading-relaxed max-w-xs">
              Your imagination. Your design. Your ATELIER. Bridging artisanal dressmaking with AI-assisted visualization.
            </p>
            <p className="mt-4 text-xs text-[#6E625B]">
              Stage 1 Interactive Prototype · Sample catalog & simulated studio
            </p>
          </div>

          <div>
            <h3 className="font-editorial text-lg font-semibold mb-3">Couture & Shopping</h3>
            <ul className="space-y-2 text-sm text-[#6E625B]">
              <li><Link to="/shop" className="hover:text-[#752230]">Shop All Garments</Link></li>
              <li><Link to="/collections" className="hover:text-[#752230]">Collections & Categories</Link></li>
              <li><Link to="/size-guide" className="hover:text-[#752230]">Size & Measurement Guide</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#752230]">Saved Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-[#752230]">Shopping Bag</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-editorial text-lg font-semibold mb-3">Design Studio</h3>
            <ul className="space-y-2 text-sm text-[#6E625B]">
              <li><Link to="/studio" className="hover:text-[#752230]">AI Fashion Design Studio</Link></li>
              <li><Link to="/customize" className="hover:text-[#752230]">Dress Customization Workbench</Link></li>
              <li><Link to="/preview-3d" className="hover:text-[#752230]">Interactive 3D Garment Preview</Link></li>
              <li><Link to="/about" className="hover:text-[#752230]">About ATELIER Craft</Link></li>
              <li><Link to="/contact" className="hover:text-[#752230]">Contact & Virtual Fitting</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-editorial text-lg font-semibold mb-3">Client Services</h3>
            <ul className="space-y-2 text-sm text-[#6E625B]">
              <li><Link to="/profile" className="hover:text-[#752230]">Client Profile & Measurements</Link></li>
              <li><Link to="/orders" className="hover:text-[#752230]">Order History & Tracking</Link></li>
              <li><Link to="/login" className="hover:text-[#752230]">Sign In / Register</Link></li>
              <li><Link to="/admin" className="hover:text-[#752230]">Maison Admin Console</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E6DDD1] px-6 sm:px-10 py-5 max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E625B]">
          <span>© 2026 ATELIER Maison. All rights reserved.</span>
          <span>Made-to-order tailoring · Prototype environment</span>
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-[#FAF7F2] h-full p-6 flex flex-col justify-between overflow-y-auto border-r border-[#E6DDD1]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E6DDD1]">
                <span className="font-editorial text-2xl font-semibold tracking-[0.14em]">ATELIER</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu" className="p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-3 text-base">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/shop', label: 'Shop Catalog' },
                  { to: '/collections', label: 'Collections' },
                  { to: '/studio', label: 'AI Design Studio' },
                  { to: '/customize', label: 'Dress Customizer' },
                  { to: '/preview-3d', label: 'Interactive 3D Preview' },
                  { to: '/size-guide', label: 'Size & Measurement Guide' },
                  { to: '/wishlist', label: `Wishlist (${wishlist.length})` },
                  { to: '/orders', label: 'Order Tracking' },
                  { to: '/profile', label: user ? 'Client Profile' : 'Sign In / Register' },
                  { to: '/about', label: 'About ATELIER' },
                  { to: '/contact', label: 'Contact & Concierge' },
                  { to: '/admin', label: 'Admin Dashboard' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1.5 text-[#2A2220] hover:text-[#752230] border-b border-[#E6DDD1]/50"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Shopping Bag Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setIsCartOpen(false)} />
          <aside className="relative w-full max-w-md bg-[#FAF7F2] h-full flex flex-col border-l border-[#E6DDD1] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E6DDD1] flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-2xl font-medium">Your Shopping Bag</h2>
                <p className="text-xs text-[#6E625B] tabular-nums">{cartCount} {cartCount === 1 ? 'piece' : 'pieces'}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="p-2 text-[#6E625B] hover:text-[#2A2220]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-8 h-8 mx-auto text-[#6E625B] mb-3" strokeWidth={1.3} />
                  <p className="font-editorial text-2xl">Your bag is empty</p>
                  <p className="text-sm text-[#6E625B] mt-1">
                    Explore our seasonal collection or commission a bespoke piece in the AI Studio.
                  </p>
                  <div className="mt-6 flex flex-col gap-2.5">
                    <Link
                      to="/shop"
                      onClick={() => setIsCartOpen(false)}
                      className="py-2.5 px-5 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium"
                    >
                      Browse Catalog
                    </Link>
                    <Link
                      to="/studio"
                      onClick={() => setIsCartOpen(false)}
                      className="py-2.5 px-5 border border-[#2A2220] text-[#2A2220] text-xs font-medium"
                    >
                      Open AI Design Studio
                    </Link>
                  </div>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-4 pb-5 border-b border-[#E6DDD1]">
                    <div className="w-20 h-24 shrink-0 bg-[#F2ECE3] overflow-hidden border border-[#E6DDD1]">
                      <SafeImage
                        src={item.image || GARMENT_MODEL_IMAGES[item.garmentType]}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-editorial text-lg font-medium leading-tight truncate">{item.name}</h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#6E625B] hover:text-[#752230] p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6E625B] mt-0.5 truncate">{item.subtitle}</p>
                      <p className="text-xs text-[#6E625B] mt-0.5">Size: {item.sizeLabel}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-[#E6DDD1] bg-[#FDFBF8]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#2A2220] hover:bg-[#F2ECE3]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#2A2220] hover:bg-[#F2ECE3]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-medium tabular-nums">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-[#E6DDD1] bg-[#FDFBF8] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6E625B]">Subtotal</span>
                  <span className="font-semibold tabular-nums">{formatINR(cartSubtotal)}</span>
                </div>
                <p className="text-xs text-[#6E625B]">
                  Complimentary muslin garment care kit & white-glove shipping on orders over ₹1,999.
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link
                    to="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="py-2.5 px-4 border border-[#2A2220] text-center text-xs font-medium text-[#2A2220] hover:bg-[#F2ECE3]"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="py-2.5 px-4 bg-[#752230] text-center text-xs font-medium text-[#FAF7F2] hover:bg-[#5B1925]"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Product Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setQuickViewProduct(null)} />
          <div className="relative bg-[#FAF7F2] border border-[#E6DDD1] max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center bg-[#FDFBF8] border border-[#E6DDD1] text-[#2A2220]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="bg-[#F2ECE3] aspect-[3/4]">
              <SafeImage
                src={quickViewProduct.image || GARMENT_MODEL_IMAGES[quickViewProduct.garmentType]}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs text-[#6E625B] capitalize">
                  {quickViewProduct.category.replace('-', ' ')} · {quickViewProduct.sku}
                </p>
                <h2 className="font-editorial text-3xl font-medium mt-1">{quickViewProduct.name}</h2>
                <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-lg font-semibold">{formatINR(quickViewProduct.price)}</span>
                  {quickViewProduct.originalPrice && (
                    <span className="text-sm text-[#6E625B] line-through">{formatINR(quickViewProduct.originalPrice)}</span>
                  )}
                </div>
                <p className="mt-4 text-sm text-[#6E625B] leading-relaxed">{quickViewProduct.description}</p>

                <div className="mt-5">
                  <span className="text-xs font-medium text-[#2A2220]">
                    Color: {(quickViewProduct.colors[qvColorIdx] ?? quickViewProduct.colors[0]).name}
                  </span>
                  <div className="flex items-center gap-2 mt-2">
                    {quickViewProduct.colors.map((c, i) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setQvColorIdx(i)}
                        aria-label={`Select color ${c.name}`}
                        className={`w-6 h-6 rounded-full border ${
                          i === qvColorIdx ? 'ring-2 ring-offset-2 ring-[#752230]' : 'border-[#2A2220]/25'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-medium">Size</span>
                    <Link
                      to="/size-guide"
                      onClick={() => setQuickViewProduct(null)}
                      className="underline text-[#752230]"
                    >
                      Size Guide
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQvSize(s)}
                        className={`px-3 py-1.5 text-xs border transition-colors ${
                          qvSize === s
                            ? 'bg-[#2A2220] text-[#FAF7F2] border-[#2A2220]'
                            : 'bg-[#FDFBF8] text-[#2A2220] border-[#E6DDD1] hover:border-[#2A2220]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const chosenColor = quickViewProduct.colors[qvColorIdx] ?? quickViewProduct.colors[0];
                    const fab = FABRICS.find((f) => f.id === quickViewProduct.fabricId);
                    addToCart({
                      kind: 'catalog',
                      productId: quickViewProduct.id,
                      name: quickViewProduct.name,
                      subtitle: `${chosenColor.name} · ${fab?.name ?? 'Silk'}`,
                      image: quickViewProduct.image || GARMENT_MODEL_IMAGES[quickViewProduct.garmentType],
                      garmentType: quickViewProduct.garmentType,
                      color: chosenColor,
                      sizeLabel: `${qvSize} (Standard)`,
                      fabricName: fab?.name ?? 'Atelier Silk',
                      unitPrice: quickViewProduct.price,
                      quantity: 1,
                    });
                    setQuickViewProduct(null);
                  }}
                  className="w-full py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors"
                >
                  Add to Bag — {formatINR(quickViewProduct.price)}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct.id)}
                    className="py-2.5 border border-[#E6DDD1] text-xs font-medium flex items-center justify-center gap-1.5 hover:border-[#752230]"
                  >
                    <Heart
                      className="w-3.5 h-3.5 text-[#752230]"
                      fill={isWishlisted(quickViewProduct.id) ? 'currentColor' : 'none'}
                    />
                    {isWishlisted(quickViewProduct.id) ? 'Wishlisted' : 'Save'}
                  </button>
                  <Link
                    to={`/product/${quickViewProduct.id}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="py-2.5 border border-[#E6DDD1] text-xs font-medium flex items-center justify-center gap-1.5 hover:border-[#2A2220]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#752230]" />
                    Full Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#2A2220] text-[#FAF7F2] px-4 py-3 text-xs font-medium shadow-lg flex items-center gap-2.5 border border-[#B68D40]/40"
        >
          <Check className="w-4 h-4 text-[#E5C98B] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

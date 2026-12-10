import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/GarmentVisual';
import { ProductCard } from '../components/ProductCard';
import { useAtelier } from '../context/AtelierContext';
import { formatINR, GARMENT_MODEL_IMAGES, SIZE_CHART } from '../data/atelierData';
import type { Order } from '../types/atelier';

export function SizeGuidePage() {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');
  const [bust, setBust] = useState('35');
  const [waist, setWaist] = useState('28');
  const [hip, setHip] = useState('38');

  const recommendedSize = useMemo(() => {
    const b = parseFloat(bust);
    const w = parseFloat(waist);
    const h = parseFloat(hip);
    if (Number.isNaN(b) || Number.isNaN(w) || Number.isNaN(h)) return null;
    const bIn = unit === 'cm' ? b / 2.54 : b;
    const wIn = unit === 'cm' ? w / 2.54 : w;
    const hIn = unit === 'cm' ? h / 2.54 : h;
    const score = bIn * 0.4 + wIn * 0.3 + hIn * 0.3;

    if (score < 31) return 'XS';
    if (score < 33.2) return 'S';
    if (score < 35.8) return 'M';
    if (score < 38.8) return 'L';
    if (score < 42) return 'XL';
    return 'XXL';
  }, [bust, waist, hip, unit]);

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            Fit & Proportions
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
            Size & Measurement Guide
          </h1>
          <p className="mt-2 text-sm text-[#6E625B] max-w-xl">
            Every ATELIER silhouette can be ordered in standard XS–XXL sizing or graded to your exact inches or centimeters.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2ECE3] border border-[#E6DDD1] self-start">
          {(['in', 'cm'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`px-4 py-1.5 text-xs font-medium uppercase ${
                unit === u ? 'bg-[#2A2220] text-[#FAF7F2]' : 'text-[#6E625B]'
              }`}
            >
              {u === 'in' ? 'Inches (in)' : 'Centimeters (cm)'}
            </button>
          ))}
        </div>
      </div>

      {/* Size Table */}
      <div className="mt-8 bg-[#FDFBF8] border border-[#E6DDD1] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E6DDD1] text-xs text-[#6E625B]">
              <th className="py-4 px-5 font-medium">ATELIER Size</th>
              <th className="py-4 px-5 font-medium">US</th>
              <th className="py-4 px-5 font-medium">UK</th>
              <th className="py-4 px-5 font-medium">Bust ({unit})</th>
              <th className="py-4 px-5 font-medium">Waist ({unit})</th>
              <th className="py-4 px-5 font-medium">Hip ({unit})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6DDD1]/70 text-sm tabular-nums">
            {SIZE_CHART.map((row) => (
              <tr key={row.size} className="hover:bg-[#FAF7F2]">
                <td className="py-3.5 px-5 font-semibold text-[#752230]">{row.size}</td>
                <td className="py-3.5 px-5">{row.us}</td>
                <td className="py-3.5 px-5">{row.uk}</td>
                <td className="py-3.5 px-5">{unit === 'in' ? row.bustIn : row.bustCm}</td>
                <td className="py-3.5 px-5">{unit === 'in' ? row.waistIn : row.waistCm}</td>
                <td className="py-3.5 px-5">{unit === 'in' ? row.hipIn : row.hipCm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Fit Calculator + How to Measure */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-[#FDFBF8] border border-[#E6DDD1] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs text-[#752230] font-medium">
            <Ruler className="w-4 h-4" />
            <span>Interactive Fit Recommender</span>
          </div>
          <h2 className="font-editorial text-3xl font-normal">Find your closest Atelier size.</h2>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#6E625B] mb-1">Bust ({unit})</label>
              <input
                type="number"
                value={bust}
                onChange={(e) => setBust(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E625B] mb-1">Waist ({unit})</label>
              <input
                type="number"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E625B] mb-1">Hip ({unit})</label>
              <input
                type="number"
                value={hip}
                onChange={(e) => setHip(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          {recommendedSize && (
            <div className="p-4 bg-[#F2ECE3] border border-[#E6DDD1] flex items-center justify-between">
              <div>
                <span className="text-xs text-[#6E625B]">Recommended Standard Size</span>
                <div className="font-editorial text-3xl text-[#752230]">{recommendedSize}</div>
              </div>
              <Link
                to="/customize"
                className="px-4 py-2 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium"
              >
                Or Choose Custom Fit
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-[#FDFBF8] border border-[#E6DDD1] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          <div className="space-y-4 text-xs text-[#6E625B] leading-relaxed">
            <h3 className="font-editorial text-2xl text-[#2A2220]">How to measure at home</h3>
            <p><strong className="text-[#2A2220]">01. Bust:</strong> Measure around the fullest part of your bust keeping the tape parallel to the floor.</p>
            <p><strong className="text-[#2A2220]">02. Natural Waist:</strong> Measure the narrowest part of your torso, roughly 2 inches above your navel.</p>
            <p><strong className="text-[#2A2220]">03. Full Hip:</strong> Stand with heels together and measure around the fullest curve of your hips.</p>
            <p><strong className="text-[#2A2220]">04. Shoulder & Length:</strong> Measure from shoulder tip to tip across the back, and hollow-of-neck to desired hem wearing your planned heels.</p>
          </div>

          <div className="bg-[#F2ECE3] border border-[#E6DDD1] p-4 flex items-center justify-center">
            <svg viewBox="0 0 180 260" className="w-40 h-56" aria-label="Tailoring measurement guide diagram">
              <path
                d="M78 24 Q90 20 102 24 L104 42 L134 56 L124 102 L114 102 L110 124 L126 172 L116 244 L64 244 L54 172 L70 124 L66 102 L56 102 L46 56 L76 42 Z"
                fill="#FAF7F2"
                stroke="#2A2220"
                strokeWidth="1.2"
              />
              {/* Bust line */}
              <line x1="56" y1="84" x2="124" y2="84" stroke="#752230" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x="128" y="87" fontSize="9" fill="#752230">Bust</text>
              {/* Waist line */}
              <line x1="68" y1="122" x2="112" y2="122" stroke="#752230" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x="118" y="125" fontSize="9" fill="#752230">Waist</text>
              {/* Hip line */}
              <line x1="54" y1="168" x2="126" y2="168" stroke="#752230" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x="130" y="171" fontSize="9" fill="#752230">Hip</text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartPage() {
  const { cart, cartSubtotal, updateCartQty, removeFromCart, showToast } = useAtelier();
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  const discount = promoApplied ? Math.round(cartSubtotal * 0.1) : 0;
  const shipping = cartSubtotal >= 1999 || cartSubtotal === 0 ? 0 : 99;
  const total = Math.max(0, cartSubtotal - discount + shipping);

  const applyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'ATELIER10') {
      setPromoApplied(true);
      showToast('Code ATELIER10 applied (10% prototype preview privilege).');
    } else {
      showToast('Try prototype code ATELIER10 for 10% off.');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <h1 className="font-editorial text-4xl sm:text-5xl font-normal pb-6 border-b border-[#E6DDD1]">
        Shopping Bag
      </h1>

      {cart.length === 0 ? (
        <div className="py-20 text-center bg-[#FDFBF8] border border-[#E6DDD1] mt-8">
          <ShoppingBag className="w-10 h-10 mx-auto text-[#6E625B] mb-3" strokeWidth={1.3} />
          <p className="font-editorial text-3xl">Your ATELIER bag is empty</p>
          <p className="text-sm text-[#6E625B] mt-2">
            Explore our ready-to-tailor pieces or customize your own garment in the AI Studio.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link to="/shop" className="px-6 py-3 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium">
              Explore Shop
            </Link>
            <Link to="/studio" className="px-6 py-3 border border-[#752230] text-[#752230] text-xs font-medium">
              Open AI Studio
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="bg-[#FDFBF8] border border-[#E6DDD1] p-5 flex gap-5">
                <div className="w-24 h-32 shrink-0 bg-[#F2ECE3] border border-[#E6DDD1] overflow-hidden">
                  <SafeImage
                    src={item.image || GARMENT_MODEL_IMAGES[item.garmentType]}
                    alt={item.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-[#752230] font-medium">
                        {item.kind === 'custom' ? 'Bespoke Studio Commission' : 'Atelier Catalogue'}
                      </span>
                      <h2 className="font-editorial text-2xl font-medium">{item.name}</h2>
                      <p className="text-xs text-[#6E625B] mt-0.5">{item.subtitle}</p>
                      <p className="text-xs text-[#6E625B] mt-0.5">Size: {item.sizeLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#6E625B] hover:text-[#752230]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <div className="flex items-center border border-[#E6DDD1] bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.quantity - 1)}
                        className="p-2 hover:bg-[#F2ECE3]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-4 text-xs font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.quantity + 1)}
                        className="p-2 hover:bg-[#F2ECE3]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-base font-semibold tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
            <h2 className="font-editorial text-2xl font-medium border-b border-[#E6DDD1] pb-3">
              Order Summary
            </h2>

            <form onSubmit={applyPromo} className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (ATELIER10)"
                className="flex-1 bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-xs"
              />
              <button type="submit" className="px-4 py-2 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium">
                Apply
              </button>
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#E6DDD1] pt-4">
              <div className="flex justify-between text-[#6E625B]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#2A2220]">{formatINR(cartSubtotal)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-[#752230]">
                  <span>ATELIER10 (10%)</span>
                  <span className="tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E625B]">
                <span>Atelier Courier</span>
                <span className="tabular-nums text-[#2A2220]">{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-3 border-t border-[#E6DDD1]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>
            </div>

            <Link
              to={`/checkout${promoApplied ? '?promo=ATELIER10' : ''}`}
              className="w-full py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#5B1925] transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const { products, wishlist } = useAtelier();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <div className="flex items-end justify-between pb-6 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            Saved Wardrobe
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">Your Wishlist</h1>
        </div>
        <span className="text-sm text-[#6E625B] tabular-nums">{savedProducts.length} saved</span>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-20 text-center bg-[#FDFBF8] border border-[#E6DDD1] mt-8">
          <Heart className="w-9 h-9 mx-auto text-[#6E625B] mb-3" strokeWidth={1.3} />
          <p className="font-editorial text-3xl">No pieces saved yet</p>
          <p className="text-sm text-[#6E625B] mt-1">
            Tap the heart icon on any garment in the Shop to save it for later.
          </p>
          <Link to="/shop" className="inline-block mt-6 px-6 py-3 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium">
            Browse Catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-8">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const { cart, cartSubtotal, user, firebaseUser, signInWithGoogle, placeOrder } = useAtelier();
  const [name, setName] = useState(user?.name || 'Aria Kapoor');
  const [email, setEmail] = useState(user?.email || 'aria.kapoor@example.com');
  const [address, setAddress] = useState(
    user?.addresses[0] || '14 Pali Hill, Bandra West, Mumbai, MH',
  );
  const [city, setCity] = useState(user?.city || 'Mumbai');
  const [postal, setPostal] = useState('400050');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cod'>('upi');
  const [deliverySpeed, setDeliverySpeed] = useState<'standard' | 'express'>('standard');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [placing, setPlacing] = useState(false);

  const hasPromo = window.location.search.includes('ATELIER10');
  const discount = hasPromo ? Math.round(cartSubtotal * 0.1) : 0;
  const shipping = deliverySpeed === 'express' ? 199 : cartSubtotal >= 1999 ? 0 : 99;
  const total = Math.max(0, cartSubtotal - discount + shipping);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const order = await placeOrder({
        customerName: name,
        customerEmail: email,
        shippingAddress: `${address}, ${city} ${postal}`,
        paymentMethod:
          paymentMethod === 'card'
            ? 'Card Preview'
            : paymentMethod === 'upi'
              ? 'UPI / Instant Transfer'
              : 'Cash on Delivery',
        discount,
        shipping,
      });
      setConfirmedOrder(order);
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-[#752230]">
            <Check className="w-6 h-6" />
            <span className="text-xs font-medium tracking-wider uppercase">
              Prototype Order Recorded
            </span>
          </div>
          <h1 className="font-editorial text-4xl font-normal">
            Order #{confirmedOrder.id} {confirmedOrder.isSampleData ? 'Saved Locally' : 'Saved to Cloud'}
          </h1>
          <p className="text-sm text-[#6E625B] leading-relaxed">
            {confirmedOrder.isSampleData
              ? 'Recorded locally in your browser. No live card charge occurred.'
              : 'Your order is now saved in Firestore and trackable in Order History & Admin Console. No live card charge occurred.'}
          </p>

          <div className="border-t border-b border-[#E6DDD1] py-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6E625B]">Client</span>
              <span>{confirmedOrder.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E625B]">Destination</span>
              <span>{confirmedOrder.shippingAddress}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E625B]">Total</span>
              <span className="font-semibold tabular-nums">{formatINR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/orders" className="px-6 py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium">
              Track Order in History
            </Link>
            <Link to="/shop" className="px-6 py-3 border border-[#E6DDD1] text-xs font-medium">
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <div className="pb-6 border-b border-[#E6DDD1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal">Checkout</h1>
        {firebaseUser ? (
          <div className="flex items-center gap-2 text-xs text-[#2F6B4A] bg-[#F2ECE3] px-3.5 py-2 border border-[#E6DDD1]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Signed in as {firebaseUser.email} · Order saves to Firestore</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="flex items-center gap-2 text-xs text-[#752230] bg-[#F3E8EA] px-3.5 py-2 border border-[#752230]/20 hover:bg-[#752230] hover:text-[#FAF7F2] transition-colors"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Sign in with Google to save order to your cloud account</span>
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="py-16 text-center mt-8 bg-[#FDFBF8] border border-[#E6DDD1]">
          <p className="font-editorial text-2xl">Add a garment to proceed with checkout.</p>
          <Link to="/shop" className="inline-block mt-4 px-6 py-2.5 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium">
            Browse Catalogue
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-medium">01. Client & Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E625B] mb-1">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E625B] mb-1">Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#6E625B] mb-1">Street Address</label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E625B] mb-1">City</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E625B] mb-1">Postal Code</label>
                  <input
                    required
                    value={postal}
                    onChange={(e) => setPostal(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
            </section>

            <section className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-medium">02. Atelier Delivery & Payment Simulation</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliverySpeed('standard')}
                  className={`p-3.5 border text-left ${
                    deliverySpeed === 'standard' ? 'border-[#752230] bg-[#F3E8EA]/40' : 'border-[#E6DDD1] bg-[#FAF7F2]'
                  }`}
                >
                  <div className="text-xs font-medium">Standard Atelier Courier</div>
                  <div className="text-[11px] text-[#6E625B] mt-0.5">
                    {cartSubtotal >= 1999 ? 'Complimentary' : '₹99'} · 10–16 business days
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliverySpeed('express')}
                  className={`p-3.5 border text-left ${
                    deliverySpeed === 'express' ? 'border-[#752230] bg-[#F3E8EA]/40' : 'border-[#E6DDD1] bg-[#FAF7F2]'
                  }`}
                >
                  <div className="text-xs font-medium">White-Glove Express Air</div>
                  <div className="text-[11px] text-[#6E625B] mt-0.5">₹199 · Priority tailoring queue</div>
                </button>
              </div>

              <div className="pt-2 space-y-2.5">
                <span className="block text-xs font-medium">Payment Method (Simulated Only)</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      ['upi', 'UPI / Instant'],
                      ['card', 'Card Preview'],
                      ['cod', 'Cash on Delivery'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`py-2.5 px-3 border text-xs font-medium ${
                        paymentMethod === id
                          ? 'bg-[#2A2220] text-[#FAF7F2] border-[#2A2220]'
                          : 'bg-[#FAF7F2] text-[#2A2220] border-[#E6DDD1]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#6E625B] flex items-center gap-1.5 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#752230]" />
                  No card details are collected or transmitted in this Stage 1 prototype.
                </p>
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
            <h2 className="font-editorial text-2xl font-medium border-b border-[#E6DDD1] pb-3">
              Bag Summary ({cart.length})
            </h2>
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between text-xs">
                  <div>
                    <div className="font-medium text-[#2A2220]">{item.name} × {item.quantity}</div>
                    <div className="text-[#6E625B]">{item.color.name} · {item.sizeLabel}</div>
                  </div>
                  <span className="tabular-nums font-medium">{formatINR(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E6DDD1] pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#6E625B]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#752230]">
                  <span>ATELIER10 Discount</span>
                  <span className="tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E625B]">
                <span>Shipping</span>
                <span className="tabular-nums">{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#E6DDD1]">
                <span>Simulated Total</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors disabled:opacity-60"
            >
              {placing ? 'Recording Order...' : firebaseUser ? 'Place Cloud Order' : 'Place Preview Order'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

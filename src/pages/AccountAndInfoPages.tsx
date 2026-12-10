import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Ruler,
  Scissors,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/GarmentVisual';
import { useAtelier } from '../context/AtelierContext';
import { FAQS, formatINR, GARMENT_MODEL_IMAGES, IMAGES } from '../data/atelierData';
import type { OrderStage } from '../types/atelier';

export function LoginPage() {
  const { signInWithGoogle, user, authReady } = useAtelier();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      navigate('/profile');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-8 space-y-6">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-1">
            Client Atelier
          </p>
          <h1 className="font-editorial text-4xl font-normal">Sign In</h1>
          <p className="text-xs text-[#6E625B] mt-2 leading-relaxed">
            Sign in with your Google account to sync bespoke measurements, saved AI Studio designs, wishlist items, and cloud-tracked orders across devices.
          </p>
        </div>

        {authError && (
          <div className="p-3 bg-[#F3E8EA] border border-[#752230]/30 text-xs text-[#752230]">
            {authError}
          </div>
        )}

        {authReady && user ? (
          <div className="space-y-4">
            <p className="text-sm text-[#2A2220]">
              Signed in as <strong>{user.name}</strong> ({user.email}).
            </p>
            <Link
              to="/profile"
              className="block w-full text-center py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium"
            >
              Go to Client Profile
            </Link>
          </div>
        ) : (
          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="w-full py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors disabled:opacity-60"
          >
            {signingIn ? 'Connecting to Google...' : 'Continue with Google'}
          </button>
        )}

        <p className="text-xs text-center text-[#6E625B]">
          New to ATELIER?{' '}
          <Link to="/register" className="text-[#752230] underline underline-offset-2">
            Create a client account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { signInWithGoogle, user } = useAtelier();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleRegister = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      navigate('/profile');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to register with Google.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-8 space-y-6">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-1">
            Private Client Onboarding
          </p>
          <h1 className="font-editorial text-4xl font-normal">Create Account</h1>
          <p className="text-xs text-[#6E625B] mt-2 leading-relaxed">
            Register instantly with Google to create your cloud ATELIER profile—your tailoring measurements, studio drafts, and order history stay saved securely in Firestore.
          </p>
        </div>

        {authError && (
          <div className="p-3 bg-[#F3E8EA] border border-[#752230]/30 text-xs text-[#752230]">
            {authError}
          </div>
        )}

        {user ? (
          <Link
            to="/profile"
            className="block w-full text-center py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium"
          >
            Open Your ATELIER Profile
          </Link>
        ) : (
          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleRegister}
            className="w-full py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors disabled:opacity-60"
          >
            {signingIn ? 'Creating ATELIER Account...' : 'Create Account with Google'}
          </button>
        )}

        <p className="text-xs text-center text-[#6E625B]">
          Already registered?{' '}
          <Link to="/login" className="text-[#752230] underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const {
    user,
    signInWithGoogle,
    logoutUser,
    updateUserProfileDetails,
    updateUserMeasurements,
    savedDesigns,
    deleteSavedDesign,
    updateDesignDraft,
    orders,
  } = useAtelier();
  const navigate = useNavigate();

  const [meas, setMeas] = useState(
    user?.measurements ?? {
      unit: 'in' as const,
      bust: '35',
      waist: '28',
      hip: '38',
      shoulder: '14.5',
      sleeveLength: '22',
      dressLength: '54',
    },
  );
  const [cityInput, setCityInput] = useState(user?.city || 'Mumbai');
  const [phoneInput, setPhoneInput] = useState(user?.phone || '');

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center">
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-10 space-y-4">
          <h1 className="font-editorial text-4xl font-normal">Client Profile</h1>
          <p className="text-sm text-[#6E625B]">
            Sign in with Google to save your tailoring measurements, cloud AI studio designs, wishlist, and order history.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-6 py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium"
            >
              Continue with Google
            </button>
            <Link to="/login" className="px-6 py-3 border border-[#E6DDD1] text-xs font-medium">
              Sign In Options
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs text-[#752230] font-medium mb-1">
            Cloud Synced Client Profile · {user.tier}{user.isAdmin ? ' · Admin' : ''}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">{user.name}</h1>
          <p className="text-sm text-[#6E625B] mt-1">{user.email} · {user.city}</p>
        </div>
        <div className="flex gap-3">
          <Link to="/orders" className="px-4 py-2 border border-[#E6DDD1] bg-[#FDFBF8] text-xs font-medium">
            Orders ({orders.length})
          </Link>
          <button
            type="button"
            onClick={() => {
              logoutUser();
              navigate('/');
            }}
            className="px-4 py-2 border border-[#2A2220] text-xs font-medium flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Saved Measurements */}
        <section className="lg:col-span-5 bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-medium flex items-center gap-2">
              <Ruler className="w-4 h-4 text-[#752230]" />
              Saved Measurements
            </h2>
            <select
              value={meas.unit}
              onChange={(e) => setMeas({ ...meas, unit: e.target.value as 'in' | 'cm' })}
              className="bg-[#FAF7F2] border border-[#E6DDD1] px-2 py-1 text-xs"
            >
              <option value="in">Inches</option>
              <option value="cm">Centimeters</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ['bust', 'Bust'],
                ['waist', 'Waist'],
                ['hip', 'Hip'],
                ['shoulder', 'Shoulder'],
                ['sleeveLength', 'Sleeve'],
                ['dressLength', 'Dress Length'],
              ] as const
            ).map(([k, label]) => (
              <div key={k}>
                <label className="block text-xs text-[#6E625B] mb-1">
                  {label} ({meas.unit})
                </label>
                <input
                  value={meas[k]}
                  onChange={(e) => setMeas({ ...meas, [k]: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void updateUserMeasurements(meas)}
            className="w-full py-2.5 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium hover:bg-[#752230] transition-colors"
          >
            Save Tailoring Profile
          </button>

          <div className="pt-4 border-t border-[#E6DDD1] space-y-3">
            <h3 className="text-xs font-medium text-[#2A2220]">Contact & Location</h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="City"
                className="bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-xs"
              />
              <input
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+91 Phone"
                className="bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => void updateUserProfileDetails({ city: cityInput, phone: phoneInput })}
              className="w-full py-2 border border-[#E6DDD1] text-xs font-medium hover:border-[#2A2220]"
            >
              Update Contact Details
            </button>
          </div>
        </section>

        {/* Saved AI Designs */}
        <section className="lg:col-span-7 bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-medium">Saved AI Studio Designs</h2>
            <Link to="/studio" className="text-xs font-medium text-[#752230] underline underline-offset-2">
              + Create New
            </Link>
          </div>

          {savedDesigns.length === 0 ? (
            <p className="text-sm text-[#6E625B] py-8 text-center">
              No saved designs yet. Draft one in the AI Studio and click “Save Design”.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedDesigns.map((d) => (
                <div key={d.id} className="border border-[#E6DDD1] bg-[#FAF7F2] p-4 flex gap-4">
                  <div className="w-20 h-28 shrink-0 border border-[#E6DDD1] overflow-hidden bg-[#F2ECE3]">
                    <SafeImage
                      src={GARMENT_MODEL_IMAGES[d.spec.garmentType]}
                      alt={d.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h3 className="font-editorial text-lg font-medium truncate">{d.name}</h3>
                      <p className="text-xs text-[#6E625B] mt-0.5">
                        {d.spec.primaryColor.name} · {formatINR(d.estimatedPrice)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          updateDesignDraft(d.spec);
                          navigate('/studio');
                        }}
                        className="px-2.5 py-1 bg-[#2A2220] text-[#FAF7F2] text-[11px]"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateDesignDraft(d.spec);
                          navigate('/preview-3d');
                        }}
                        className="px-2.5 py-1 border border-[#E6DDD1] text-[11px]"
                      >
                        3D
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedDesign(d.id)}
                        aria-label={`Delete ${d.name}`}
                        className="ml-auto p-1 text-[#6E625B] hover:text-[#752230]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const STAGE_STEPS: { id: OrderStage; label: string }[] = [
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'pattern-cut', label: 'Pattern Cut' },
  { id: 'hand-craft', label: 'Hand Craft' },
  { id: 'atelier-qa', label: 'Atelier QA' },
  { id: 'dispatched', label: 'Dispatched' },
];

export function OrdersPage() {
  const { orders } = useAtelier();
  const [lookupId, setLookupId] = useState('');

  const filtered = orders.filter((o) =>
    lookupId.trim() ? o.id.toLowerCase().includes(lookupId.trim().toLowerCase()) : true,
  );

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            Bespoke Production Tracker
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
            Order History & Tracking
          </h1>
          <p className="text-xs text-[#6E625B] mt-1.5">
            Orders placed while signed in sync to Firestore. Sample orders are labeled for comparison.
          </p>
        </div>

        <input
          type="text"
          value={lookupId}
          onChange={(e) => setLookupId(e.target.value)}
          placeholder="Search Order ID (e.g. ATL-8492)"
          className="bg-[#FDFBF8] border border-[#E6DDD1] px-4 py-2.5 text-xs sm:w-64"
        />
      </div>

      <div className="mt-8 space-y-6">
        {filtered.length === 0 ? (
          <div className="p-14 text-center bg-[#FDFBF8] border border-[#E6DDD1]">
            <Package className="w-8 h-8 mx-auto text-[#6E625B] mb-2" strokeWidth={1.3} />
            <p className="font-editorial text-2xl">No matching orders found</p>
          </div>
        ) : (
          filtered.map((order) => {
            const currentIdx = STAGE_STEPS.findIndex((s) => s.id === order.stage);
            return (
              <div key={order.id} className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6DDD1]">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold">{order.id}</span>
                      <span className="text-xs text-[#6E625B]">
                        · Placed {order.createdAt} · {order.isSampleData ? 'Sample Order' : 'Cloud Synced (Firestore)'}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E625B] mt-1">
                      {order.customerName} · {order.shippingAddress}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-semibold tabular-nums">{formatINR(order.total)}</div>
                    <div className="text-xs text-[#752230]">Est. {order.estimatedDelivery}</div>
                  </div>
                </div>

                {/* 5-Stage Production Progress Bar */}
                <div className="grid grid-cols-5 gap-2">
                  {STAGE_STEPS.map((step, idx) => {
                    const done = idx <= currentIdx;
                    return (
                      <div key={step.id} className="space-y-1.5">
                        <div className={`h-1.5 ${done ? 'bg-[#752230]' : 'bg-[#E6DDD1]'}`} />
                        <div className={`text-[11px] font-medium ${done ? 'text-[#2A2220]' : 'text-[#6E625B]'}`}>
                          {step.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 bg-[#FAF7F2] border border-[#E6DDD1] p-3">
                      <div className="w-14 h-16 shrink-0 bg-[#F2ECE3] border border-[#E6DDD1] overflow-hidden">
                        <SafeImage
                          src={item.image || GARMENT_MODEL_IMAGES[item.garmentType]}
                          alt={item.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-editorial text-lg truncate">{item.name}</div>
                        <div className="text-xs text-[#6E625B]">
                          {item.color.name} · {item.sizeLabel} · Qty {item.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div>
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium">
            About ATELIER
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl font-normal leading-tight">
            Where artisanal dressmaking meets personal imagination.
          </h1>
          <p className="text-sm sm:text-base text-[#6E625B] leading-relaxed">
            ATELIER was founded on a quiet conviction: luxury clothing should adapt to the person wearing it, never the other way around. By pairing master pattern-makers and handloom weavers with an intuitive AI Design Studio and real-time 3D preview, every silhouette is cut to order with zero seasonal overproduction.
          </p>
          <div className="pt-2 flex gap-3">
            <Link to="/studio" className="px-6 py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium">
              Enter AI Studio
            </Link>
            <Link to="/shop" className="px-6 py-3 border border-[#2A2220] text-xs font-medium">
              Explore Catalogue
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 aspect-[4/3] border border-[#E6DDD1] overflow-hidden bg-[#F2ECE3]">
          <SafeImage
            src={IMAGES.fabrics}
            alt="ATELIER couture fabrics, tailor shears, and measuring tape"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="border-y border-[#E6DDD1] bg-[#FDFBF8] py-16 px-6 sm:px-10">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <Scissors className="w-5 h-5 text-[#752230]" strokeWidth={1.4} />
            <h2 className="font-editorial text-2xl font-medium">01. Made-to-Order Zero Waste</h2>
            <p className="text-sm text-[#6E625B] leading-relaxed">
              We never hold warehouse clearance surpluses. Bolts of Como silk, Lyon velvet, and handloom Chanderi are cut only when a piece is commissioned.
            </p>
          </div>
          <div className="space-y-2.5">
            <Sparkles className="w-5 h-5 text-[#752230]" strokeWidth={1.4} />
            <h2 className="font-editorial text-2xl font-medium">02. AI as Creative Translator</h2>
            <p className="text-sm text-[#6E625B] leading-relaxed">
              Our design workspace turns natural words and reference photos into exact garment specifications—fabric, neckline, sleeve cut, and embroidery placement.
            </p>
          </div>
          <div className="space-y-2.5">
            <Ruler className="w-5 h-5 text-[#752230]" strokeWidth={1.4} />
            <h2 className="font-editorial text-2xl font-medium">03. Transparent Craftsmanship</h2>
            <p className="text-sm text-[#6E625B] leading-relaxed">
              Every yard of textile and artisan hour is itemized openly before you commission your garment.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { submitInquiry, user } = useAtelier();
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [topic, setTopic] = useState('Bespoke Design Consultation');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitInquiry({ name, email, topic, message });
    setSubmitted(true);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <div className="max-w-2xl pb-8 border-b border-[#E6DDD1]">
        <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
          Client Concierge
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
          Contact & Virtual Fitting Support
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 bg-[#FDFBF8] border border-[#E6DDD1] p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <Check className="w-8 h-8 mx-auto text-[#752230]" />
              <h2 className="font-editorial text-3xl">Message Received</h2>
              <p className="text-sm text-[#6E625B]">
                Thank you, {name || 'Client'}. In production, our master tailor concierge responds within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                }}
                className="mt-3 px-5 py-2 border border-[#2A2220] text-xs font-medium"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-editorial text-2xl font-medium">Write to Our Atelier</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E625B] mb-1">Name</label>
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
                <label className="block text-xs text-[#6E625B] mb-1">Inquiry Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-sm"
                >
                  <option>Bespoke Design Consultation</option>
                  <option>Custom Measurement Guidance</option>
                  <option>Fabric Swatch Request</option>
                  <option>Order & Alteration Support</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#6E625B] mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your event date, silhouette preferences, or sizing questions..."
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925]"
              >
                Send Concierge Request
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-3 text-sm">
            <h2 className="font-editorial text-2xl font-medium">Atelier Salons</h2>
            <p className="flex items-center gap-2.5 text-[#6E625B]">
              <MapPin className="w-4 h-4 text-[#752230]" />
              <span>142 Mercer Street, SoHo, New York · By Private Appointment</span>
            </p>
            <p className="flex items-center gap-2.5 text-[#6E625B]">
              <Mail className="w-4 h-4 text-[#752230]" />
              <span>concierge@atelier-couture.example</span>
            </p>
            <p className="flex items-center gap-2.5 text-[#6E625B]">
              <Phone className="w-4 h-4 text-[#752230]" />
              <span>+1 (212) 555-0148 · Mon–Sat 10:00–19:00 EST</span>
            </p>
          </div>

          <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-3">
            <h2 className="font-editorial text-2xl font-medium">Frequently Asked Questions</h2>
            <div className="divide-y divide-[#E6DDD1]">
              {FAQS.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={faq.q} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="w-full flex items-center justify-between text-left text-sm font-medium text-[#2A2220]"
                    >
                      <span>{faq.q}</span>
                      {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {open && <p className="mt-2 text-xs text-[#6E625B] leading-relaxed">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

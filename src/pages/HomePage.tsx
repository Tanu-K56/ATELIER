import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Heart, Ruler, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/GarmentVisual';
import { ProductCard } from '../components/ProductCard';
import { useAtelier } from '../context/AtelierContext';
import { COLLECTIONS, IMAGES, TESTIMONIALS } from '../data/atelierData';

export function HomePage() {
  const { products, updateDesignDraft, showToast } = useAtelier();
  const [showcaseTab, setShowcaseTab] = useState<'trending' | 'new' | 'bestsellers'>('trending');
  const [dreamPrompt, setDreamPrompt] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const navigate = useNavigate();

  const displayedProducts = products
    .filter((p) => {
      if (showcaseTab === 'trending') return p.isTrending;
      if (showcaseTab === 'new') return p.isNewArrival;
      return p.isBestseller;
    })
    .slice(0, 3);

  const handleDreamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateDesignDraft({
      prompt: dreamPrompt.trim() || 'Flowing burgundy silk evening gown with delicate antique gold cuff embroidery',
    });
    navigate('/studio');
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    showToast('Subscribed to ATELIER seasonal lookbooks.');
    setNewsletterEmail('');
  };

  return (
    <div>
      {/* 1. Editorial Hero Section */}
      <section className="relative isolate min-h-[580px] lg:min-h-[650px] flex items-center overflow-hidden border-b border-[#E6DDD1]">
        <SafeImage
          src={IMAGES.hero}
          alt="Deep burgundy couture gown on mannequin and model inside the sunlit ATELIER studio"
          className="absolute inset-0 -z-20 w-full h-full object-cover object-[68%_center]"
        />
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(95deg, rgba(250,247,242,0.95) 0%, rgba(250,247,242,0.82) 44%, rgba(250,247,242,0.18) 100%)',
          }}
        />

        <div className="max-w-[1440px] mx-auto w-full px-6 sm:px-10 lg:px-16 py-16 md:py-24">
          <div className="max-w-xl">
            <div className="flex items-center gap-3 text-xs tracking-[0.18em] uppercase text-[#752230] font-medium mb-6">
              <span className="h-px w-8 bg-[#752230]" />
              <span>The art of being you</span>
            </div>

            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.25rem] font-normal leading-[0.96] text-[#2A2220]">
              Your imagination.
              <br />
              Your design.
              <br />
              <span className="italic text-[#752230]">Your ATELIER.</span>
            </h1>

            <p className="mt-6 text-sm sm:text-base text-[#6E625B] leading-relaxed max-w-md">
              Create a dress that reflects your personality. Shop our curated ready-to-wear silhouettes or step into the AI Design Studio & 3D fitting room to tailor every seam.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/studio"
                className="px-6 py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium tracking-wide flex items-center gap-2.5 hover:bg-[#5B1925] transition-colors whitespace-nowrap"
              >
                <span>Start Designing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop"
                className="px-6 py-3.5 bg-[#FAF7F2]/90 border border-[#2A2220] text-[#2A2220] text-xs font-medium tracking-wide hover:bg-[#2A2220] hover:text-[#FAF7F2] transition-colors whitespace-nowrap"
              >
                Shop Now
              </Link>
              <Link
                to="/preview-3d"
                className="px-4 py-3.5 text-xs font-medium text-[#752230] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Try 3D Studio →
              </Link>
            </div>

            <p className="mt-6 flex items-center gap-2 text-xs text-[#6E625B]">
              <Sparkles className="w-3.5 h-3.5 text-[#752230]" />
              <span>Your vision. AI-assisted. Tailor-crafted.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Atelier Craft Pillars Bar */}
      <div className="border-b border-[#E6DDD1] bg-[#FDFBF8] px-6 py-5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap justify-center gap-x-10 gap-y-3 text-xs text-[#2A2220] md:gap-x-20">
          <span className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#752230]" strokeWidth={1.4} />
            Made for your individuality
          </span>
          <span className="flex items-center gap-2.5">
            <Ruler className="w-4 h-4 text-[#752230]" strokeWidth={1.4} />
            A fit that feels like you
          </span>
          <span className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-[#752230]" strokeWidth={1.4} />
            Thoughtfully tailor-crafted
          </span>
        </div>
      </div>

      {/* 2. Featured Collections & Fashion Categories */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
              Find your inspiration
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-normal text-[#2A2220]">
              A style for every side of you.
            </h2>
          </div>
          <Link
            to="/collections"
            className="text-xs font-medium text-[#752230] hover:underline underline-offset-4 flex items-center gap-1.5 whitespace-nowrap"
          >
            Explore all collections <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.id}
              to={col.id === 'custom' ? '/studio' : `/shop?category=${col.id}`}
              onClick={() => {
                if (col.id === 'custom') {
                  updateDesignDraft({ garmentType: col.featuredGarment });
                }
              }}
              className="group block"
            >
              <div className="aspect-[4/5] overflow-hidden bg-[#F2ECE3] border border-[#E6DDD1]">
                <SafeImage
                  src={col.image}
                  alt={col.name}
                  fallbackTitle={col.name}
                  className="w-full h-full object-cover object-top transition-transform duration-500 atelier-ease group-hover:scale-105"
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <h3 className="font-editorial text-2xl font-medium text-[#2A2220] group-hover:text-[#752230] transition-colors">
                  {col.name}
                </h3>
                <ArrowUpRight className="w-4 h-4 text-[#752230]" />
              </div>
              <p className="mt-1 text-sm text-[#6E625B]">{col.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Quick AI Dream Input Strip */}
      <section className="border-y border-[#E6DDD1] bg-[#F2ECE3] px-6 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            An idea is all you need
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-normal text-[#2A2220]">
            What are you dreaming of?
          </h2>
          <p className="mt-3 text-sm text-[#6E625B] max-w-lg mx-auto">
            Describe a silhouette, color, fabric, or occasion—we will translate your words into customizable pattern parameters and a 3D form.
          </p>

          <form onSubmit={handleDreamSubmit} className="mt-7 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={dreamPrompt}
              onChange={(e) => setDreamPrompt(e.target.value)}
              aria-label="Describe your dream dress"
              placeholder="e.g., Midnight blue silk cape dress with subtle gold cuff embroidery..."
              className="flex-1 bg-[#FDFBF8] border border-[#E6DDD1] px-4 py-3.5 text-sm text-[#2A2220] placeholder:text-[#6E625B] focus:outline-none focus:border-[#752230]"
            />
            <button
              type="submit"
              className="px-7 py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium tracking-wide hover:bg-[#5B1925] transition-colors whitespace-nowrap"
            >
              Launch AI Studio
            </button>
          </form>
        </div>
      </section>

      {/* 4. Trending Outfits / New Arrivals / Bestsellers */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5 mb-10">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
              Curated Wardrobe
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-normal">
              Signature Ready-to-Tailor Pieces
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F2ECE3] border border-[#E6DDD1]">
            {(
              [
                ['trending', 'Trending Outfits'],
                ['new', 'New Arrivals'],
                ['bestsellers', 'Bestselling'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setShowcaseTab(id)}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  showcaseTab === id
                    ? 'bg-[#2A2220] text-[#FAF7F2]'
                    : 'text-[#6E625B] hover:text-[#2A2220]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3 border border-[#2A2220] text-xs font-medium text-[#2A2220] hover:bg-[#2A2220] hover:text-[#FAF7F2] transition-colors"
          >
            View Complete Catalogue ({products.length} Pieces)
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 5. Special Atelier Offer & Craftsmanship */}
      <section className="border-y border-[#E6DDD1] bg-[#FDFBF8]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <div className="aspect-[4/3] lg:aspect-auto bg-[#F2ECE3] overflow-hidden">
            <SafeImage
              src={IMAGES.fabrics}
              alt="Silk velvet, organza swatches, brass tailor shears, and linen measuring tape"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 sm:p-14 lg:p-20 flex flex-col justify-center">
            <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-3">
              Seasonal Atelier Offer
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-normal leading-tight">
              Complimentary custom fit grading on your first bespoke piece.
            </h2>
            <p className="mt-4 text-sm text-[#6E625B] leading-relaxed max-w-md">
              Use prototype code <span className="font-mono font-medium text-[#2A2220]">ATELIER10</span> in your shopping bag for 10% off your first commission, plus complimentary muslin garment bag & express courier shipping.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/customize"
                className="px-6 py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors"
              >
                Open Dress Customizer
              </Link>
              <Link
                to="/size-guide"
                className="px-6 py-3 border border-[#E6DDD1] text-xs font-medium text-[#2A2220] hover:border-[#2A2220] transition-colors"
              >
                Measurement Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Client Testimonials & Newsletter */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 md:py-20">
        <div className="mb-10">
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            Client Stories
          </p>
          <h2 className="font-editorial text-4xl font-normal">Worn around the world.</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.id}
              className="bg-[#FDFBF8] border border-[#E6DDD1] p-7 flex flex-col justify-between gap-6"
            >
              <p className="font-editorial text-xl italic text-[#2A2220] leading-relaxed">
                “{t.quote}”
              </p>
              <footer className="pt-4 border-t border-[#E6DDD1]/70">
                <div className="text-sm font-medium text-[#2A2220]">{t.author}</div>
                <div className="text-xs text-[#6E625B] mt-0.5">
                  {t.role} · {t.garment}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-16 bg-[#2A2220] text-[#FAF7F2] px-6 sm:px-12 py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-lg">
            <h3 className="font-editorial text-3xl sm:text-4xl font-normal">
              Private lookbooks & seasonal textile drops.
            </h3>
            <p className="mt-2 text-sm text-[#D6CEC2]">
              Receive early invitations to limited handloom batches and new AI Studio silhouettes.
            </p>
          </div>
          {newsletterDone ? (
            <div className="flex items-center gap-2 text-sm text-[#E5C98B]">
              <Check className="w-4 h-4" />
              <span>Thank you — you are on our private atelier dispatch list.</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Newsletter email"
                className="sm:w-72 bg-[#FAF7F2] text-[#2A2220] px-4 py-3 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#8E2B3C] transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

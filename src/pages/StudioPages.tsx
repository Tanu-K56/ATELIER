import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Box,
  Camera,
  Check,
  Loader2,
  RotateCcw,
  Ruler,
  ShoppingBag,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/GarmentVisual';
import { ThreeGarmentViewer } from '../components/ThreeGarmentViewer';
import { useAtelier } from '../context/AtelierContext';
import {
  ATELIER_COLORS,
  EMBROIDERY_OPTIONS,
  FABRICS,
  formatINR,
  GARMENT_LABELS,
  GARMENT_MODEL_IMAGES,
  LENGTH_OPTIONS,
  NECKLINE_OPTIONS,
  SLEEVE_OPTIONS,
  STANDARD_SIZES,
} from '../data/atelierData';
import { calculateDesignEstimate, generateCoutureDesign } from '../services/aiStudioService';
import type {
  DressLength,
  EmbroideryType,
  FabricId,
  GarmentType,
  GeneratedDesignResult,
  NecklineType,
  SleeveType,
} from '../types/atelier';

const PROMPT_SUGGESTIONS = [
  'Deep maroon georgette Anarkali with antique gold zardozi border and full fitted sleeves',
  'Champagne mulberry silk evening gown with soft cowl neckline and floor-sweeping train',
  'Midnight blue silk cape top with pleated ivory fusion skirt for an autumn gala',
  'Emerald velvet midi dress with sweetheart neckline and subtle tonal couture piping',
];

export function AIStudioPage() {
  const { designDraft, updateDesignDraft, resetDesignDraft, saveDesign, addToCart, showToast } = useAtelier();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<GeneratedDesignResult | null>(null);
  const [previewMode, setPreviewMode] = useState<'lookbook' | '3d'>('lookbook');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const estimate = useMemo(() => calculateDesignEstimate(designDraft), [designDraft]);
  const selectedFabric = FABRICS.find((f) => f.id === designDraft.fabricId) ?? FABRICS[0];
  const modelImage = GARMENT_MODEL_IMAGES[designDraft.garmentType];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a valid image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Reference image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateDesignDraft({
        referenceImageDataUrl: String(reader.result),
        referenceFileName: file.name,
      });
      showToast('Reference image attached to your design brief.');
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const result = await generateCoutureDesign(designDraft);
      setGeneratedResult(result);
      showToast('Atelier couture specification generated with Gemini AI.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Studio server.';
      setGenerateError(msg);
      showToast(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveDesign = () => {
    const name =
      designDraft.title.trim() ||
      `${designDraft.primaryColor.name} ${GARMENT_LABELS[designDraft.garmentType].label}`;
    saveDesign({
      id: `SAV-${Math.floor(100 + Math.random() * 900)}`,
      name,
      createdAt: new Date().toISOString(),
      spec: { ...designDraft, title: name },
      estimatedPrice: estimate.total,
    });
  };

  const handleAddCustomToBag = () => {
    addToCart({
      kind: 'custom',
      name: designDraft.title || `${designDraft.primaryColor.name} ${GARMENT_LABELS[designDraft.garmentType].label}`,
      subtitle: `AI Studio Commission · ${selectedFabric.name}`,
      image: modelImage,
      garmentType: designDraft.garmentType,
      color: designDraft.primaryColor,
      sizeLabel:
        designDraft.sizeMode === 'custom'
          ? `Custom Fit (${designDraft.measurements.bust}/${designDraft.measurements.waist}/${designDraft.measurements.hip} ${designDraft.measurements.unit})`
          : `${designDraft.standardSize} (Standard)`,
      fabricName: selectedFabric.name,
      unitPrice: estimate.total,
      quantity: 1,
      customSpec: { ...designDraft },
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 md:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            AI Fashion Design Studio · Live Gemini Engine
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
            Describe your dream garment.
          </h1>
          <p className="mt-2 text-sm text-[#6E625B] max-w-2xl">
            Combine natural-language design prompts and reference imagery with live Gemini couture analysis, INR tailoring estimates, and interactive 3D garment previews.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={resetDesignDraft}
            className="px-4 py-2 border border-[#E6DDD1] bg-[#FDFBF8] text-xs font-medium text-[#6E625B] hover:text-[#2A2220] flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Draft
          </button>
          <Link
            to="/customize"
            className="px-4 py-2 border border-[#2A2220] text-xs font-medium text-[#2A2220] hover:bg-[#2A2220] hover:text-[#FAF7F2] flex items-center gap-1.5"
          >
            <Ruler className="w-3.5 h-3.5" />
            Fit & Tailoring
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8 items-start">
        {/* Left: Design Controls Workbench */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-medium">01. Concept & Inspiration</h2>
              <span className="text-xs text-[#6E625B]">Text + Reference Image</span>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" htmlFor="design-title">
                Design Title
              </label>
              <input
                id="design-title"
                type="text"
                value={designDraft.title}
                onChange={(e) => updateDesignDraft({ title: e.target.value })}
                placeholder="e.g., Autumn Reception Maroon Anarkali"
                className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#752230]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" htmlFor="design-prompt">
                Describe Your Dress Vision
              </label>
              <textarea
                id="design-prompt"
                rows={3}
                value={designDraft.prompt}
                onChange={(e) => updateDesignDraft({ prompt: e.target.value })}
                placeholder="Describe silhouette, mood, movement, neckline, sleeve proportions, and occasion..."
                className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#752230]"
              />
              <div className="mt-2.5 flex flex-wrap gap-2">
                {PROMPT_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateDesignDraft({ prompt: s })}
                    className="text-left text-[11px] text-[#6E625B] hover:text-[#752230] underline underline-offset-2"
                  >
                    + “{s.slice(0, 44)}...”
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium mb-2">Reference Sketch or Mood Image (Optional)</span>
              {designDraft.referenceImageDataUrl ? (
                <div className="flex items-center gap-4 p-3 border border-[#E6DDD1] bg-[#FAF7F2]">
                  <img
                    src={designDraft.referenceImageDataUrl}
                    alt="Uploaded design reference"
                    className="w-16 h-20 object-cover border border-[#E6DDD1]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{designDraft.referenceFileName || 'Reference image'}</p>
                    <p className="text-[11px] text-[#6E625B] mt-0.5">Attached to studio prompt</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateDesignDraft({ referenceImageDataUrl: undefined, referenceFileName: undefined })}
                    className="p-1.5 text-[#6E625B] hover:text-[#752230]"
                    aria-label="Remove reference image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-3 p-5 border border-dashed border-[#C7B8A6] bg-[#FAF7F2] cursor-pointer hover:border-[#752230] transition-colors">
                  <Upload className="w-4 h-4 text-[#752230]" />
                  <span className="text-xs text-[#6E625B]">
                    Upload inspiration photo or hand sketch (PNG, JPG up to 5 MB)
                  </span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}
              {uploadError && <p className="text-xs text-[#752230] mt-1.5">{uploadError}</p>}
            </div>
          </section>

          <section className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-6">
            <h2 className="font-editorial text-2xl font-medium">02. Silhouette & Fabric</h2>

            <div>
              <span className="block text-xs font-medium mb-2.5">Clothing Type</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {(Object.keys(GARMENT_LABELS) as GarmentType[]).map((type) => {
                  const info = GARMENT_LABELS[type];
                  const active = designDraft.garmentType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => updateDesignDraft({ garmentType: type })}
                      className={`p-3 text-left border transition-colors ${
                        active
                          ? 'bg-[#2A2220] text-[#FAF7F2] border-[#2A2220]'
                          : 'bg-[#FAF7F2] text-[#2A2220] border-[#E6DDD1] hover:border-[#2A2220]'
                      }`}
                    >
                      <div className="text-xs font-medium">{info.label}</div>
                      <div className={`text-[11px] mt-0.5 tabular-nums ${active ? 'text-[#D6CEC2]' : 'text-[#6E625B]'}`}>
                        From {formatINR(info.basePrice)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium mb-2.5">Textile Selection</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FABRICS.map((fab) => {
                  const active = designDraft.fabricId === fab.id;
                  return (
                    <button
                      key={fab.id}
                      type="button"
                      onClick={() => updateDesignDraft({ fabricId: fab.id })}
                      className={`p-3.5 text-left border transition-colors ${
                        active
                          ? 'border-[#752230] bg-[#F3E8EA]/50'
                          : 'border-[#E6DDD1] bg-[#FAF7F2] hover:border-[#2A2220]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>{fab.name}</span>
                        <span className="tabular-nums text-[#752230]">+{formatINR(fab.priceAdder)}</span>
                      </div>
                      <p className="text-[11px] text-[#6E625B] mt-1">{fab.drapeNote}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-medium">
                  Primary Color: <span className="font-normal text-[#6E625B]">{designDraft.primaryColor.name}</span>
                </span>
                <label className="flex items-center gap-2 text-xs text-[#6E625B] cursor-pointer">
                  <span>Custom Hue</span>
                  <input
                    type="color"
                    value={designDraft.primaryColor.hex}
                    onChange={(e) =>
                      updateDesignDraft({
                        primaryColor: {
                          name: `Custom ${e.target.value.toUpperCase()}`,
                          hex: e.target.value,
                          family: 'jewel',
                        },
                      })
                    }
                    className="w-6 h-6 border border-[#E6DDD1] cursor-pointer bg-transparent p-0"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {ATELIER_COLORS.map((color) => {
                  const active = designDraft.primaryColor.name === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      title={color.name}
                      onClick={() => updateDesignDraft({ primaryColor: color })}
                      aria-label={`Select ${color.name}`}
                      className={`w-7 h-7 rounded-full border transition-transform ${
                        active ? 'ring-2 ring-offset-2 ring-[#752230] scale-110' : 'border-[#2A2220]/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </section>

          <section className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-6">
            <h2 className="font-editorial text-2xl font-medium">03. Neckline, Sleeves, Length & Trim</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-medium mb-2" htmlFor="sel-neck">Neckline</label>
                <select
                  id="sel-neck"
                  value={designDraft.neckline}
                  onChange={(e) => updateDesignDraft({ neckline: e.target.value as NecklineType })}
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-xs"
                >
                  {NECKLINE_OPTIONS.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label} {n.priceAdder ? `(+${formatINR(n.priceAdder)})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-2" htmlFor="sel-sleeve">Sleeve Style</label>
                <select
                  id="sel-sleeve"
                  value={designDraft.sleeve}
                  onChange={(e) => updateDesignDraft({ sleeve: e.target.value as SleeveType })}
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-xs"
                >
                  {SLEEVE_OPTIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} {s.priceAdder ? `(+${formatINR(s.priceAdder)})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-2" htmlFor="sel-length">Dress Length</label>
                <select
                  id="sel-length"
                  value={designDraft.length}
                  onChange={(e) => updateDesignDraft({ length: e.target.value as DressLength })}
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-xs"
                >
                  {LENGTH_OPTIONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label} {l.priceAdder !== 0 ? `(${l.priceAdder > 0 ? '+' : '-'}${formatINR(Math.abs(l.priceAdder))})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium mb-2.5">Embroidery & Surface Patterns</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {EMBROIDERY_OPTIONS.map((emb) => {
                  const active = designDraft.embroidery === emb.id;
                  return (
                    <button
                      key={emb.id}
                      type="button"
                      onClick={() => updateDesignDraft({ embroidery: emb.id as EmbroideryType })}
                      className={`p-3 text-left border transition-colors ${
                        active ? 'border-[#752230] bg-[#F3E8EA]/50' : 'border-[#E6DDD1] bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>{emb.label}</span>
                        <span className="tabular-nums text-[#752230]">
                          {emb.priceAdder > 0 ? `+${formatINR(emb.priceAdder)}` : 'Included'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6E625B] mt-0.5">{emb.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Editorial Lookbook Portrait + Live 3D Form + Design Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
          <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#2A2220]">Studio Preview</span>
              <div className="flex items-center gap-1 p-0.5 bg-[#F2ECE3] border border-[#E6DDD1]">
                <button
                  type="button"
                  onClick={() => setPreviewMode('lookbook')}
                  className={`px-3 py-1 text-xs font-medium transition-colors flex items-center gap-1 ${
                    previewMode === 'lookbook' ? 'bg-[#2A2220] text-[#FAF7F2]' : 'text-[#6E625B]'
                  }`}
                >
                  <Camera className="w-3 h-3" />
                  Editorial Model
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('3d')}
                  className={`px-3 py-1 text-xs font-medium transition-colors flex items-center gap-1 ${
                    previewMode === '3d' ? 'bg-[#2A2220] text-[#FAF7F2]' : 'text-[#6E625B]'
                  }`}
                >
                  <Box className="w-3 h-3" />
                  Live 3D Form
                </button>
              </div>
            </div>

            {previewMode === 'lookbook' ? (
              <div className="relative h-[460px] border border-[#E6DDD1] overflow-hidden bg-[#F2ECE3]">
                <SafeImage
                  src={modelImage}
                  alt={GARMENT_LABELS[designDraft.garmentType].label}
                  className="w-full h-full object-cover object-top"
                />
                <div
                  className="absolute inset-x-0 bottom-0 p-4 text-[#FAF7F2]"
                  style={{
                    background: 'linear-gradient(to top, rgba(28,26,26,0.86) 0%, rgba(28,26,26,0.4) 65%, transparent 100%)',
                  }}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/70 shrink-0"
                      style={{ backgroundColor: designDraft.primaryColor.hex }}
                    />
                    <span>
                      {GARMENT_LABELS[designDraft.garmentType].label} · {designDraft.primaryColor.name} · {selectedFabric.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#E6DDD1] mt-1">
                    Silhouette lookbook reference · Switch to Live 3D Form to inspect custom color & trim in 360°
                  </p>
                </div>
              </div>
            ) : (
              <ThreeGarmentViewer
                garmentType={designDraft.garmentType}
                fabricId={designDraft.fabricId}
                primaryColor={designDraft.primaryColor}
                neckline={designDraft.neckline}
                sleeve={designDraft.sleeve}
                length={designDraft.length}
                embroidery={designDraft.embroidery}
                onChangeColor={(c) => updateDesignDraft({ primaryColor: c })}
                onChangeFabric={(f) => updateDesignDraft({ fabricId: f })}
                onChangeGarment={(g) => updateDesignDraft({ garmentType: g })}
                onChangeEmbroidery={(em) => updateDesignDraft({ embroidery: em })}
                compact
              />
            )}
          </div>

          {generateError && (
            <div className="bg-[#F3E8EA] text-[#752230] p-4 border border-[#752230]/30 text-xs leading-relaxed">
              {generateError}
            </div>
          )}

          {generatedResult && (
            <div className="bg-[#2A2220] text-[#FAF7F2] p-5 border border-[#B68D40]/40 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#E5C98B] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  AI Specification Ready · {generatedResult.suggestedTitle || generatedResult.id}
                </span>
                <span className="text-[#D6CEC2] tabular-nums">{generatedResult.fabricMeters}m textile</span>
              </div>
              <p className="text-sm leading-relaxed text-[#FAF7F2]">{generatedResult.atelierNotes}</p>
              {generatedResult.stylingNotes && (
                <p className="text-xs text-[#E5C98B]/90">{generatedResult.stylingNotes}</p>
              )}
              {generatedResult.craftSteps && generatedResult.craftSteps.length > 0 && (
                <ul className="space-y-1 text-xs text-[#D6CEC2] border-t border-[#FAF7F2]/15 pt-2.5">
                  {generatedResult.craftSteps.map((step) => (
                    <li key={step}>• {step}</li>
                  ))}
                </ul>
              )}
              {generatedResult.recommendedSpec && (
                <button
                  type="button"
                  onClick={() => {
                    updateDesignDraft({
                      ...generatedResult.recommendedSpec,
                      title: generatedResult.suggestedTitle || designDraft.title,
                    });
                    showToast('Applied Gemini AI tailoring recommendations to your 3D garment.');
                  }}
                  className="mt-1 w-full py-2 border border-[#E5C98B]/60 text-[#E5C98B] text-xs font-medium hover:bg-[#E5C98B]/10 transition-colors"
                >
                  Apply AI Silhouette & Fabric Recommendations
                </button>
              )}
            </div>
          )}

          <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#E6DDD1] pb-3">
              <h3 className="font-editorial text-2xl font-medium">Design Summary</h3>
              <span className="text-xl font-semibold tabular-nums">{formatINR(estimate.total)}</span>
            </div>

            <div className="space-y-2 text-xs">
              {estimate.breakdown.map((row) => (
                <div key={row.label} className="flex items-center justify-between text-[#6E625B]">
                  <span>{row.label}</span>
                  <span className="tabular-nums text-[#2A2220]">
                    {row.amount >= 0 ? formatINR(row.amount) : `-${formatINR(Math.abs(row.amount))}`}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#E6DDD1]/70 flex items-center justify-between text-[#6E625B]">
                <span>Estimated Tailoring Lead Time</span>
                <span className="text-[#2A2220] tabular-nums">{estimate.estimatedWeeks} weeks · {estimate.fabricMeters}m fabric</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="col-span-2 py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Drafting Atelier Specification...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Design
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSaveDesign}
                className="py-2.5 border border-[#E6DDD1] bg-[#FAF7F2] text-xs font-medium text-[#2A2220] hover:border-[#2A2220] flex items-center justify-center gap-1.5"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Save Design
              </button>

              <button
                type="button"
                onClick={handleAddCustomToBag}
                className="py-2.5 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium hover:bg-[#752230] transition-colors flex items-center justify-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Commission ({formatINR(estimate.total)})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CustomizePage() {
  const { designDraft, updateDesignDraft, addToCart } = useAtelier();
  const estimate = useMemo(() => calculateDesignEstimate(designDraft), [designDraft]);
  const fabric = FABRICS.find((f) => f.id === designDraft.fabricId) ?? FABRICS[0];
  const modelImage = GARMENT_MODEL_IMAGES[designDraft.garmentType];

  const updateMeasurement = (key: keyof typeof designDraft.measurements, val: string) => {
    updateDesignDraft({
      measurements: {
        ...designDraft.measurements,
        [key]: val,
      },
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-2">
            Bespoke Tailoring Workbench
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
            Dress Customization & Fit Calibration
          </h1>
        </div>
        <div className="flex gap-2.5">
          <Link to="/studio" className="px-4 py-2 border border-[#E6DDD1] bg-[#FDFBF8] text-xs font-medium">
            ← Back to AI Studio
          </Link>
          <Link to="/preview-3d" className="px-4 py-2 bg-[#2A2220] text-[#FAF7F2] text-xs font-medium">
            Inspect in 3D →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-medium">Sizing & Pattern Grading</h2>
              <div className="flex gap-1 p-1 bg-[#F2ECE3] border border-[#E6DDD1]">
                {(['standard', 'custom'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateDesignDraft({ sizeMode: mode })}
                    className={`px-3 py-1 text-xs font-medium capitalize ${
                      designDraft.sizeMode === mode ? 'bg-[#2A2220] text-[#FAF7F2]' : 'text-[#6E625B]'
                    }`}
                  >
                    {mode === 'standard' ? 'Standard Size' : 'Custom Measurements (+₹350)'}
                  </button>
                ))}
              </div>
            </div>

            {designDraft.sizeMode === 'standard' ? (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {STANDARD_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updateDesignDraft({ standardSize: sz })}
                    className={`py-3 border text-xs font-medium ${
                      designDraft.standardSize === sz
                        ? 'bg-[#752230] text-[#FAF7F2] border-[#752230]'
                        : 'bg-[#FAF7F2] text-[#2A2220] border-[#E6DDD1]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#6E625B]">Enter exact body measurements</span>
                  <div className="flex gap-1 bg-[#F2ECE3] p-0.5 border border-[#E6DDD1]">
                    {(['in', 'cm'] as const).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => updateMeasurement('unit', unit)}
                        className={`px-2.5 py-1 text-xs ${
                          designDraft.measurements.unit === unit ? 'bg-[#2A2220] text-[#FAF7F2]' : 'text-[#6E625B]'
                        }`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {(
                    [
                      ['bust', 'Bust'],
                      ['waist', 'Waist'],
                      ['hip', 'Hip'],
                      ['shoulder', 'Shoulder'],
                      ['sleeveLength', 'Sleeve Length'],
                      ['dressLength', 'Dress Length'],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <label className="block text-xs text-[#6E625B] mb-1">
                        {label} ({designDraft.measurements.unit})
                      </label>
                      <input
                        type="text"
                        value={designDraft.measurements[field]}
                        onChange={(e) => updateMeasurement(field, e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#752230]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
            <h2 className="font-editorial text-2xl font-medium">Interior Construction & Finishing</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-2">Interior Lining</label>
                <select
                  value={designDraft.liningPreference}
                  onChange={(e) =>
                    updateDesignDraft({ liningPreference: e.target.value as typeof designDraft.liningPreference })
                  }
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-xs"
                >
                  <option value="breathable-silk">Pure Silk Habotai (+₹299)</option>
                  <option value="structured-satin">Structured Satin (+₹199)</option>
                  <option value="cotton-mulmul">Breathable Cotton Mulmul (Included)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-2">Closure Hardware</label>
                <select
                  value={designDraft.closureType}
                  onChange={(e) =>
                    updateDesignDraft({ closureType: e.target.value as typeof designDraft.closureType })
                  }
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2.5 text-xs"
                >
                  <option value="concealed-zip">Concealed YKK Couture Zipper</option>
                  <option value="silk-buttons">Hand-Wrapped Silk Loop Buttons</option>
                  <option value="corset-tie">Adjustable Silk Ribbon Lace-Up</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Hem Height Fine-Tuning ({designDraft.hemAdjustmentInches > 0 ? '+' : ''}
                  {designDraft.hemAdjustmentInches} in)
                </label>
                <input
                  type="range"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={designDraft.hemAdjustmentInches}
                  onChange={(e) => updateDesignDraft({ hemAdjustmentInches: Number(e.target.value) })}
                  className="w-full accent-[#752230]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Interior Monogram (+₹199 if added)</label>
                <input
                  type="text"
                  maxLength={6}
                  value={designDraft.monogram}
                  onChange={(e) => updateDesignDraft({ monogram: e.target.value.toUpperCase() })}
                  placeholder="Initials (e.g. A.K.)"
                  className="w-full bg-[#FAF7F2] border border-[#E6DDD1] px-3 py-2 text-xs uppercase tracking-widest"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
          <div className="aspect-[3/4] border border-[#E6DDD1] overflow-hidden bg-[#F2ECE3] relative">
            <SafeImage
              src={modelImage}
              alt={GARMENT_LABELS[designDraft.garmentType].label}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute bottom-3 left-3 right-3 bg-[#FDFBF8]/92 border border-[#E6DDD1] px-3.5 py-2 flex items-center gap-2.5 text-xs">
              <span
                className="w-3.5 h-3.5 rounded-full border border-[#2A2220]/30 shrink-0"
                style={{ backgroundColor: designDraft.primaryColor.hex }}
              />
              <span className="truncate font-medium">
                {GARMENT_LABELS[designDraft.garmentType].label} · {designDraft.primaryColor.name}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs border-t border-[#E6DDD1] pt-4">
            <div className="flex justify-between">
              <span className="text-[#6E625B]">Garment</span>
              <span className="font-medium">{GARMENT_LABELS[designDraft.garmentType].label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E625B]">Textile & Shade</span>
              <span className="font-medium">{fabric.name} · {designDraft.primaryColor.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E625B]">Tailoring Total</span>
              <span className="font-semibold text-base tabular-nums">{formatINR(estimate.total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              addToCart({
                kind: 'custom',
                name: designDraft.title || `Custom ${GARMENT_LABELS[designDraft.garmentType].label}`,
                subtitle: `${designDraft.primaryColor.name} · ${fabric.name}`,
                image: modelImage,
                garmentType: designDraft.garmentType,
                color: designDraft.primaryColor,
                sizeLabel:
                  designDraft.sizeMode === 'custom'
                    ? `Custom (${designDraft.measurements.bust}/${designDraft.measurements.waist}/${designDraft.measurements.hip} ${designDraft.measurements.unit})`
                    : `${designDraft.standardSize} (Standard)`,
                fabricName: fabric.name,
                unitPrice: estimate.total,
                quantity: 1,
                customSpec: { ...designDraft },
              })
            }
            className="w-full py-3.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors"
          >
            Add Customized Garment to Bag — {formatINR(estimate.total)}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Preview3DPage() {
  const { designDraft, updateDesignDraft, addToCart } = useAtelier();
  const estimate = useMemo(() => calculateDesignEstimate(designDraft), [designDraft]);
  const fabric = FABRICS.find((f) => f.id === designDraft.fabricId) ?? FABRICS[0];

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 md:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-1.5">
            Real-Time WebGL Couture Form
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">
            Interactive 3D Garment Preview
          </h1>
          <p className="mt-1.5 text-sm text-[#6E625B]">
            Inspect 360° silhouette proportions, front & back views, textile sheen, and color finishes before commissioning.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/studio"
            className="px-4 py-2.5 border border-[#E6DDD1] bg-[#FDFBF8] text-xs font-medium text-[#2A2220] hover:border-[#2A2220]"
          >
            Edit in AI Studio
          </Link>
          <button
            type="button"
            onClick={() =>
              addToCart({
                kind: 'custom',
                name: designDraft.title || `3D Configured ${GARMENT_LABELS[designDraft.garmentType].label}`,
                subtitle: `${designDraft.primaryColor.name} · ${fabric.name}`,
                image: GARMENT_MODEL_IMAGES[designDraft.garmentType],
                garmentType: designDraft.garmentType,
                color: designDraft.primaryColor,
                sizeLabel:
                  designDraft.sizeMode === 'custom' ? 'Custom Measurements' : `${designDraft.standardSize} (Standard)`,
                fabricName: fabric.name,
                unitPrice: estimate.total,
                quantity: 1,
                customSpec: { ...designDraft },
              })
            }
            className="px-5 py-2.5 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925] transition-colors tabular-nums"
          >
            Commission This Look — {formatINR(estimate.total)}
          </button>
        </div>
      </div>

      <div className="mt-6">
        <ThreeGarmentViewer
          garmentType={designDraft.garmentType}
          fabricId={designDraft.fabricId}
          primaryColor={designDraft.primaryColor}
          neckline={designDraft.neckline}
          sleeve={designDraft.sleeve}
          length={designDraft.length}
          embroidery={designDraft.embroidery}
          onChangeColor={(c) => updateDesignDraft({ primaryColor: c })}
          onChangeFabric={(f) => updateDesignDraft({ fabricId: f })}
          onChangeGarment={(g) => updateDesignDraft({ garmentType: g })}
          onChangeEmbroidery={(em) => updateDesignDraft({ embroidery: em })}
        />
      </div>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-4">
          <span className="text-xs text-[#6E625B]">Neckline</span>
          <select
            value={designDraft.neckline}
            onChange={(e) => updateDesignDraft({ neckline: e.target.value as NecklineType })}
            className="mt-1.5 w-full bg-[#FAF7F2] border border-[#E6DDD1] px-2.5 py-1.5 text-xs font-medium"
          >
            {NECKLINE_OPTIONS.map((n) => (
              <option key={n.id} value={n.id}>{n.label}</option>
            ))}
          </select>
        </div>
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-4">
          <span className="text-xs text-[#6E625B]">Sleeve Cut</span>
          <select
            value={designDraft.sleeve}
            onChange={(e) => updateDesignDraft({ sleeve: e.target.value as SleeveType })}
            className="mt-1.5 w-full bg-[#FAF7F2] border border-[#E6DDD1] px-2.5 py-1.5 text-xs font-medium"
          >
            {SLEEVE_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-4">
          <span className="text-xs text-[#6E625B]">Hem Length</span>
          <select
            value={designDraft.length}
            onChange={(e) => updateDesignDraft({ length: e.target.value as DressLength })}
            className="mt-1.5 w-full bg-[#FAF7F2] border border-[#E6DDD1] px-2.5 py-1.5 text-xs font-medium"
          >
            {LENGTH_OPTIONS.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </div>
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-4 flex flex-col justify-between">
          <span className="text-xs text-[#6E625B]">Estimated Tailoring</span>
          <div className="mt-1 text-lg font-semibold tabular-nums">{formatINR(estimate.total)} · {estimate.estimatedWeeks} wks</div>
        </div>
      </div>
    </div>
  );
}

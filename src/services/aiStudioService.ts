import {
  EMBROIDERY_OPTIONS,
  FABRICS,
  GARMENT_LABELS,
  LENGTH_OPTIONS,
  NECKLINE_OPTIONS,
  SLEEVE_OPTIONS,
} from '../data/atelierData';
import type { DesignSpec, GeneratedDesignResult } from '../types/atelier';

export function calculateDesignEstimate(spec: DesignSpec) {
  const garment = GARMENT_LABELS[spec.garmentType];
  const fabric = FABRICS.find((f) => f.id === spec.fabricId) ?? FABRICS[0];
  const neckline = NECKLINE_OPTIONS.find((n) => n.id === spec.neckline) ?? NECKLINE_OPTIONS[0];
  const sleeve = SLEEVE_OPTIONS.find((s) => s.id === spec.sleeve) ?? SLEEVE_OPTIONS[0];
  const length = LENGTH_OPTIONS.find((l) => l.id === spec.length) ?? LENGTH_OPTIONS[0];
  const embroidery = EMBROIDERY_OPTIONS.find((e) => e.id === spec.embroidery) ?? EMBROIDERY_OPTIONS[0];

  const customFitAdder = spec.sizeMode === 'custom' ? 350 : 0;
  const monogramAdder = spec.monogram.trim().length > 0 ? 199 : 0;
  const liningAdder =
    spec.liningPreference === 'breathable-silk' ? 299 : spec.liningPreference === 'structured-satin' ? 199 : 0;

  const breakdown = [
    { label: `${garment.label} Base Pattern`, amount: garment.basePrice },
    { label: fabric.name, amount: fabric.priceAdder },
    { label: `${embroidery.label} Craft`, amount: embroidery.priceAdder },
    { label: `${neckline.label} & ${sleeve.label}`, amount: neckline.priceAdder + sleeve.priceAdder },
    { label: `${length.label} Cut`, amount: length.priceAdder },
    ...(customFitAdder ? [{ label: 'Bespoke Pattern Grading (Custom Fit)', amount: customFitAdder }] : []),
    ...(liningAdder ? [{ label: 'Silk / Satin Lining Upgrade', amount: liningAdder }] : []),
    ...(monogramAdder ? [{ label: 'Hand-Embroidered Monogram', amount: monogramAdder }] : []),
  ].filter((row) => row.amount !== 0);

  const total = Math.max(
    1499,
    breakdown.reduce((sum, item) => sum + item.amount, 0),
  );

  const lengthMeters =
    spec.length === 'train' ? 5.8 : spec.length === 'floor' ? 4.6 : spec.length === 'ankle' ? 3.8 : spec.length === 'midi' ? 3.2 : 2.5;
  const sleeveMeters = spec.sleeve === 'cape-drape' ? 1.4 : spec.sleeve === 'full-fitted' || spec.sleeve === 'bell-flare' ? 0.9 : 0.3;
  const fabricMeters = Number((lengthMeters + sleeveMeters).toFixed(1));

  const estimatedWeeks = spec.embroidery === 'zardozi-gold' || spec.embroidery === 'geometric-sequin' ? 3 : 2;

  return {
    total,
    fabricMeters,
    estimatedWeeks,
    breakdown,
  };
}

/**
 * Full-stack Gemini API client adapter.
 * Calls the Express server route `/api/studio/generate` which invokes `@google/genai` server-side.
 */
export async function generateCoutureDesign(spec: DesignSpec): Promise<GeneratedDesignResult> {
  const response = await fetch('/api/studio/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: spec.title,
      prompt: spec.prompt,
      garmentType: spec.garmentType,
      fabricId: spec.fabricId,
      primaryColorName: spec.primaryColor.name,
      primaryColorHex: spec.primaryColor.hex,
      neckline: spec.neckline,
      sleeve: spec.sleeve,
      length: spec.length,
      embroidery: spec.embroidery,
      referenceImageDataUrl: spec.referenceImageDataUrl,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    suggestedTitle?: string;
    atelierNotes?: string;
    stylingNotes?: string;
    craftSteps?: string[];
    recommendedSpec?: GeneratedDesignResult['recommendedSpec'];
    modelUsed?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error || `Design generation failed (HTTP ${response.status}).`);
  }

  const nextSpec: DesignSpec = {
    ...spec,
    title: spec.title.trim() || payload.suggestedTitle || `${spec.primaryColor.name} Couture Look`,
  };
  const estimate = calculateDesignEstimate(nextSpec);

  return {
    id: `DES-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
    suggestedTitle: payload.suggestedTitle,
    spec: nextSpec,
    estimatedPrice: estimate.total,
    estimatedWeeks: estimate.estimatedWeeks,
    fabricMeters: estimate.fabricMeters,
    atelierNotes: payload.atelierNotes || 'Drafted bespoke couture specification.',
    stylingNotes: payload.stylingNotes,
    craftSteps: payload.craftSteps,
    recommendedSpec: payload.recommendedSpec,
    tailoringBreakdown: estimate.breakdown,
    modelUsed: payload.modelUsed || 'gemini-4-hydrogen',
    isPrototypeSimulation: false,
  };
}

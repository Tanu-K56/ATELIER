import React, { useState } from 'react';
import { Scissors } from 'lucide-react';
import type { DressLength, EmbroideryType, GarmentType, NecklineType, SleeveType } from '../types/atelier';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackColor?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'ATELIER',
  fallbackColor = '#6b1d2a',
}: SafeImageProps) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFE9DF] text-[#2A2220] p-6 text-center ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 30% 20%, ${fallbackColor}18, transparent 60%)`,
        }}
      >
        <Scissors className="w-6 h-6 text-[#752230] mb-2" strokeWidth={1.25} />
        <span className="font-editorial text-lg text-[#2A2220]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}

interface GarmentIllustrationProps {
  garmentType: GarmentType;
  colorHex?: string;
  accentHex?: string;
  neckline?: NecklineType;
  sleeve?: SleeveType;
  length?: DressLength;
  embroidery?: EmbroideryType;
  className?: string;
  showGrid?: boolean;
}

export function GarmentIllustration({
  garmentType,
  colorHex = '#6b1d2a',
  accentHex = '#c29944',
  neckline = 'boat-neck',
  sleeve = 'full-fitted',
  length = 'floor',
  embroidery = 'zardozi-gold',
  className = '',
  showGrid = false,
}: GarmentIllustrationProps) {
  const hemY =
    length === 'mini' ? 255 : length === 'midi' ? 295 : length === 'ankle' ? 325 : length === 'train' ? 368 : 348;

  const skirtWidth =
    garmentType === 'anarkali'
      ? 112
      : garmentType === 'cape-fusion'
        ? 98
        : garmentType === 'cocktail-midi'
          ? 84
          : garmentType === 'kurti-set'
            ? 56
            : 68;

  const necklinePath =
    neckline === 'v-neck'
      ? 'M122 86 L140 120 L158 86'
      : neckline === 'sweetheart'
        ? 'M120 90 Q130 82 140 94 Q150 82 160 90'
        : neckline === 'mandarin'
          ? 'M126 76 L154 76 L156 88 L124 88 Z'
          : neckline === 'halter'
            ? 'M128 76 L120 105 L160 105 L152 76'
            : neckline === 'cowl'
              ? 'M118 86 Q140 112 162 86'
              : 'M116 86 Q140 96 164 86';

  const hasGoldTrim = embroidery === 'zardozi-gold' || embroidery === 'geometric-sequin';
  const hasFloral = embroidery === 'floral-resham';
  const trimColor = hasGoldTrim ? accentHex : embroidery === 'tonal-piping' ? '#f5efe6' : 'transparent';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#F2ECE3] ${className}`}
      style={{
        backgroundImage: showGrid
          ? 'linear-gradient(to right, rgba(117,34,48,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(117,34,48,0.05) 1px, transparent 1px)'
          : `radial-gradient(circle at 50% 30%, ${colorHex}14, transparent 70%)`,
        backgroundSize: showGrid ? '24px 24px' : undefined,
      }}
    >
      <svg
        viewBox="0 0 280 390"
        className="w-full h-full max-h-full select-none"
        role="img"
        aria-label={`${garmentType} couture silhouette sketch`}
      >
        <defs>
          <linearGradient id={`silk-${garmentType}-${colorHex.replace('#', '')}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colorHex} stopOpacity="0.96" />
            <stop offset="52%" stopColor={colorHex} stopOpacity="0.82" />
            <stop offset="100%" stopColor={colorHex} stopOpacity="0.98" />
          </linearGradient>
        </defs>

        {/* Subtle Dressmaker Form Neck & Stand */}
        <line x1="140" y1="24" x2="140" y2="375" stroke="#B7A99B" strokeWidth="1.2" strokeDasharray="3 4" />
        <ellipse cx="140" cy="376" rx="46" ry="5" fill="#DDD2C4" />
        <rect x="133" y="42" width="14" height="36" rx="6" fill="#DDD2C4" />
        <circle cx="140" cy="38" r="5" fill="#B68D40" />

        {/* Cape Drape if selected */}
        {(sleeve === 'cape-drape' || garmentType === 'cape-fusion') && (
          <path
            d={`M114 82 C85 95, 68 180, 62 245 L118 228 L162 228 L218 245 C212 180, 195 95, 166 82 Z`}
            fill={colorHex}
            fillOpacity="0.34"
            stroke={colorHex}
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        )}

        {/* Sleeves */}
        {sleeve !== 'sleeveless' && sleeve !== 'cape-drape' && (
          <g fill={colorHex} fillOpacity="0.88" stroke="#2A2220" strokeOpacity="0.22" strokeWidth="0.9">
            {sleeve === 'cap' && (
              <>
                <path d="M116 86 Q100 94 102 112 L114 110 Z" />
                <path d="M164 86 Q180 94 178 112 L166 110 Z" />
              </>
            )}
            {sleeve === 'elbow' && (
              <>
                <path d="M116 86 L96 144 L108 148 L118 110 Z" />
                <path d="M164 86 L184 144 L172 148 L162 110 Z" />
              </>
            )}
            {sleeve === 'full-fitted' && (
              <>
                <path d="M116 86 L86 196 L97 199 L118 112 Z" />
                <path d="M164 86 L194 196 L183 199 L162 112 Z" />
              </>
            )}
            {sleeve === 'bell-flare' && (
              <>
                <path d="M116 86 L94 155 L74 196 L102 198 L118 112 Z" />
                <path d="M164 86 L186 155 L206 196 L178 198 L162 112 Z" />
              </>
            )}
          </g>
        )}

        {/* Skirt / Lower Silhouette */}
        {garmentType === 'kurti-set' ? (
          <g>
            {/* Trousers */}
            <path d="M116 170 L108 344 L134 344 L140 218 L146 344 L172 344 L164 170 Z" fill="#EFE8DC" stroke="#2A2220" strokeOpacity="0.25" strokeWidth="0.9" />
            {/* Tunic */}
            <path
              d={`M114 156 L102 278 L178 278 L166 156 Z`}
              fill={`url(#silk-${garmentType}-${colorHex.replace('#', '')})`}
              stroke="#2A2220"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          </g>
        ) : (
          <path
            d={`M114 156 Q96 ${hemY * 0.72} ${140 - skirtWidth} ${hemY} Q140 ${hemY + 12} ${140 + skirtWidth} ${hemY} Q184 ${hemY * 0.72} 166 156 Z`}
            fill={`url(#silk-${garmentType}-${colorHex.replace('#', '')})`}
            stroke="#2A2220"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        )}

        {/* Pleat lines */}
        {garmentType !== 'kurti-set' && (
          <g stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.9">
            <line x1="126" y1="160" x2={140 - skirtWidth * 0.62} y2={hemY - 4} />
            <line x1="134" y1="160" x2={140 - skirtWidth * 0.28} y2={hemY} />
            <line x1="140" y1="160" x2="140" y2={hemY + 4} />
            <line x1="146" y1="160" x2={140 + skirtWidth * 0.28} y2={hemY} />
            <line x1="154" y1="160" x2={140 + skirtWidth * 0.62} y2={hemY - 4} />
          </g>
        )}

        {/* Saree Pallu Drape */}
        {garmentType === 'saree-gown' && (
          <path
            d="M116 86 Q142 152 174 224 L152 240 Q124 168 106 94 Z"
            fill={colorHex}
            stroke={accentHex}
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
        )}

        {/* Bodice */}
        <path
          d="M116 84 L164 84 L166 156 L114 156 Z"
          fill={`url(#silk-${garmentType}-${colorHex.replace('#', '')})`}
          stroke="#2A2220"
          strokeOpacity="0.28"
          strokeWidth="1"
        />

        {/* Neckline cutout / detail */}
        <path d={necklinePath} fill="#F2ECE3" stroke={trimColor !== 'transparent' ? trimColor : '#2A2220'} strokeOpacity={trimColor !== 'transparent' ? 0.9 : 0.3} strokeWidth="1.6" />

        {/* Waistband & Embroidery Border */}
        <path d="M114 154 Q140 160 166 154" fill="none" stroke={trimColor !== 'transparent' ? trimColor : '#2A2220'} strokeOpacity={trimColor !== 'transparent' ? 0.9 : 0.35} strokeWidth="2.4" />

        {embroidery !== 'none' && garmentType !== 'kurti-set' && (
          <path
            d={`M${140 - skirtWidth + 4} ${hemY - 10} Q140 ${hemY + 2} ${140 + skirtWidth - 4} ${hemY - 10}`}
            fill="none"
            stroke={hasFloral ? '#EAD7C3' : trimColor}
            strokeWidth="3.2"
            strokeDasharray={embroidery === 'geometric-sequin' ? '3 3' : undefined}
            strokeOpacity="0.88"
          />
        )}

        {hasFloral && (
          <g fill="#EAD7C3" fillOpacity="0.8">
            <circle cx="132" cy="118" r="2" />
            <circle cx="148" cy="126" r="2" />
            <circle cx="138" cy="138" r="2.2" />
            <circle cx="122" cy="215" r="2.5" />
            <circle cx="158" cy="224" r="2.5" />
          </g>
        )}
      </svg>
    </div>
  );
}

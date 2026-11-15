import { CatSkin } from '../game/types';

interface CatPreviewSvgProps {
  skin: CatSkin;
  size?: number;
}

export function CatPreviewSvg({ skin, size = 76 }: CatPreviewSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-label={`${skin.name} preview`}
      className="shrink-0"
    >
      {/* Tail */}
      <path
        d="M 24 58 Q 10 54 14 40"
        fill="none"
        stroke={skin.bodyColor}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Paws */}
      <circle cx="32" cy="65" r="5" fill={skin.bellyColor} />
      <circle cx="48" cy="65" r="5" fill={skin.bellyColor} />
      {/* Torso */}
      <rect x="25" y="42" width="30" height="22" rx="10" fill={skin.bodyColor} />
      <ellipse cx="42" cy="54" rx="9" ry="7" fill={skin.bellyColor} />
      {/* Scarf */}
      <rect x="26" y="40" width="28" height="6" rx="2" fill={skin.scarfColor} />
      <polygon points="27,42 15,47 19,53 28,46" fill={skin.scarfColor} />
      {/* Head */}
      <circle cx="40" cy="30" r="15" fill={skin.bodyColor} />
      {/* Ears */}
      <polygon points="27,23 26,8 36,18" fill={skin.bodyColor} />
      <polygon points="44,18 54,8 53,23" fill={skin.bodyColor} />
      <polygon points="28,21 28,12 34,18" fill={skin.earInnerColor} />
      <polygon points="46,18 52,12 52,21" fill={skin.earInnerColor} />
      {/* Forehead stripes */}
      <rect x="37" y="16" width="2.5" height="5" rx="1" fill={skin.stripeColor} />
      <rect x="41.5" y="16" width="2.5" height="5" rx="1" fill={skin.stripeColor} />
      {/* Eyes */}
      <circle cx="35" cy="29" r="2.8" fill={skin.eyeColor} />
      <circle cx="46" cy="29" r="2.8" fill={skin.eyeColor} />
      <circle cx="34.2" cy="28" r="1" fill="#ffffff" />
      <circle cx="45.2" cy="28" r="1" fill="#ffffff" />
      {/* Nose */}
      <circle cx="41.5" cy="33.5" r="2" fill="#fb7185" />
      {/* Whiskers */}
      <line x1="48" y1="32" x2="57" y2="30.5" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.8" />
      <line x1="48" y1="34.5" x2="57" y2="35.5" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.8" />
    </svg>
  );
}

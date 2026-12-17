import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

interface DishArtworkProps {
  image: string;
  name: string;
  unavailable?: boolean;
  className?: string;
}

export const DishArtwork: React.FC<DishArtworkProps> = ({
  image,
  name,
  unavailable = false,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  const wrapperClass = `relative w-full aspect-[4/3] overflow-hidden bg-stone-100 ${
    unavailable ? 'grayscale-[45%] opacity-80' : ''
  } ${className}`;

  if (image === 'svg:naan') {
    return (
      <div className={`${wrapperClass} bg-[#F3EFE8] flex items-center justify-center`}>
        <svg
          viewBox="0 0 320 240"
          className="w-full h-full"
          role="img"
          aria-label={name}
        >
          <rect width="320" height="240" fill="#F3EFE8" />
          <ellipse cx="160" cy="196" rx="108" ry="16" fill="#E3DBD0" />
          <circle cx="160" cy="122" r="82" fill="#27272A" />
          <circle cx="160" cy="122" r="72" fill="#3F3F46" />
          <path
            d="M110 112 C118 76, 178 68, 206 94 C224 112, 212 162, 168 172 C126 180, 102 146, 110 112 Z"
            fill="#E8C68E"
          />
          <path
            d="M126 108 C134 86, 174 82, 192 102 C202 114, 192 148, 162 154 C136 158, 118 134, 126 108 Z"
            fill="#F4D7A4"
          />
          <ellipse cx="144" cy="108" rx="10" ry="6" fill="#78350F" opacity="0.55" />
          <ellipse cx="176" cy="124" rx="12" ry="7" fill="#78350F" opacity="0.5" />
          <ellipse cx="152" cy="142" rx="8" ry="5" fill="#78350F" opacity="0.45" />
          <circle cx="158" cy="112" r="2.2" fill="#18181B" />
          <circle cx="170" cy="118" r="2" fill="#18181B" />
          <circle cx="138" cy="126" r="2" fill="#18181B" />
          <circle cx="162" cy="134" r="2.2" fill="#18181B" />
          <path d="M148 122 Q154 118 159 124" stroke="#15803D" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M174 112 Q180 109 184 115" stroke="#15803D" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    );
  }

  if (image === 'svg:kokum') {
    return (
      <div className={`${wrapperClass} bg-[#F5F1EE] flex items-center justify-center`}>
        <svg
          viewBox="0 0 320 240"
          className="w-full h-full"
          role="img"
          aria-label={name}
        >
          <rect width="320" height="240" fill="#F5F1EE" />
          <ellipse cx="160" cy="198" rx="76" ry="13" fill="#E3D9D3" />
          <path
            d="M120 62 L200 62 L188 188 C187 194, 133 194, 132 188 Z"
            fill="#FFFFFF"
            stroke="#D6CFC9"
            strokeWidth="2.5"
          />
          <path
            d="M125 94 L195 94 L186 184 C185 188, 135 188, 134 184 Z"
            fill="#9F1239"
            opacity="0.88"
          />
          <path
            d="M125 94 L195 94 L193 114 L127 114 Z"
            fill="#BE123C"
            opacity="0.65"
          />
          <rect x="136" y="102" width="22" height="20" rx="4" transform="rotate(-12 147 112)" fill="#FFE4E6" opacity="0.55" />
          <rect x="164" y="114" width="20" height="18" rx="4" transform="rotate(14 174 123)" fill="#FFE4E6" opacity="0.45" />
          <circle cx="152" cy="150" r="3" fill="#FECDD3" opacity="0.7" />
          <circle cx="168" cy="164" r="2.5" fill="#FECDD3" opacity="0.7" />
          <circle cx="144" cy="168" r="2" fill="#FECDD3" opacity="0.7" />
          <path d="M168 92 C176 74, 194 64, 206 58" stroke="#166534" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <ellipse cx="188" cy="70" rx="9" ry="4.5" transform="rotate(-25 188 70)" fill="#15803D" />
          <ellipse cx="200" cy="60" rx="8" ry="4" transform="rotate(-15 200 60)" fill="#166534" />
          <line x1="178" y1="42" x2="156" y2="162" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (image === 'svg:chai') {
    return (
      <div className={`${wrapperClass} bg-[#F3EEE7] flex items-center justify-center`}>
        <svg
          viewBox="0 0 320 240"
          className="w-full h-full"
          role="img"
          aria-label={name}
        >
          <rect width="320" height="240" fill="#F3EEE7" />
          <ellipse cx="160" cy="194" rx="96" ry="14" fill="#E2D9CE" />
          <ellipse cx="160" cy="186" rx="76" ry="14" fill="#D6CFC6" />
          <path
            d="M108 106 L212 106 L196 178 C194 186, 126 186, 124 178 Z"
            fill="#9A5B3A"
          />
          <path
            d="M112 106 L208 106 L202 132 L118 132 Z"
            fill="#B46E49"
          />
          <ellipse cx="160" cy="106" rx="52" ry="12" fill="#D97706" />
          <ellipse cx="160" cy="106" rx="46" ry="9" fill="#C2814B" />
          <path d="M138 82 Q132 68 140 54" stroke="#A8A29E" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          <path d="M160 76 Q154 60 162 44" stroke="#A8A29E" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          <path d="M182 82 Q176 68 184 54" stroke="#A8A29E" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          <circle cx="156" cy="105" r="2.2" fill="#15803D" />
          <circle cx="166" cy="107" r="1.8" fill="#78350F" />
        </svg>
      </div>
    );
  }

  if (!image || hasError) {
    return (
      <div
        className={`${wrapperClass} bg-gradient-to-br from-stone-100 to-stone-200 flex flex-col items-center justify-center p-4 text-center`}
      >
        <div className="w-11 h-11 rounded-full bg-white/80 border border-stone-200 flex items-center justify-center text-stone-500 mb-2">
          <Utensils className="w-5 h-5" />
        </div>
        <span className="text-xs font-medium text-stone-600 line-clamp-1">
          {name}
        </span>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <img
        src={image}
        alt={name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
};

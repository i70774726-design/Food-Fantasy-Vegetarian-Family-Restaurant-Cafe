import React from 'react';

interface VegIndicatorProps {
  isVeg: boolean;
  showLabel?: boolean;
}

export const VegIndicator: React.FC<VegIndicatorProps> = ({
  isVeg,
  showLabel = false,
}) => {
  return (
    <span
      className="inline-flex items-center gap-1.5 shrink-0"
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        aria-hidden="true"
        className={`w-3.5 h-3.5 rounded-[3px] border-[1.5px] flex items-center justify-center ${
          isVeg ? 'border-emerald-700' : 'border-red-600'
        }`}
      >
        {isVeg ? (
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-700" />
        ) : (
          <span className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-b-[6px] border-l-transparent border-r-transparent border-b-red-600" />
        )}
      </span>
      {showLabel && (
        <span
          className={`text-xs font-medium ${
            isVeg ? 'text-emerald-800' : 'text-red-700'
          }`}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
      <span className="sr-only">{isVeg ? 'Vegetarian' : 'Non-Vegetarian'}</span>
    </span>
  );
};

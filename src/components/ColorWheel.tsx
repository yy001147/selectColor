'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { hexToHsl, hslToHex, getRecommendedColors } from '@/lib/colorUtils';

type SelectionMode = 'free' | 'recommended';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

export default function ColorWheel({ colors, onColorsChange }: ColorWheelProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [primaryColor, setPrimaryColor] = useState<string>(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState<string>(colors[1] || '#FF5828');
  const [recommendedColors, setRecommendedColors] = useState<string[]>([]);
  const wheelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode === 'recommended') {
      const recs = getRecommendedColors(primaryColor);
      setRecommendedColors(recs);
      if (!recs.includes(secondaryColor)) {
        setSecondaryColor(recs[0]);
      }
    }
  }, [primaryColor, mode, secondaryColor]);

  const getColorFromPosition = useCallback((x: number, y: number, cx: number, cy: number, radius: number): string => {
    const dx = x - cx;
    const dy = y - cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > radius) {
      const angle = Math.atan2(dy, dx);
      const newX = cx + Math.cos(angle) * radius;
      const newY = cy + Math.sin(angle) * radius;
      return getColorFromPosition(newX, newY, cx, cy, radius);
    }

    const angle = Math.atan2(dy, dx);
    const hue = ((angle * 180 / Math.PI) + 360) % 360;
    const saturation = Math.min(100, (distance / radius) * 100);
    const lightness = 50;

    return hslToHex({ h: hue, s: saturation, l: lightness });
  }, []);

  const getPositionFromColor = useCallback((hex: string, cx: number, cy: number, radius: number): { x: number; y: number } => {
    const hsl = hexToHsl(hex);
    const angle = (hsl.h * Math.PI) / 180;
    const distance = (hsl.s / 100) * radius;
    return {
      x: cx + Math.cos(angle) * distance,
      y: cy + Math.sin(angle) * distance
    };
  }, []);

  const updateColors = useCallback(() => {
    const newColors = [...colors];
    if (newColors.length >= 1) newColors[0] = primaryColor;
    if (newColors.length >= 2) newColors[1] = secondaryColor;
    onColorsChange(newColors);
  }, [colors, primaryColor, secondaryColor, onColorsChange]);

  const handleWheelClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!wheelRef.current) return;
    
    const rect = wheelRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const radius = Math.min(cx, cy) - 20;

    const newColor = getColorFromPosition(x, y, cx, cy, radius);
    
    if (mode === 'free') {
      const pos1 = getPositionFromColor(primaryColor, cx, cy, radius);
      const pos2 = getPositionFromColor(secondaryColor, cx, cy, radius);
      const d1 = Math.hypot(x - pos1.x, y - pos1.y);
      const d2 = Math.hypot(x - pos2.x, y - pos2.y);
      
      if (d1 < d2) {
        setPrimaryColor(newColor);
      } else {
        setSecondaryColor(newColor);
      }
    } else {
      setPrimaryColor(newColor);
    }

    updateColors();
  }, [primaryColor, secondaryColor, mode, getColorFromPosition, getPositionFromColor, updateColors]);

  const wheelSize = 280;
  const radius = wheelSize / 2 - 20;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Color Selection</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setMode('free')}
            className={`px-3 py-1 text-sm rounded-full transition-all ${
              mode === 'free' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Free
          </button>
          <button
            onClick={() => setMode('recommended')}
            className={`px-3 py-1 text-sm rounded-full transition-all ${
              mode === 'recommended' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Recommended
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="relative">
          <div
            ref={wheelRef as unknown as React.RefObject<HTMLDivElement>}
            onClick={handleWheelClick as unknown as React.MouseEventHandler<HTMLDivElement>}
            className="relative cursor-pointer rounded-full shadow-lg border-2 border-border overflow-hidden"
            style={{ 
              width: wheelSize, 
              height: wheelSize,
              background: 'conic-gradient(from 0deg, red, yellow, lime, cyan, blue, magenta, red)'
            }}
          >
            <div 
              className="absolute inset-0 rounded-full"
              style={{ 
                background: 'radial-gradient(circle, white 0%, transparent 70%)'
              }}
            />
            
            {(() => {
              const pos1 = getPositionFromColor(primaryColor, wheelSize / 2, wheelSize / 2, radius);
              const pos2 = getPositionFromColor(secondaryColor, wheelSize / 2, wheelSize / 2, radius);
              return (
                <>
                  <div
                    className="absolute w-7 h-7 rounded-full border-3 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing"
                    style={{ 
                      left: pos1.x, 
                      top: pos1.y,
                      backgroundColor: primaryColor,
                      boxShadow: '0 0 10px rgba(0,0,0,0.3)'
                    }}
                  >
                    <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
                      1
                    </span>
                  </div>
                  
                  <div
                    className="absolute w-7 h-7 rounded-full border-3 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing"
                    style={{ 
                      left: pos2.x, 
                      top: pos2.y,
                      backgroundColor: secondaryColor,
                      boxShadow: '0 0 10px rgba(0,0,0,0.3)'
                    }}
                  >
                    <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
                      2
                    </span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl border-2 border-border shadow-sm"
            style={{ backgroundColor: primaryColor }}
          />
          <div>
            <div className="text-xs text-muted-foreground">Primary</div>
            <div className="font-mono text-sm">{primaryColor.toUpperCase()}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl border-2 border-border shadow-sm"
            style={{ backgroundColor: secondaryColor }}
          />
          <div>
            <div className="text-xs text-muted-foreground">Secondary</div>
            <div className="font-mono text-sm">{secondaryColor.toUpperCase()}</div>
          </div>
        </div>
      </div>

      {mode === 'recommended' && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">Recommended Colors</h4>
          <div className="grid grid-cols-4 gap-3">
            {recommendedColors.map((color, index) => (
              <button
                key={index}
                onClick={() => {
                  setSecondaryColor(color);
                  updateColors();
                }}
                className={`aspect-square rounded-xl border-2 transition-all hover:scale-105 ${
                  secondaryColor === color 
                    ? 'border-primary ring-2 ring-primary/50' 
                    : 'border-border hover:border-primary/50'
                }`}
                style={{ backgroundColor: color }}
                title={color.toUpperCase()}
              />
            ))}
          </div>
        </div>
      )}

      <div className="p-4 bg-muted/30 rounded-xl border border-border">
        <div 
          className="h-20 rounded-lg transition-all duration-300"
          style={{ 
            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` 
          }}
        />
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Live Preview of Gradient
        </p>
      </div>
    </div>
  );
}

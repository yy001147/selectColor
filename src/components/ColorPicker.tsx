'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  hexToHsl,
  hslToHex,
  getAllHarmonySchemes,
  HarmonyType
} from '@/lib/colorUtils';
import {
  Palette,
  Sparkles,
  Hand,
  Wand2,
  Trash2,
  Plus,
  Check
} from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

interface ColorPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  className?: string;
}

export function ColorPicker({
  colors,
  onColorsChange,
  maxColors = 8,
  className
}: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [selectedColor, setSelectedColor] = useState(colors[0] || '#5135FF');
  const [lightness, setLightness] = useState(50);
  const [selectedHarmony, setSelectedHarmony] = useState<HarmonyType>('complementary');

  // 获取当前选中颜色的 HSL
  const currentHsl = useMemo(() => hexToHsl(selectedColor), [selectedColor]);

  // 获取所有配色方案
  const harmonySchemes = useMemo(() => {
    return getAllHarmonySchemes(selectedColor);
  }, [selectedColor]);

  // 处理色轮颜色变化
  const handleWheelColorChange = useCallback((color: string) => {
    const hsl = hexToHsl(color);
    const adjustedColor = hslToHex(hsl.h, hsl.s, lightness);
    setSelectedColor(adjustedColor);

    if (mode === 'recommend') {
      // 推荐模式下，自动应用选中的和谐规则
      const scheme = harmonySchemes.find(s => s.type === selectedHarmony);
      if (scheme) {
        onColorsChange(scheme.colors);
      }
    }
  }, [lightness, mode, selectedHarmony, harmonySchemes, onColorsChange]);

  // 处理明度变化
  const handleLightnessChange = useCallback((newLightness: number) => {
    setLightness(newLightness);
    const newColor = hslToHex(currentHsl.h, currentHsl.s, newLightness);
    setSelectedColor(newColor);

    if (mode === 'recommend') {
      const scheme = harmonySchemes.find(s => s.type === selectedHarmony);
      if (scheme) {
        // 重新计算配色方案的明度
        const adjustedColors = scheme.colors.map(color => {
          const hsl = hexToHsl(color);
          return hslToHex(hsl.h, hsl.s, newLightness);
        });
        onColorsChange(adjustedColors);
      }
    }
  }, [currentHsl, mode, selectedHarmony, harmonySchemes, onColorsChange]);

  // 应用配色方案
  const applyHarmonyScheme = useCallback((type: HarmonyType) => {
    setSelectedHarmony(type);
    const scheme = harmonySchemes.find(s => s.type === type);
    if (scheme) {
      // 应用当前明度
      const adjustedColors = scheme.colors.map(color => {
        const hsl = hexToHsl(color);
        return hslToHex(hsl.h, hsl.s, lightness);
      });
      onColorsChange(adjustedColors);
    }
  }, [harmonySchemes, lightness, onColorsChange]);

  // 添加颜色（仅在自由模式下）
  const addColor = useCallback(() => {
    if (colors.length < maxColors) {
      onColorsChange([...colors, selectedColor]);
    }
  }, [colors, maxColors, selectedColor, onColorsChange]);

  // 移除颜色
  const removeColor = useCallback((index: number) => {
    if (colors.length > 1) {
      const newColors = colors.filter((_, i) => i !== index);
      onColorsChange(newColors);
    }
  }, [colors, onColorsChange]);

  // 选择列表中的颜色
  const selectColorFromList = useCallback((color: string) => {
    setSelectedColor(color);
    const hsl = hexToHsl(color);
    setLightness(hsl.l);
  }, []);

  return (
    <div className={cn('space-y-6', className)}>
      {/* 模式切换 */}
      <div className="flex items-center gap-2 p-1 bg-muted rounded-lg">
        <button
          onClick={() => setMode('free')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
            mode === 'free'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Hand className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => setMode('recommend')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
            mode === 'recommend'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Wand2 className="w-4 h-4" />
          推荐选择
        </button>
      </div>

      {/* 色轮区域 */}
      <div className="flex flex-col items-center gap-4">
        <ColorWheel
          size={220}
          color={selectedColor}
          onChange={handleWheelColorChange}
        />

        {/* 明度滑块 */}
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">明度</span>
            <span className="font-mono text-xs">{lightness}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="90"
            value={lightness}
            onChange={(e) => handleLightnessChange(Number(e.target.value))}
            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
            style={{
              background: `linear-gradient(to right, ${hslToHex(currentHsl.h, currentHsl.s, 10)}, ${hslToHex(currentHsl.h, currentHsl.s, 50)}, ${hslToHex(currentHsl.h, currentHsl.s, 90)})`
            }}
          />
        </div>

        {/* 当前颜色显示 */}
        <div className="flex items-center gap-3 w-full">
          <div
            className="w-12 h-12 rounded-xl border-2 border-border shadow-sm"
            style={{ backgroundColor: selectedColor }}
          />
          <Input
            type="text"
            value={selectedColor.toUpperCase()}
            onChange={(e) => {
              const value = e.target.value;
              if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
                setSelectedColor(value.toUpperCase());
              }
            }}
            className="font-mono text-sm uppercase flex-1"
          />
          {mode === 'free' && colors.length < maxColors && (
            <Button
              size="icon"
              onClick={addColor}
              className="shrink-0"
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* 推荐模式 - 配色方案选择 */}
      {mode === 'recommend' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">配色方案</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {harmonySchemes.map((scheme) => (
              <button
                key={scheme.type}
                onClick={() => applyHarmonyScheme(scheme.type)}
                className={cn(
                  'relative p-3 rounded-lg border transition-all text-left',
                  selectedHarmony === scheme.type
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">{scheme.name}</span>
                  {selectedHarmony === scheme.type && (
                    <Check className="w-3 h-3 text-primary" />
                  )}
                </div>
                <div className="flex gap-1">
                  {scheme.colors.slice(0, 4).map((color, idx) => (
                    <div
                      key={idx}
                      className="flex-1 h-6 rounded"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 颜色列表 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">已选颜色</span>
          </div>
          <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">
            {colors.length}/{maxColors}
          </span>
        </div>

        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
          {colors.map((color, index) => (
            <div
              key={index}
              className={cn(
                'flex items-center gap-3 p-2 rounded-lg border transition-all cursor-pointer',
                color === selectedColor
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50 hover:bg-muted/30'
              )}
              onClick={() => selectColorFromList(color)}
            >
              <div
                className="w-8 h-8 rounded-lg border border-border/50 shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="font-mono text-sm flex-1">{color.toUpperCase()}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={(e) => {
                  e.stopPropagation();
                  removeColor(index);
                }}
                disabled={colors.length <= 1}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

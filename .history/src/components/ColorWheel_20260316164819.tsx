'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { hexToHsl, hslToHex, getColorWheelPosition, getHslFromPosition, generateColorHarmonies, generateRecommendedPair } from '@/lib/colorUtils';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  primaryColor: string;
  secondaryColor: string;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  mode: 'free' | 'recommended';
  size?: number;
}

export function ColorWheel({
  primaryColor,
  secondaryColor,
  onPrimaryChange,
  onSecondaryChange,
  mode,
  size = 280,
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'primary' | 'secondary' | null>(null);
  const [harmonies, setHarmonies] = useState<ReturnType<typeof generateColorHarmonies>>([]);
  const [selectedHarmony, setSelectedHarmony] = useState<string>('互补色');

  const radius = size / 2;
  const center = radius;

  // 绘制色轮
  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 清除画布
    ctx.clearRect(0, 0, size, size);

    // 绘制色相环
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 90) * (Math.PI / 180);
      const endAngle = (angle - 89) * (Math.PI / 180);

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius - 2, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = `hsl(${angle}, 100%, 50%)`;
      ctx.fill();
    }

    // 绘制内部渐变（饱和度从外到内递减）
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, radius - 2);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(center, center, radius - 2, 0, Math.PI * 2);
    ctx.fill();

    // 绘制推荐色彩标记（仅在推荐模式下）
    if (mode === 'recommended') {
      const primaryHsl = hexToHsl(primaryColor);
      
      harmonies.forEach((harmony) => {
        if (harmony.name === selectedHarmony) {
          harmony.colors.forEach((color, idx) => {
            if (color.toUpperCase() !== primaryColor.toUpperCase()) {
              const hsl = hexToHsl(color);
              const pos = getColorWheelPosition(hsl.h, hsl.s, radius - 15);
              
              ctx.beginPath();
              ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.fill();
              ctx.strokeStyle = 'white';
              ctx.lineWidth = 2;
              ctx.stroke();
              
              // 绘制推荐标记
              ctx.beginPath();
              ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
              ctx.lineWidth = 1;
              ctx.setLineDash([3, 3]);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          });
        }
      });
    }
  }, [size, radius, center, mode, harmonies, selectedHarmony, primaryColor]);

  // 初始绘制和更新
  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  // 当主色变化时更新和谐色
  useEffect(() => {
    const newHarmonies = generateColorHarmonies(hexToHsl(primaryColor));
    setHarmonies(newHarmonies);
    
    // 在推荐模式下，自动更新次要颜色
    if (mode === 'recommended') {
      const harmony = newHarmonies.find(h => h.name === selectedHarmony);
      if (harmony && harmony.colors.length > 1) {
        // 找到第一个不等于主色的颜色作为推荐
        const recommended = harmony.colors.find(c => c.toUpperCase() !== primaryColor.toUpperCase());
        if (recommended) {
          onSecondaryChange(recommended);
        }
      }
    }
  }, [primaryColor, mode, selectedHarmony, onSecondaryChange]);

  // 获取鼠标/触摸位置
  const getPositionFromEvent = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  // 处理颜色选择
  const handleColorSelection = (x: number, y: number, type: 'primary' | 'secondary') => {
    const { h, s } = getHslFromPosition(x, y, radius);
    const l = 50; // 默认中等亮度
    const newColor = hslToHex({ h, s, l });
    
    if (type === 'primary') {
      onPrimaryChange(newColor);
    } else {
      onSecondaryChange(newColor);
    }
  };

  // 鼠标/触摸事件处理
  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const pos = getPositionFromEvent(e);
    if (!pos) return;

    // 判断点击位置更接近哪个颜色点
    const primaryHsl = hexToHsl(primaryColor);
    const secondaryHsl = hexToHsl(secondaryColor);
    const primaryPos = getColorWheelPosition(primaryHsl.h, primaryHsl.s, radius - 15);
    const secondaryPos = getColorWheelPosition(secondaryHsl.h, secondaryHsl.s, radius - 15);

    const distToPrimary = Math.sqrt(Math.pow(pos.x - primaryPos.x, 2) + Math.pow(pos.y - primaryPos.y, 2));
    const distToSecondary = Math.sqrt(Math.pow(pos.x - secondaryPos.x, 2) + Math.pow(pos.y - secondaryPos.y, 2));

    // 如果点击靠近某个颜色点，开始拖动该点
    if (distToPrimary < 20) {
      setIsDragging('primary');
    } else if (mode === 'free' && distToSecondary < 20) {
      setIsDragging('secondary');
    } else {
      // 否则根据模式选择要移动的点
      setIsDragging(mode === 'recommended' ? 'primary' : distToPrimary <= distToSecondary ? 'primary' : 'secondary');
      handleColorSelection(pos.x, pos.y, mode === 'recommended' ? 'primary' : distToPrimary <= distToSecondary ? 'primary' : 'secondary');
    }
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    const pos = getPositionFromEvent(e);
    if (!pos) return;

    handleColorSelection(pos.x, pos.y, isDragging);
  };

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  // 获取颜色点在色轮上的位置
  const getPrimaryPosition = () => {
    const hsl = hexToHsl(primaryColor);
    return getColorWheelPosition(hsl.h, hsl.s, radius - 15);
  };

  const getSecondaryPosition = () => {
    const hsl = hexToHsl(secondaryColor);
    return getColorWheelPosition(hsl.h, hsl.s, radius - 15);
  };

  const primaryPos = getPrimaryPosition();
  const secondaryPos = getSecondaryPosition();

  return (
    <div className="flex flex-col items-center gap-4">
      {/* 色轮容器 */}
      <div 
        ref={containerRef}
        className="relative cursor-crosshair select-none"
        style={{ width: size, height: size }}
      >
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="rounded-full shadow-lg"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        />
        
        {/* 主色选择点 */}
        <div
          className={cn(
            "absolute w-6 h-6 rounded-full border-3 border-white shadow-md transition-transform",
            isDragging === 'primary' && 'scale-125',
            "cursor-grab active:cursor-grabbing"
          )}
          style={{
            left: primaryPos.x - 12,
            top: primaryPos.y - 12,
            backgroundColor: primaryColor,
            boxShadow: `0 0 0 2px ${primaryColor}`,
            zIndex: 10,
          }}
        />
        
        {/* 次色选择点 */}
        <div
          className={cn(
            "absolute w-6 h-6 rounded-full border-3 border-white shadow-md transition-transform",
            isDragging === 'secondary' && 'scale-125',
            mode === 'recommended' && 'opacity-50',
            "cursor-grab active:cursor-grabbing"
          )}
          style={{
            left: secondaryPos.x - 12,
            top: secondaryPos.y - 12,
            backgroundColor: secondaryColor,
            boxShadow: `0 0 0 2px ${secondaryColor}`,
            zIndex: 9,
          }}
        />

        {/* 中心点 */}
        <div 
          className="absolute w-3 h-3 bg-white rounded-full shadow-sm"
          style={{
            left: center - 6,
            top: center - 6,
          }}
        />
      </div>

      {/* 和谐模式选择器（仅在推荐模式下显示） */}
      {mode === 'recommended' && (
        <div className="w-full space-y-2">
          <p className="text-sm font-medium text-muted-foreground">推荐配色方案</p>
          <div className="flex flex-wrap gap-2">
            {harmonies.map((harmony) => (
              <button
                key={harmony.name}
                onClick={() => setSelectedHarmony(harmony.name)}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-full border transition-all",
                  selectedHarmony === harmony.name
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background hover:bg-muted border-border"
                )}
              >
                {harmony.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 颜色信息显示 */}
      <div className="flex gap-4 w-full">
        <div className="flex-1 space-y-1">
          <p className="text-xs text-muted-foreground">主色</p>
          <div className="flex items-center gap-2">
            <div 
              className="w-8 h-8 rounded-lg border shadow-sm"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="font-mono text-sm">{primaryColor.toUpperCase()}</span>
          </div>
        </div>
        <div className="flex-1 space-y-1">
          <p className="text-xs text-muted-foreground">搭配色</p>
          <div className="flex items-center gap-2">
            <div 
              className="w-8 h-8 rounded-lg border shadow-sm"
              style={{ backgroundColor: secondaryColor }}
            />
            <span className="font-mono text-sm">{secondaryColor.toUpperCase()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

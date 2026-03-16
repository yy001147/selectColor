'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { hexToHsl, hslToHex, getColorWheelPosition, getHslFromPosition, generateColorHarmonies } from '@/lib/colorUtils';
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
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null);
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);
  const [harmonies, setHarmonies] = useState<ReturnType<typeof generateColorHarmonies>>([]);
  const [selectedHarmony, setSelectedHarmony] = useState<string>('互补色');
  const [showDragPreview, setShowDragPreview] = useState(false);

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

    // 在自由选择模式下绘制拖拽预览效果
    if (mode === 'free' && isDragging && dragPosition) {
      const { h, s } = getHslFromPosition(dragPosition.x, dragPosition.y, radius);
      const previewColor = hslToHex({ h, s, l: 50 });
      
      // 绘制预览圆环
      ctx.beginPath();
      ctx.arc(dragPosition.x, dragPosition.y, 15, 0, Math.PI * 2);
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(dragPosition.x, dragPosition.y, 15, 0, Math.PI * 2);
      ctx.strokeStyle = previewColor;
      ctx.lineWidth = 1;
      ctx.stroke();

      // 绘制从中心到拖拽位置的连线
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(dragPosition.x, dragPosition.y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 绘制推荐色彩标记（仅在推荐模式下）
    if (mode === 'recommended') {
      harmonies.forEach((harmony) => {
        if (harmony.name === selectedHarmony) {
          harmony.colors.forEach((color) => {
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
  }, [size, radius, center, mode, harmonies, selectedHarmony, primaryColor, isDragging, dragPosition]);

  // 初始绘制和更新
  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  // 添加全局鼠标事件监听，处理从颜色点拖拽到外部的情况
  useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // 计算相对于色轮中心的位置，限制在色轮范围内
      const dx = x - center;
      const dy = y - center;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // 限制在色轮范围内（留出一点边距）
      const maxDistance = radius - 15;
      let finalX = x;
      let finalY = y;

      if (distance > maxDistance) {
        const ratio = maxDistance / distance;
        finalX = center + dx * ratio;
        finalY = center + dy * ratio;
      }

      setDragPosition({ x: finalX, y: finalY });
      handleColorSelection(finalX, finalY, isDragging);
    };

    const handleGlobalMouseUp = () => {
      setIsDragging(null);
      setDragPosition(null);
      setShowDragPreview(false);
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, center, radius, handleColorSelection]);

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
  const handleColorSelection = useCallback((x: number, y: number, type: 'primary' | 'secondary') => {
    const { h, s } = getHslFromPosition(x, y, radius);
    const l = 50; // 默认中等亮度
    const newColor = hslToHex({ h, s, l });
    
    if (type === 'primary') {
      onPrimaryChange(newColor);
    } else {
      onSecondaryChange(newColor);
    }
  }, [radius, onPrimaryChange, onSecondaryChange]);

  // 计算鼠标位置对应的颜色
  const getColorAtPosition = (x: number, y: number): string => {
    const { h, s } = getHslFromPosition(x, y, radius);
    return hslToHex({ h, s, l: 50 });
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

    // 只有点击靠近颜色点时才允许拖拽
    if (distToPrimary < 25) {
      setIsDragging('primary');
      setDragPosition(pos);
      setShowDragPreview(true);
    } else if (mode === 'free' && distToSecondary < 25) {
      setIsDragging('secondary');
      setDragPosition(pos);
      setShowDragPreview(true);
    }
    // 点击色轮其他位置不执行任何操作
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    const pos = getPositionFromEvent(e);
    if (!pos) return;

    // 更新悬停颜色显示
    const color = getColorAtPosition(pos.x, pos.y);
    setHoveredColor(color);

    if (!isDragging) {
      // 检查是否悬停在颜色点上，改变光标样式
      const primaryHsl = hexToHsl(primaryColor);
      const secondaryHsl = hexToHsl(secondaryColor);
      const primaryPos = getColorWheelPosition(primaryHsl.h, primaryHsl.s, radius - 15);
      const secondaryPos = getColorWheelPosition(secondaryHsl.h, secondaryHsl.s, radius - 15);

      const distToPrimary = Math.sqrt(Math.pow(pos.x - primaryPos.x, 2) + Math.pow(pos.y - primaryPos.y, 2));
      const distToSecondary = Math.sqrt(Math.pow(pos.x - secondaryPos.x, 2) + Math.pow(pos.y - secondaryPos.y, 2));

      const canvas = canvasRef.current;
      if (canvas) {
        // 只有悬停在颜色点上时才显示 grab 光标，否则显示默认光标
        if (distToPrimary < 25 || (mode === 'free' && distToSecondary < 25)) {
          canvas.style.cursor = 'grab';
        } else {
          canvas.style.cursor = 'default';
        }
      }
      return;
    }

    // 正在拖拽时，阻止默认行为并更新位置
    e.preventDefault();
    
    // 计算相对于色轮中心的位置，限制在色轮范围内
    const dx = pos.x - center;
    const dy = pos.y - center;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // 限制在色轮范围内（留出一点边距）
    const maxDistance = radius - 15;
    let finalX = pos.x;
    let finalY = pos.y;
    
    if (distance > maxDistance) {
      const ratio = maxDistance / distance;
      finalX = center + dx * ratio;
      finalY = center + dy * ratio;
    }
    
    setDragPosition({ x: finalX, y: finalY });
    handleColorSelection(finalX, finalY, isDragging);
  };

  const handleMouseUp = () => {
    setIsDragging(null);
    setDragPosition(null);
    setShowDragPreview(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(null);
    setDragPosition(null);
    setShowDragPreview(false);
    setHoveredColor(null);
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
        className="relative select-none"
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
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        />
        
        {/* 主色选择点 */}
        <div
          className={cn(
            "absolute w-7 h-7 rounded-full border-[3px] border-white shadow-lg transition-all duration-150",
            isDragging === 'primary' && 'scale-130',
            "cursor-grab active:cursor-grabbing hover:scale-110"
          )}
          style={{
            left: primaryPos.x - 14,
            top: primaryPos.y - 14,
            backgroundColor: primaryColor,
            boxShadow: isDragging === 'primary' 
              ? `0 0 0 4px ${primaryColor}40, 0 4px 12px rgba(0,0,0,0.3)` 
              : `0 0 0 2px ${primaryColor}, 0 2px 8px rgba(0,0,0,0.2)`,
            zIndex: isDragging === 'primary' ? 20 : 10,
            transform: isDragging === 'primary' ? 'scale(1.3)' : undefined,
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging('primary');
            setDragPosition({ x: primaryPos.x, y: primaryPos.y });
            setShowDragPreview(true);
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging('primary');
            setDragPosition({ x: primaryPos.x, y: primaryPos.y });
            setShowDragPreview(true);
          }}
        >
          {/* 主色标签 */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            主色
          </div>
        </div>
        
        {/* 次色选择点 */}
        <div
          className={cn(
            "absolute w-7 h-7 rounded-full border-[3px] border-white shadow-lg transition-all duration-150",
            isDragging === 'secondary' && 'scale-130',
            mode === 'recommended' && 'opacity-60',
            mode === 'free' && "cursor-grab active:cursor-grabbing hover:scale-110"
          )}
          style={{
            left: secondaryPos.x - 14,
            top: secondaryPos.y - 14,
            backgroundColor: secondaryColor,
            boxShadow: isDragging === 'secondary' 
              ? `0 0 0 4px ${secondaryColor}40, 0 4px 12px rgba(0,0,0,0.3)` 
              : `0 0 0 2px ${secondaryColor}, 0 2px 8px rgba(0,0,0,0.2)`,
            zIndex: isDragging === 'secondary' ? 20 : 9,
            transform: isDragging === 'secondary' ? 'scale(1.3)' : undefined,
            cursor: mode === 'recommended' ? 'not-allowed' : undefined,
          }}
          onMouseDown={(e) => {
            if (mode === 'recommended') return;
            e.preventDefault();
            e.stopPropagation();
            setIsDragging('secondary');
            setDragPosition({ x: secondaryPos.x, y: secondaryPos.y });
            setShowDragPreview(true);
          }}
          onTouchStart={(e) => {
            if (mode === 'recommended') return;
            e.preventDefault();
            e.stopPropagation();
            setIsDragging('secondary');
            setDragPosition({ x: secondaryPos.x, y: secondaryPos.y });
            setShowDragPreview(true);
          }}
        >
          {/* 次色标签 */}
          {mode === 'free' && (
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              搭配
            </div>
          )}
        </div>

        {/* 拖拽时的实时预览点（自由选择模式） */}
        {mode === 'free' && isDragging && dragPosition && (
          <div
            className="absolute w-4 h-4 rounded-full border-2 border-white pointer-events-none"
            style={{
              left: dragPosition.x - 8,
              top: dragPosition.y - 8,
              backgroundColor: isDragging === 'primary' ? primaryColor : secondaryColor,
              boxShadow: '0 0 10px rgba(0,0,0,0.3)',
              zIndex: 15,
            }}
          />
        )}

        {/* 中心点 */}
        <div 
          className="absolute w-3 h-3 bg-white rounded-full shadow-md border border-gray-200"
          style={{
            left: center - 6,
            top: center - 6,
          }}
        />

        {/* 拖拽时的颜色值提示 */}
        {isDragging && dragPosition && (
          <div 
            className="absolute pointer-events-none bg-black/80 text-white text-xs px-2 py-1 rounded-md shadow-lg z-30"
            style={{
              left: dragPosition.x,
              top: dragPosition.y - 30,
              transform: 'translateX(-50%)',
            }}
          >
            {(isDragging === 'primary' ? primaryColor : secondaryColor).toUpperCase()}
          </div>
        )}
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
              className="w-8 h-8 rounded-lg border shadow-sm transition-transform hover:scale-110"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="font-mono text-sm">{primaryColor.toUpperCase()}</span>
          </div>
        </div>
        <div className="flex-1 space-y-1">
          <p className="text-xs text-muted-foreground">搭配色</p>
          <div className="flex items-center gap-2">
            <div 
              className={cn(
                "w-8 h-8 rounded-lg border shadow-sm transition-transform hover:scale-110",
                mode === 'recommended' && "opacity-60"
              )}
              style={{ backgroundColor: secondaryColor }}
            />
            <span className="font-mono text-sm">{secondaryColor.toUpperCase()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

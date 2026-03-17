'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { hexToHsl, getColorFromWheelPosition } from '@/lib/colorUtils';

interface ColorWheelProps {
  size?: number;
  color: string;
  onChange: (color: string) => void;
  className?: string;
}

export function ColorWheel({ size = 200, color, onChange, className }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // 绘制色轮
  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 2;

    // 清空画布
    ctx.clearRect(0, 0, size, size);

    // 绘制色轮
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = angle * Math.PI / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      // 创建渐变
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 绘制白色中心渐变（降低饱和度）
    const saturationGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    saturationGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    saturationGradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
    saturationGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = saturationGradient;
    ctx.fillRect(0, 0, size, size);
  }, [size]);

  // 根据颜色更新选择器位置
  const updatePositionFromColor = useCallback((hexColor: string) => {
    const hsl = hexToHsl(hexColor);
    const angle = (hsl.h - 90) * Math.PI / 180; // 调整角度使0度在顶部
    const distance = (hsl.s / 100) * (size / 2 - 10);

    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    setPosition({ x, y });
  }, [size]);

  // 初始化绘制
  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  // 颜色变化时更新位置
  useEffect(() => {
    if (!isDragging) {
      updatePositionFromColor(color);
    }
  }, [color, isDragging, updatePositionFromColor]);

  // 处理鼠标/触摸事件
  const handleInteraction = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    let x = clientX - rect.left - centerX;
    let y = clientY - rect.top - centerY;

    // 限制在圆形范围内
    const distance = Math.sqrt(x * x + y * y);
    const maxDistance = size / 2 - 10;

    if (distance > maxDistance) {
      x = (x / distance) * maxDistance;
      y = (y / distance) * maxDistance;
    }

    setPosition({ x, y });

    // 计算颜色
    const normalizedX = x / maxDistance;
    const normalizedY = y / maxDistance;
    const newColor = getColorFromWheelPosition(normalizedX, normalizedY, 50);
    onChange(newColor);
  }, [size, onChange]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      handleInteraction(e.clientX, e.clientY);
    }
  }, [isDragging, handleInteraction]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(true);
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      handleInteraction(touch.clientX, touch.clientY);
    }
  }, [isDragging, handleInteraction]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleTouchEnd);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative cursor-crosshair select-none touch-none',
        className
      )}
      style={{ width: size, height: size }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="rounded-full shadow-inner"
        style={{ touchAction: 'none' }}
      />

      {/* 选择器指示器 */}
      <div
        className={cn(
          'absolute w-5 h-5 rounded-full border-2 border-white shadow-md pointer-events-none transition-transform',
          isDragging && 'scale-110'
        )}
        style={{
          left: '50%',
          top: '50%',
          transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`,
          backgroundColor: color,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(0,0,0,0.1)'
        }}
      />

      {/* 中心点 */}
      <div
        className="absolute w-2 h-2 bg-white/50 rounded-full pointer-events-none"
        style={{
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)'
        }}
      />
    </div>
  );
}

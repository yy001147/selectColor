import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { hexToHsl, hslToHex } from "./colorUtils";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function colorToParam(color: string): string {
  if (color.startsWith('#')) {
    return 'hex_' + color.slice(1);
  }
  return color;
}

export function paramToColor(param: string): string {
  if (param.startsWith('hex_')) {
    return '#' + param.slice(4);
  }
  return param;
}

/**
 * 根据两个基础颜色生成渐变色彩数组
 * 生成4个颜色：color1, 两个过渡色, color2
 */
export function generateGradientColors(color1: string, color2: string): string[] {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  const colors: string[] = [color1];
  
  // 生成2个中间过渡色
  for (let i = 1; i <= 2; i++) {
    const ratio = i / 3;
    
    // 处理色相的环形特性（最短路径）
    let h1 = hsl1.h;
    let h2 = hsl2.h;
    
    // 确保选择色相环上的最短路径
    if (Math.abs(h2 - h1) > 180) {
      if (h2 > h1) {
        h1 += 360;
      } else {
        h2 += 360;
      }
    }
    
    const h = (h1 + (h2 - h1) * ratio) % 360;
    const s = hsl1.s + (hsl2.s - hsl1.s) * ratio;
    const l = hsl1.l + (hsl2.l - hsl1.l) * ratio;
    
    colors.push(hslToHex({ 
      h: Math.round(h < 0 ? h + 360 : h), 
      s: Math.round(s), 
      l: Math.round(l) 
    }));
  }
  
  colors.push(color2);
  return colors;
}
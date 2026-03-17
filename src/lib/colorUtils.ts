/**
 * 色彩工具库 - 提供色彩转换、色彩理论计算等功能
 */

export interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

/**
 * 将 HEX 颜色转换为 RGB
 */
export function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return { r, g, b };
}

/**
 * 将 RGB 颜色转换为 HEX
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 将 RGB 转换为 HSL
 */
export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将 HSL 转换为 RGB
 */
export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360;
  s /= 100;
  l /= 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;

    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

/**
 * 将 HEX 转换为 HSL
 */
export function hexToHsl(hex: string): HSL {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

/**
 * 将 HSL 转换为 HEX
 */
export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

/**
 * 根据色轮上的位置计算颜色
 * x, y 为相对于色轮中心的位置 (-1 到 1)
 */
export function getColorFromWheelPosition(x: number, y: number, lightness: number = 50): string {
  // 计算角度 (色相)
  const angle = Math.atan2(y, x) * (180 / Math.PI);
  const hue = (angle + 360) % 360;

  // 计算距离 (饱和度)
  const distance = Math.min(Math.sqrt(x * x + y * y), 1);
  const saturation = Math.round(distance * 100);

  return hslToHex(hue, saturation, lightness);
}

/**
 * 色彩和谐规则类型
 */
export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

/**
 * 生成互补色 (色轮上相对的颜色，180度)
 */
export function getComplementaryColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementary = (hsl.h + 180) % 360;
  return [
    baseColor,
    hslToHex(complementary, hsl.s, hsl.l)
  ];
}

/**
 * 生成类似色 (色轮上相邻的颜色，±30度)
 */
export function getAnalogousColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l),
    baseColor,
    hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l)
  ];
}

/**
 * 生成三角色 (色轮上等距的三种颜色，120度)
 */
export function getTriadicColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l)
  ];
}

/**
 * 生成分裂互补色 (一种颜色 + 互补色两侧的颜色)
 */
export function getSplitComplementaryColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementary = (hsl.h + 180) % 360;
  return [
    baseColor,
    hslToHex((complementary - 30 + 360) % 360, hsl.s, hsl.l),
    hslToHex((complementary + 30) % 360, hsl.s, hsl.l)
  ];
}

/**
 * 生成四角色 (色轮上两组互补色，90度)
 */
export function getTetradicColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l)
  ];
}

/**
 * 生成单色系 (同一色相的不同明度和饱和度)
 */
export function getMonochromaticColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex(hsl.h, hsl.s, Math.max(20, hsl.l - 30)),
    hslToHex(hsl.h, Math.max(20, hsl.s - 20), hsl.l),
    baseColor,
    hslToHex(hsl.h, Math.min(100, hsl.s + 20), hsl.l),
    hslToHex(hsl.h, hsl.s, Math.min(80, hsl.l + 30))
  ];
}

/**
 * 根据和谐类型生成配色方案
 */
export function generateHarmonyColors(baseColor: string, type: HarmonyType): string[] {
  switch (type) {
    case 'complementary':
      return getComplementaryColors(baseColor);
    case 'analogous':
      return getAnalogousColors(baseColor);
    case 'triadic':
      return getTriadicColors(baseColor);
    case 'split-complementary':
      return getSplitComplementaryColors(baseColor);
    case 'tetradic':
      return getTetradicColors(baseColor);
    case 'monochromatic':
      return getMonochromaticColors(baseColor);
    default:
      return [baseColor];
  }
}

/**
 * 获取所有和谐类型的配色方案
 */
export function getAllHarmonySchemes(baseColor: string): { type: HarmonyType; name: string; colors: string[] }[] {
  return [
    { type: 'complementary', name: '互补色', colors: getComplementaryColors(baseColor) },
    { type: 'analogous', name: '类似色', colors: getAnalogousColors(baseColor) },
    { type: 'triadic', name: '三角色', colors: getTriadicColors(baseColor) },
    { type: 'split-complementary', name: '分裂互补色', colors: getSplitComplementaryColors(baseColor) },
    { type: 'tetradic', name: '四角色', colors: getTetradicColors(baseColor) },
    { type: 'monochromatic', name: '单色系', colors: getMonochromaticColors(baseColor) }
  ];
}

/**
 * 计算两个颜色之间的对比度
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  const luminance1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const luminance2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 计算相对亮度
 */
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(val => {
    val /= 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * 判断颜色是深色还是浅色
 */
export function isDarkColor(hex: string): boolean {
  const rgb = hexToRgb(hex);
  const luminance = getLuminance(rgb.r, rgb.g, rgb.b);
  return luminance < 0.5;
}

/**
 * 获取适合在背景色上显示的文字颜色
 */
export function getContrastTextColor(backgroundColor: string): string {
  return isDarkColor(backgroundColor) ? '#FFFFFF' : '#000000';
}

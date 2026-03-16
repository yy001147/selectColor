/**
 * 色彩工具库 - 包含色彩转换和色彩和谐算法
 * 基于 HSL 色彩空间和色彩和谐理论
 */

export interface HSL {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

export interface ColorHarmony {
  name: string;
  colors: string[];
}

/**
 * 将 HEX 颜色转换为 HSL
 */
export function hexToHsl(hex: string): HSL {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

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
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * 将 HSL 颜色转换为 HEX
 */
export function hslToHex(hsl: HSL): string {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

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

  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 获取色轮上的位置（用于在色轮上显示颜色）
 */
export function getColorWheelPosition(hue: number, saturation: number, radius: number): { x: number; y: number } {
  const angle = (hue - 90) * (Math.PI / 180); // 从12点钟方向开始
  const distance = (saturation / 100) * radius;
  return {
    x: radius + distance * Math.cos(angle),
    y: radius + distance * Math.sin(angle),
  };
}

/**
 * 从色轮位置获取色相和饱和度
 */
export function getHslFromPosition(x: number, y: number, radius: number): { h: number; s: number } {
  const dx = x - radius;
  const dy = y - radius;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  angle = (angle + 90 + 360) % 360; // 转换为0-360，从12点钟方向开始
  const distance = Math.min(Math.sqrt(dx * dx + dy * dy), radius);
  const saturation = (distance / radius) * 100;
  return { h: Math.round(angle), s: Math.round(saturation) };
}

/**
 * 色彩和谐算法 - 生成协调的颜色组合
 */
export function generateColorHarmonies(baseHsl: HSL): ColorHarmony[] {
  const harmonies: ColorHarmony[] = [];

  // 互补色 (Complementary) - 色相环上相对的颜色
  harmonies.push({
    name: '互补色',
    colors: [
      hslToHex(baseHsl),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 180) % 360 }),
    ],
  });

  // 类比色 (Analogous) - 色相环上相邻的颜色
  harmonies.push({
    name: '类比色',
    colors: [
      hslToHex({ ...baseHsl, h: (baseHsl.h - 30 + 360) % 360 }),
      hslToHex(baseHsl),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 30) % 360 }),
    ],
  });

  // 三分色 (Triadic) - 色相环上均匀分布的三个颜色
  harmonies.push({
    name: '三分色',
    colors: [
      hslToHex(baseHsl),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 120) % 360 }),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 240) % 360 }),
    ],
  });

  // 分裂互补色 (Split Complementary) - 基础色 + 互补色两侧的颜色
  harmonies.push({
    name: '分裂互补',
    colors: [
      hslToHex(baseHsl),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 150) % 360 }),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 210) % 360 }),
    ],
  });

  // 四角形 (Tetradic/Rectangle) - 两对互补色
  harmonies.push({
    name: '四角形',
    colors: [
      hslToHex(baseHsl),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 60) % 360 }),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 180) % 360 }),
      hslToHex({ ...baseHsl, h: (baseHsl.h + 240) % 360 }),
    ],
  });

  // 单色 (Monochromatic) - 相同色相，不同饱和度和亮度
  harmonies.push({
    name: '单色',
    colors: [
      hslToHex({ ...baseHsl, s: Math.max(20, baseHsl.s - 40), l: Math.min(90, baseHsl.l + 30) }),
      hslToHex({ ...baseHsl, s: Math.max(40, baseHsl.s - 20), l: baseHsl.l }),
      hslToHex(baseHsl),
      hslToHex({ ...baseHsl, s: Math.min(100, baseHsl.s + 20), l: Math.max(20, baseHsl.l - 20) }),
    ],
  });

  return harmonies;
}

/**
 * 生成推荐的双色组合
 * 基于色彩和谐理论，为用户选择的第一个颜色推荐最佳搭配
 */
export function generateRecommendedPair(baseColor: string): { primary: string; secondary: string; harmonyType: string } {
  const baseHsl = hexToHsl(baseColor);
  
  // 使用互补色作为默认推荐（对比最强烈，最常用）
  const complementaryHue = (baseHsl.h + 180) % 360;
  const secondaryHsl: HSL = {
    h: complementaryHue,
    s: Math.min(100, baseHsl.s + 10), // 稍微调整饱和度
    l: Math.max(30, Math.min(70, baseHsl.l)), // 保持中等亮度
  };

  return {
    primary: baseColor,
    secondary: hslToHex(secondaryHsl),
    harmonyType: '互补色',
  };
}

/**
 * 根据两个颜色生成渐变推荐
 */
export function generateGradientFromPair(color1: string, color2: string): string[] {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  // 生成中间过渡色
  const steps = 4;
  const colors: string[] = [color1];
  
  for (let i = 1; i < steps - 1; i++) {
    const ratio = i / (steps - 1);
    const h = hsl1.h + (hsl2.h - hsl1.h) * ratio;
    const s = hsl1.s + (hsl2.s - hsl1.s) * ratio;
    const l = hsl1.l + (hsl2.l - hsl1.l) * ratio;
    colors.push(hslToHex({ h: Math.round(h), s: Math.round(s), l: Math.round(l) }));
  }
  
  colors.push(color2);
  return colors;
}

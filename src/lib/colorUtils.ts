export type HarmonyMode = 'complementary' | 'analogous' | 'splitComplementary' | 'triadic';

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export function hexToHsl(hex: string): HSL {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s;
  const l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToHex(hsl: HSL): string {
  let { h, s, l } = hsl;
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getComplementary(hsl: HSL): HSL {
  return { ...hsl, h: (hsl.h + 180) % 360 };
}

export function getAnalogous(hsl: HSL): HSL[] {
  return [
    { ...hsl, h: (hsl.h - 30 + 360) % 360 },
    { ...hsl, h: (hsl.h + 30) % 360 }
  ];
}

export function getSplitComplementary(hsl: HSL): HSL[] {
  return [
    { ...hsl, h: (hsl.h + 150) % 360 },
    { ...hsl, h: (hsl.h + 210) % 360 }
  ];
}

export function getTriadic(hsl: HSL): HSL[] {
  return [
    { ...hsl, h: (hsl.h + 120) % 360 },
    { ...hsl, h: (hsl.h + 240) % 360 }
  ];
}

export function getRecommendedColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const recommendations: string[] = [];
  
  recommendations.push(hslToHex(getComplementary(hsl)));
  
  const analogous = getAnalogous(hsl);
  recommendations.push(hslToHex(analogous[0]));
  recommendations.push(hslToHex(analogous[1]));
  
  const splitComp = getSplitComplementary(hsl);
  recommendations.push(hslToHex(splitComp[0]));
  
  return recommendations;
}

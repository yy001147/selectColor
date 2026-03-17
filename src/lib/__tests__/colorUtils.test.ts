/**
 * 色彩工具库测试
 * 运行测试: npm test
 */

import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementaryColors,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  generateHarmonyColors,
  getAllHarmonySchemes,
  getContrastRatio,
  isDarkColor,
  getContrastTextColor,
  type HarmonyType
} from '../colorUtils';

describe('Color Conversion', () => {
  describe('hexToRgb', () => {
    it('should convert hex to rgb correctly', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });
  });

  describe('rgbToHex', () => {
    it('should convert rgb to hex correctly', () => {
      expect(rgbToHex(255, 0, 0)).toBe('#FF0000');
      expect(rgbToHex(0, 255, 0)).toBe('#00FF00');
      expect(rgbToHex(0, 0, 255)).toBe('#0000FF');
      expect(rgbToHex(255, 255, 255)).toBe('#FFFFFF');
      expect(rgbToHex(0, 0, 0)).toBe('#000000');
    });

    it('should clamp values to 0-255 range', () => {
      expect(rgbToHex(300, -10, 128)).toBe('#FF0080');
    });
  });

  describe('rgbToHsl', () => {
    it('should convert rgb to hsl correctly', () => {
      expect(rgbToHsl(255, 0, 0)).toEqual({ h: 0, s: 100, l: 50 });
      expect(rgbToHsl(0, 255, 0)).toEqual({ h: 120, s: 100, l: 50 });
      expect(rgbToHsl(0, 0, 255)).toEqual({ h: 240, s: 100, l: 50 });
      expect(rgbToHsl(255, 255, 255)).toEqual({ h: 0, s: 0, l: 100 });
      expect(rgbToHsl(0, 0, 0)).toEqual({ h: 0, s: 0, l: 0 });
    });
  });

  describe('hslToRgb', () => {
    it('should convert hsl to rgb correctly', () => {
      expect(hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 });
      expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
      expect(hslToRgb(240, 100, 50)).toEqual({ r: 0, g: 0, b: 255 });
      expect(hslToRgb(0, 0, 100)).toEqual({ r: 255, g: 255, b: 255 });
      expect(hslToRgb(0, 0, 0)).toEqual({ r: 0, g: 0, b: 0 });
    });
  });

  describe('hexToHsl and hslToHex', () => {
    it('should convert between hex and hsl correctly', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      testColors.forEach(color => {
        const hsl = hexToHsl(color);
        const backToHex = hslToHex(hsl.h, hsl.s, hsl.l);
        expect(backToHex).toBe(color);
      });
    });
  });
});

describe('Color Harmony', () => {
  const testColor = '#FF0000'; // Red

  describe('getComplementaryColors', () => {
    it('should return base color and its complementary', () => {
      const colors = getComplementaryColors(testColor);
      expect(colors).toHaveLength(2);
      expect(colors[0]).toBe(testColor);
      // Complementary of red should be cyan (approximately)
      expect(colors[1]).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('getAnalogousColors', () => {
    it('should return analogous colors', () => {
      const colors = getAnalogousColors(testColor);
      expect(colors).toHaveLength(3);
      expect(colors[1]).toBe(testColor); // Base color in the middle
    });
  });

  describe('getTriadicColors', () => {
    it('should return triadic colors', () => {
      const colors = getTriadicColors(testColor);
      expect(colors).toHaveLength(3);
      expect(colors[0]).toBe(testColor);
    });
  });

  describe('getSplitComplementaryColors', () => {
    it('should return split complementary colors', () => {
      const colors = getSplitComplementaryColors(testColor);
      expect(colors).toHaveLength(3);
      expect(colors[0]).toBe(testColor);
    });
  });

  describe('getTetradicColors', () => {
    it('should return tetradic colors', () => {
      const colors = getTetradicColors(testColor);
      expect(colors).toHaveLength(4);
      expect(colors[0]).toBe(testColor);
    });
  });

  describe('getMonochromaticColors', () => {
    it('should return monochromatic colors', () => {
      const colors = getMonochromaticColors(testColor);
      expect(colors).toHaveLength(5);
      expect(colors[2]).toBe(testColor); // Base color in the middle
    });
  });

  describe('generateHarmonyColors', () => {
    it('should generate colors for all harmony types', () => {
      const types: HarmonyType[] = ['complementary', 'analogous', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'];
      types.forEach(type => {
        const colors = generateHarmonyColors(testColor, type);
        expect(colors.length).toBeGreaterThan(0);
        expect(colors[0]).toBe(testColor);
      });
    });
  });

  describe('getAllHarmonySchemes', () => {
    it('should return all harmony schemes', () => {
      const schemes = getAllHarmonySchemes(testColor);
      expect(schemes).toHaveLength(6);
      schemes.forEach(scheme => {
        expect(scheme).toHaveProperty('type');
        expect(scheme).toHaveProperty('name');
        expect(scheme).toHaveProperty('colors');
        expect(scheme.colors.length).toBeGreaterThan(0);
      });
    });
  });
});

describe('Color Utilities', () => {
  describe('getContrastRatio', () => {
    it('should calculate contrast ratio correctly', () => {
      // Black and white should have maximum contrast
      const blackWhiteContrast = getContrastRatio('#000000', '#FFFFFF');
      expect(blackWhiteContrast).toBeGreaterThan(20);

      // Same colors should have minimum contrast
      const sameColorContrast = getContrastRatio('#FF0000', '#FF0000');
      expect(sameColorContrast).toBe(1);
    });
  });

  describe('isDarkColor', () => {
    it('should correctly identify dark colors', () => {
      expect(isDarkColor('#000000')).toBe(true);
      expect(isDarkColor('#333333')).toBe(true);
      expect(isDarkColor('#FFFFFF')).toBe(false);
      expect(isDarkColor('#FFFF00')).toBe(false);
    });
  });

  describe('getContrastTextColor', () => {
    it('should return appropriate text color', () => {
      expect(getContrastTextColor('#000000')).toBe('#FFFFFF');
      expect(getContrastTextColor('#FFFFFF')).toBe('#000000');
    });
  });
});

// 运行测试的辅助函数
export function runTests() {
  console.log('Running colorUtils tests...\n');

  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => void) {
    try {
      fn();
      console.log(`✓ ${name}`);
      passed++;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`✗ ${name}`);
      console.error(`  ${errorMessage}`);
      failed++;
    }
  }

  function expect(actual: unknown) {
    return {
      toEqual(expected: unknown) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
        }
      },
      toBe(expected: unknown) {
        if (actual !== expected) {
          throw new Error(`Expected ${expected} but got ${actual}`);
        }
      },
      toMatch(pattern: RegExp) {
        if (typeof actual !== 'string' || !pattern.test(actual)) {
          throw new Error(`Expected ${actual} to match ${pattern}`);
        }
      },
      toHaveLength(expected: number) {
        if (!Array.isArray(actual) || actual.length !== expected) {
          throw new Error(`Expected length ${expected} but got ${Array.isArray(actual) ? actual.length : 'not an array'}`);
        }
      },
      toBeGreaterThan(expected: number) {
        if (typeof actual !== 'number' || !(actual > expected)) {
          throw new Error(`Expected ${actual} to be greater than ${expected}`);
        }
      },
      toHaveProperty(key: string) {
        if (typeof actual !== 'object' || actual === null || !(key in actual)) {
          throw new Error(`Expected object to have property ${key}`);
        }
      }
    };
  }

  // Basic conversion tests
  test('hexToRgb converts #FF0000 correctly', () => {
    expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
  });

  test('rgbToHex converts (255, 0, 0) correctly', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#FF0000');
  });

  test('hexToHsl and hslToHex are inverse operations', () => {
    const original = '#FF5733';
    const hsl = hexToHsl(original);
    const converted = hslToHex(hsl.h, hsl.s, hsl.l);
    expect(converted).toBe(original);
  });

  // Harmony tests
  test('getComplementaryColors returns 2 colors', () => {
    expect(getComplementaryColors('#FF0000')).toHaveLength(2);
  });

  test('getAnalogousColors returns 3 colors', () => {
    expect(getAnalogousColors('#FF0000')).toHaveLength(3);
  });

  test('getTriadicColors returns 3 colors', () => {
    expect(getTriadicColors('#FF0000')).toHaveLength(3);
  });

  test('getTetradicColors returns 4 colors', () => {
    expect(getTetradicColors('#FF0000')).toHaveLength(4);
  });

  test('getMonochromaticColors returns 5 colors', () => {
    expect(getMonochromaticColors('#FF0000')).toHaveLength(5);
  });

  // Contrast tests
  test('Black and white have high contrast', () => {
    expect(getContrastRatio('#000000', '#FFFFFF')).toBeGreaterThan(20);
  });

  test('isDarkColor identifies black as dark', () => {
    expect(isDarkColor('#000000')).toBe(true);
  });

  test('isDarkColor identifies white as light', () => {
    expect(isDarkColor('#FFFFFF')).toBe(false);
  });

  console.log(`\nTests completed: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}

// 如果直接运行此文件，执行测试
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).runColorTests = runTests;
}

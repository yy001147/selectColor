/**
 * 色彩工具函数测试
 * 运行测试: npm test
 */

import { 
  hexToHsl, 
  hslToHex, 
  generateColorHarmonies, 
  generateRecommendedPair,
  getColorWheelPosition,
  getHslFromPosition
} from '../colorUtils';

describe('Color Utilities', () => {
  
  describe('hexToHsl', () => {
    it('should convert pure red correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert pure green correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert pure blue correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert white correctly', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.s).toBe(0);
      expect(result.l).toBe(100);
    });

    it('should convert black correctly', () => {
      const result = hexToHsl('#000000');
      expect(result.s).toBe(0);
      expect(result.l).toBe(0);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to hex correctly for red', () => {
      const result = hslToHex({ h: 0, s: 100, l: 50 });
      expect(result).toBe('#FF0000');
    });

    it('should convert HSL to hex correctly for green', () => {
      const result = hslToHex({ h: 120, s: 100, l: 50 });
      expect(result).toBe('#00FF00');
    });

    it('should convert HSL to hex correctly for blue', () => {
      const result = hslToHex({ h: 240, s: 100, l: 50 });
      expect(result).toBe('#0000FF');
    });

    it('should handle round-trip conversion', () => {
      const originalHex = '#5135FF';
      const hsl = hexToHsl(originalHex);
      const convertedHex = hslToHex(hsl);
      expect(convertedHex).toBe(originalHex);
    });
  });

  describe('generateColorHarmonies', () => {
    it('should generate 6 different harmony types', () => {
      const harmonies = generateColorHarmonies({ h: 240, s: 100, l: 50 });
      expect(harmonies).toHaveLength(6);
      
      const names = harmonies.map(h => h.name);
      expect(names).toContain('互补色');
      expect(names).toContain('类比色');
      expect(names).toContain('三分色');
      expect(names).toContain('分裂互补');
      expect(names).toContain('四角形');
      expect(names).toContain('单色');
    });

    it('should include base color in all harmonies', () => {
      const baseColor = { h: 180, s: 80, l: 50 };
      const baseHex = hslToHex(baseColor);
      const harmonies = generateColorHarmonies(baseColor);
      
      // 互补色应该包含原色
      const complementary = harmonies.find(h => h.name === '互补色');
      expect(complementary?.colors).toContain(baseHex);
    });

    it('should generate correct complementary color', () => {
      const baseColor = { h: 0, s: 100, l: 50 }; // Red
      const harmonies = generateColorHarmonies(baseColor);
      const complementary = harmonies.find(h => h.name === '互补色');
      
      // 红色的互补色应该是青色 (180度)
      expect(complementary?.colors).toContain('#00FFFF');
    });

    it('should generate correct triadic colors', () => {
      const baseColor = { h: 0, s: 100, l: 50 }; // Red
      const harmonies = generateColorHarmonies(baseColor);
      const triadic = harmonies.find(h => h.name === '三分色');
      
      expect(triadic?.colors).toHaveLength(3);
      expect(triadic?.colors).toContain('#FF0000');
      expect(triadic?.colors).toContain('#00FF00'); // 120度
      expect(triadic?.colors).toContain('#0000FF'); // 240度
    });
  });

  describe('generateRecommendedPair', () => {
    it('should return primary color as provided', () => {
      const result = generateRecommendedPair('#FF0000');
      expect(result.primary).toBe('#FF0000');
    });

    it('should return complementary color as secondary', () => {
      const result = generateRecommendedPair('#FF0000');
      expect(result.harmonyType).toBe('互补色');
      // 红色的互补色应该是青色
      expect(result.secondary).toBe('#00FFFF');
    });

    it('should handle different base colors', () => {
      const blueResult = generateRecommendedPair('#0000FF');
      expect(blueResult.primary).toBe('#0000FF');
      // 蓝色的互补色应该是黄色
      expect(blueResult.secondary).toBe('#FFFF00');
    });
  });

  describe('getColorWheelPosition', () => {
    it('should return center for zero saturation', () => {
      const pos = getColorWheelPosition(0, 0, 100);
      expect(pos.x).toBe(100);
      expect(pos.y).toBe(100);
    });

    it('should return correct position for red at top', () => {
      const pos = getColorWheelPosition(0, 100, 100);
      expect(pos.x).toBe(100);
      expect(pos.y).toBeCloseTo(0, 0);
    });

    it('should return correct position for green', () => {
      const pos = getColorWheelPosition(120, 100, 100);
      expect(pos.x).toBeGreaterThan(100);
      expect(pos.y).toBeGreaterThan(100);
    });
  });

  describe('getHslFromPosition', () => {
    it('should return zero saturation at center', () => {
      const result = getHslFromPosition(100, 100, 100);
      expect(result.s).toBe(0);
    });

    it('should return max saturation at edge', () => {
      const result = getHslFromPosition(100, 0, 100); // Top center
      expect(result.s).toBe(100);
    });

    it('should return correct hue for top position', () => {
      const result = getHslFromPosition(100, 0, 100);
      expect(result.h).toBe(0); // Red at top
    });
  });
});

// 手动运行测试的辅助函数
export function runManualTests() {
  console.log('=== 运行色彩工具函数手动测试 ===\n');

  // 测试 1: HEX 转 HSL
  console.log('1. HEX 转 HSL 测试:');
  const redHsl = hexToHsl('#FF0000');
  console.log(`   #FF0000 -> HSL(${redHsl.h}, ${redHsl.s}%, ${redHsl.l}%)`);
  console.log(`   期望: HSL(0, 100%, 50%)`);
  console.log(`   结果: ${redHsl.h === 0 && redHsl.s === 100 && redHsl.l === 50 ? '✓ 通过' : '✗ 失败'}\n`);

  // 测试 2: HSL 转 HEX
  console.log('2. HSL 转 HEX 测试:');
  const redHex = hslToHex({ h: 0, s: 100, l: 50 });
  console.log(`   HSL(0, 100%, 50%) -> ${redHex}`);
  console.log(`   期望: #FF0000`);
  console.log(`   结果: ${redHex === '#FF0000' ? '✓ 通过' : '✗ 失败'}\n`);

  // 测试 3: 色彩和谐生成
  console.log('3. 色彩和谐生成测试:');
  const harmonies = generateColorHarmonies({ h: 240, s: 100, l: 50 });
  console.log(`   生成了 ${harmonies.length} 种和谐配色方案:`);
  harmonies.forEach(h => {
    console.log(`   - ${h.name}: ${h.colors.join(', ')}`);
  });
  console.log(`   结果: ${harmonies.length === 6 ? '✓ 通过' : '✗ 失败'}\n`);

  // 测试 4: 推荐配色
  console.log('4. 推荐配色测试:');
  const recommendation = generateRecommendedPair('#FF0000');
  console.log(`   主色: ${recommendation.primary}`);
  console.log(`   推荐搭配: ${recommendation.secondary}`);
  console.log(`   和谐类型: ${recommendation.harmonyType}`);
  console.log(`   期望搭配: #00FFFF (青色，红色的互补色)`);
  console.log(`   结果: ${recommendation.secondary === '#00FFFF' ? '✓ 通过' : '✗ 失败'}\n`);

  // 测试 5: 色轮位置计算
  console.log('5. 色轮位置计算测试:');
  const pos = getColorWheelPosition(0, 100, 100);
  console.log(`   色相0°, 饱和度100%, 半径100 -> 位置(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`);
  console.log(`   期望: (100, 0) - 顶部`);
  console.log(`   结果: ${pos.x === 100 && pos.y < 1 ? '✓ 通过' : '✗ 失败'}\n`);

  console.log('=== 测试完成 ===');
}

// 如果在浏览器环境中运行，可以调用此函数
if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as unknown as { runColorTests: typeof runManualTests }).runColorTests = runManualTests;
}

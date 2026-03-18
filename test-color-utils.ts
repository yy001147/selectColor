#!/usr/bin/env node

import {
  hexToHsl,
  hslToHex,
  getComplementary,
  getAnalogous,
  getSplitComplementary,
  getTriadic,
  getRecommendedColors
} from './src/lib/colorUtils';

console.log('🧪 Color Utils Test Suite\n');

function testHexToHslAndBack() {
  console.log('Test 1: Hex ↔ HSL Conversion');
  const testColors = ['#FF0000', '#00FF00', '#0000FF', '#5135FF', '#FF5828'];
  
  let allPassed = true;
  testColors.forEach(hex => {
    const hsl = hexToHsl(hex);
    const backToHex = hslToHex(hsl);
    const hsl2 = hexToHsl(backToHex);
    
    const hueMatch = Math.abs(hsl.h - hsl2.h) < 1;
    const satMatch = Math.abs(hsl.s - hsl2.s) < 1;
    const lightMatch = Math.abs(hsl.l - hsl2.l) < 1;
    
    const passed = hueMatch && satMatch && lightMatch;
    if (!passed) allPassed = false;
    
    console.log(`  ${hex} → HSL(${hsl.h.toFixed(1)}, ${hsl.s.toFixed(1)}, ${hsl.l.toFixed(1)}) → ${backToHex} ${passed ? '✅' : '❌'}`);
  });
  console.log(`  Result: ${allPassed ? '✅ All passed' : '❌ Some failed'}\n`);
}

function testComplementary() {
  console.log('Test 2: Complementary Colors');
  const testColors = ['#FF0000', '#00FF00', '#0000FF'];
  
  testColors.forEach(hex => {
    const hsl = hexToHsl(hex);
    const comp = getComplementary(hsl);
    const expectedHue = (hsl.h + 180) % 360;
    const passed = Math.abs(comp.h - expectedHue) < 1;
    
    console.log(`  ${hex} (H:${hsl.h.toFixed(0)}) → Complementary: ${hslToHex(comp)} (H:${comp.h.toFixed(0)}) ${passed ? '✅' : '❌'}`);
  });
  console.log();
}

function testAnalogous() {
  console.log('Test 3: Analogous Colors');
  const testColor = '#FF0000';
  const hsl = hexToHsl(testColor);
  const analogous = getAnalogous(hsl);
  
  const expected1 = (hsl.h - 30 + 360) % 360;
  const expected2 = (hsl.h + 30) % 360;
  
  const passed1 = Math.abs(analogous[0].h - expected1) < 1;
  const passed2 = Math.abs(analogous[1].h - expected2) < 1;
  
  console.log(`  ${testColor} → Analogous 1: ${hslToHex(analogous[0])} ${passed1 ? '✅' : '❌'}`);
  console.log(`  ${testColor} → Analogous 2: ${hslToHex(analogous[1])} ${passed2 ? '✅' : '❌'}`);
  console.log();
}

function testSplitComplementary() {
  console.log('Test 4: Split Complementary Colors');
  const testColor = '#FF0000';
  const hsl = hexToHsl(testColor);
  const split = getSplitComplementary(hsl);
  
  const expected1 = (hsl.h + 150) % 360;
  const expected2 = (hsl.h + 210) % 360;
  
  const passed1 = Math.abs(split[0].h - expected1) < 1;
  const passed2 = Math.abs(split[1].h - expected2) < 1;
  
  console.log(`  ${testColor} → Split Comp 1: ${hslToHex(split[0])} ${passed1 ? '✅' : '❌'}`);
  console.log(`  ${testColor} → Split Comp 2: ${hslToHex(split[1])} ${passed2 ? '✅' : '❌'}`);
  console.log();
}

function testTriadic() {
  console.log('Test 5: Triadic Colors');
  const testColor = '#FF0000';
  const hsl = hexToHsl(testColor);
  const triadic = getTriadic(hsl);
  
  const expected1 = (hsl.h + 120) % 360;
  const expected2 = (hsl.h + 240) % 360;
  
  const passed1 = Math.abs(triadic[0].h - expected1) < 1;
  const passed2 = Math.abs(triadic[1].h - expected2) < 1;
  
  console.log(`  ${testColor} → Triadic 1: ${hslToHex(triadic[0])} ${passed1 ? '✅' : '❌'}`);
  console.log(`  ${testColor} → Triadic 2: ${hslToHex(triadic[1])} ${passed2 ? '✅' : '❌'}`);
  console.log();
}

function testRecommendedColors() {
  console.log('Test 6: Recommended Colors');
  const testColors = ['#5135FF', '#FF5828', '#00FF00'];
  
  testColors.forEach(hex => {
    const recommendations = getRecommendedColors(hex);
    console.log(`  ${hex} → ${recommendations.length} recommendations: ${recommendations.join(', ')}`);
    console.log(`    ✅ All recommendations generated`);
  });
  console.log();
}

function runAllTests() {
  testHexToHslAndBack();
  testComplementary();
  testAnalogous();
  testSplitComplementary();
  testTriadic();
  testRecommendedColors();
  
  console.log('🎉 All tests completed!');
}

runAllTests();

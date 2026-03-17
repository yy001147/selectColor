'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle, XCircle, Play, RotateCcw } from 'lucide-react';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export default function TestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [summary, setSummary] = useState({ passed: 0, failed: 0 });

  const runAllTests = () => {
    setIsRunning(true);
    setResults([]);

    // 使用 setTimeout 让 UI 有机会更新
    setTimeout(() => {
      const testResults: TestResult[] = [];
      let passed = 0;
      let failed = 0;

      function test(name: string, fn: () => void) {
        try {
          fn();
          testResults.push({ name, passed: true });
          passed++;
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          testResults.push({ name, passed: false, error: errorMessage });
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
              throw new Error(`Expected length ${expected}`);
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

      // 动态导入 colorUtils 模块
      import('@/lib/colorUtils').then(({
        hexToRgb, rgbToHex, hexToHsl, hslToHex,
        getComplementaryColors, getAnalogousColors, getTriadicColors,
        getTetradicColors, getMonochromaticColors, getAllHarmonySchemes,
        getContrastRatio, isDarkColor
      }) => {
        // 颜色转换测试
        test('hexToRgb converts #FF0000 correctly', () => {
          expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
        });

        test('hexToRgb converts #00FF00 correctly', () => {
          expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
        });

        test('hexToRgb converts #0000FF correctly', () => {
          expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
        });

        test('rgbToHex converts (255, 0, 0) correctly', () => {
          expect(rgbToHex(255, 0, 0)).toBe('#FF0000');
        });

        test('rgbToHex converts (0, 255, 0) correctly', () => {
          expect(rgbToHex(0, 255, 0)).toBe('#00FF00');
        });

        test('rgbToHex converts (0, 0, 255) correctly', () => {
          expect(rgbToHex(0, 0, 255)).toBe('#0000FF');
        });

        test('hexToHsl and hslToHex are inverse operations for red', () => {
          const original = '#FF0000';
          const hsl = hexToHsl(original);
          const converted = hslToHex(hsl.h, hsl.s, hsl.l);
          expect(converted).toBe(original);
        });

        test('hexToHsl and hslToHex are inverse operations for green', () => {
          const original = '#00FF00';
          const hsl = hexToHsl(original);
          const converted = hslToHex(hsl.h, hsl.s, hsl.l);
          expect(converted).toBe(original);
        });

        test('hexToHsl and hslToHex are inverse operations for blue', () => {
          const original = '#0000FF';
          const hsl = hexToHsl(original);
          const converted = hslToHex(hsl.h, hsl.s, hsl.l);
          expect(converted).toBe(original);
        });

        // 色彩和谐测试
        test('getComplementaryColors returns 2 colors', () => {
          expect(getComplementaryColors('#FF0000')).toHaveLength(2);
        });

        test('getComplementaryColors includes base color', () => {
          const colors = getComplementaryColors('#FF0000');
          expect(colors[0]).toBe('#FF0000');
        });

        test('getAnalogousColors returns 3 colors', () => {
          expect(getAnalogousColors('#FF0000')).toHaveLength(3);
        });

        test('getAnalogousColors includes base color in middle', () => {
          const colors = getAnalogousColors('#FF0000');
          expect(colors[1]).toBe('#FF0000');
        });

        test('getTriadicColors returns 3 colors', () => {
          expect(getTriadicColors('#FF0000')).toHaveLength(3);
        });

        test('getTriadicColors includes base color', () => {
          const colors = getTriadicColors('#FF0000');
          expect(colors[0]).toBe('#FF0000');
        });

        test('getTetradicColors returns 4 colors', () => {
          expect(getTetradicColors('#FF0000')).toHaveLength(4);
        });

        test('getTetradicColors includes base color', () => {
          const colors = getTetradicColors('#FF0000');
          expect(colors[0]).toBe('#FF0000');
        });

        test('getMonochromaticColors returns 5 colors', () => {
          expect(getMonochromaticColors('#FF0000')).toHaveLength(5);
        });

        test('getMonochromaticColors includes base color in middle', () => {
          const colors = getMonochromaticColors('#FF0000');
          expect(colors[2]).toBe('#FF0000');
        });

        test('getAllHarmonySchemes returns 6 schemes', () => {
          expect(getAllHarmonySchemes('#FF0000')).toHaveLength(6);
        });

        // 对比度测试
        test('Black and white have high contrast (>20)', () => {
          expect(getContrastRatio('#000000', '#FFFFFF')).toBeGreaterThan(20);
        });

        test('Same colors have contrast of 1', () => {
          expect(getContrastRatio('#FF0000', '#FF0000')).toBe(1);
        });

        test('isDarkColor identifies black as dark', () => {
          expect(isDarkColor('#000000')).toBe(true);
        });

        test('isDarkColor identifies dark gray as dark', () => {
          expect(isDarkColor('#333333')).toBe(true);
        });

        test('isDarkColor identifies white as light', () => {
          expect(isDarkColor('#FFFFFF')).toBe(false);
        });

        test('isDarkColor identifies yellow as light', () => {
          expect(isDarkColor('#FFFF00')).toBe(false);
        });

        // 更新结果
        setResults(testResults);
        setSummary({ passed, failed });
        setIsRunning(false);
      });
    }, 100);
  };

  useEffect(() => {
    // 页面加载时自动运行测试
    runAllTests();
  }, []);

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            Color Utils Test Suite
          </h1>
          <p className="text-lg text-muted-foreground">
            测试色彩工具库的各项功能
          </p>
        </div>

        {/* Summary Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">通过</p>
                  <p className="text-2xl font-bold">{summary.passed}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="w-6 h-6 text-red-500" />
                <div>
                  <p className="text-sm text-muted-foreground">失败</p>
                  <p className="text-2xl font-bold">{summary.failed}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">
                    {summary.passed + summary.failed > 0 
                      ? Math.round((summary.passed / (summary.passed + summary.failed)) * 100) 
                      : 0}%
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">通过率</p>
                  <p className="text-2xl font-bold">
                    {summary.passed + summary.failed > 0 
                      ? Math.round((summary.passed / (summary.passed + summary.failed)) * 100) 
                      : 0}%
                  </p>
                </div>
              </div>
            </div>
            <Button
              onClick={runAllTests}
              disabled={isRunning}
              className="gap-2"
            >
              {isRunning ? (
                <>
                  <RotateCcw className="w-4 h-4 animate-spin" />
                  运行中...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  重新运行
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Test Results */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">测试结果</h2>
          {results.length === 0 && !isRunning && (
            <p className="text-muted-foreground">点击&quot;重新运行&quot;开始测试</p>
          )}
          {isRunning && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-muted border-t-primary"></div>
            </div>
          )}
          <div className="space-y-2">
            {results.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  result.passed 
                    ? 'bg-green-50/50 border-green-200 dark:bg-green-900/10 dark:border-green-800' 
                    : 'bg-red-50/50 border-red-200 dark:bg-red-900/10 dark:border-red-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  {result.passed ? (
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium ${
                      result.passed ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
                    }`}>
                      {result.name}
                    </p>
                    {result.error && (
                      <p className="text-sm text-red-600 dark:text-red-400 mt-1 font-mono">
                        {result.error}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Test Info */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">测试说明</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>本测试页面用于验证色彩工具库的各项功能是否正常工作，包括：</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>颜色格式转换（HEX ↔ RGB ↔ HSL）</li>
              <li>色彩和谐算法（互补色、类似色、三角色等）</li>
              <li>对比度计算</li>
              <li>颜色亮度判断</li>
            </ul>
            <p className="mt-4">
              所有测试用例均在浏览器环境中运行，确保色彩算法在实际使用中的正确性。
            </p>
          </div>
        </Card>

      </div>
    </div>
  );
}

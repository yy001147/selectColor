# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and an interactive color wheel featuring intelligent color harmony recommendations.

## Features

- **Interactive Color Wheel**: Visual color selection with an intuitive circular interface
- **Dual Selection Modes**:
  - **Free Selection Mode**: Manually select and position two colors anywhere on the color wheel
  - **Recommended Mode**: Select a primary color and get AI-powered color harmony recommendations
- **Color Harmony Algorithms**: Based on established color theory principles:
  - Complementary Colors (互补色)
  - Analogous Colors (类比色)
  - Triadic Colors (三分色)
  - Split Complementary (分裂互补)
  - Tetradic/Rectangle (四角形)
  - Monochromatic (单色)
- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Smart Gradient Generation**: Automatically generates smooth 4-color gradients from your selections
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Theory & Algorithms

This application implements classic color harmony rules based on the HSL (Hue, Saturation, Lightness) color wheel:

### Color Harmony Types

1. **Complementary (互补色)**: Colors opposite each other on the color wheel (180° apart). Creates high contrast and vibrant looks.

2. **Analogous (类比色)**: Colors adjacent to each other on the color wheel (±30°). Creates serene and comfortable designs.

3. **Triadic (三分色)**: Three colors evenly spaced around the color wheel (120° apart). Offers strong visual contrast while maintaining balance.

4. **Split Complementary (分裂互补)**: A base color plus two colors adjacent to its complement. Provides high contrast with less tension.

5. **Tetradic/Rectangle (四角形)**: Four colors arranged in two complementary pairs. Creates rich, complex color schemes.

6. **Monochromatic (单色)**: Variations of a single hue using different saturation and lightness levels. Creates clean, elegant designs.

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Testing

Run the built-in test suite to verify color algorithms and utilities:

```bash
# Start the development server first
npm run dev

# Then visit the test page
open http://localhost:3000/test
```

The test page validates:
- HEX ↔ HSL color conversions
- Color harmony generation algorithms
- Complementary and triadic color calculations
- Color wheel position calculations
- Gradient color generation

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Project Structure

```
src/
├── app/
│   ├── api/           # API route for SVG generation
│   ├── test/          # Test page for color algorithms
│   ├── globals.css    # Global styles
│   ├── layout.tsx     # Root layout
│   └── page.tsx       # Main gradient generator page
├── components/
│   ├── ColorWheel.tsx # Interactive color wheel component
│   └── ui/            # UI components (Button, Card, Input)
├── hooks/
│   └── useGradientGenerator.tsx  # Gradient generation logic
├── lib/
│   ├── colorUtils.ts  # Color conversion & harmony algorithms
│   ├── constants.ts   # Color presets
│   └── utils.ts       # Utility functions
```

## How to Use

### Using the Color Wheel

1. **Select Mode**: Choose between "Free Selection" (自由选择) or "Recommended" (推荐搭配) mode
2. **Free Selection Mode**:
   - Drag either color dot on the wheel
   - Position colors anywhere you like
   - The gradient updates in real-time
3. **Recommended Mode**:
   - Drag the primary color (主色) to your desired hue
   - The system automatically recommends a harmonious secondary color
   - Choose from 6 different harmony types:
     - Complementary, Analogous, Triadic, Split Complementary, Tetradic, Monochromatic

### Manual Color Adjustment

- Use the color list below the wheel to fine-tune individual colors
- Add up to 8 colors for complex gradients
- Remove colors by clicking the trash icon

### Presets

Click on any preset card to instantly apply a professionally designed color combination.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Color Theory References

- [Color Wheel Theory - Adobe](https://www.adobe.com/creativecloud/design/discover/color-wheel.html)
- [Color Harmony - Wikipedia](https://en.wikipedia.org/wiki/Harmony_(color))
- [HSL and HSV Color Models](https://en.wikipedia.org/wiki/HSL_and_HSV)

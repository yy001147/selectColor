# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Select colors visually using an intuitive color wheel interface
- **Dual Selection Modes**:
  - **Free Selection Mode**: Manually pick and add colors to your palette
  - **Recommendation Mode**: Select a base color and let the system suggest harmonious color combinations using color theory
- **Color Harmony Algorithms**: Built-in support for complementary, analogous, triadic, split-complementary, tetradic, and monochromatic color schemes
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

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

## Testing

Run the test suite to verify color utility functions:

```bash
# Start the development server first
npm run dev

# Then open the test page in your browser
open http://localhost:3000/test
```

The test page will automatically run all tests and display the results, including:
- Color conversion tests (HEX ↔ RGB ↔ HSL)
- Color harmony algorithm tests
- Contrast ratio calculations
- Color brightness detection

## Color Selection Features

### Free Selection Mode
- Click and drag on the color wheel to select any color
- Adjust lightness using the slider
- Add colors individually to build your custom palette
- Remove colors by clicking the trash icon

### Recommendation Mode
- Select a base color on the wheel
- Choose from 6 color harmony schemes:
  - **Complementary**: Colors opposite each other on the color wheel (180° apart)
  - **Analogous**: Colors adjacent to each other on the color wheel (±30°)
  - **Triadic**: Three colors equally spaced on the color wheel (120° apart)
  - **Split-Complementary**: Base color plus two colors adjacent to its complement
  - **Tetradic**: Four colors arranged in two complementary pairs (90° apart)
  - **Monochromatic**: Variations of a single hue with different lightness/saturation
- The system automatically generates harmonious color palettes based on color theory

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for gradient generation
│   ├── test/
│   │   └── page.tsx          # Test page for color utilities
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main gradient generator page
├── components/
│   ├── ui/                   # UI components (Button, Card, Input)
│   ├── ColorWheel.tsx        # Interactive color wheel component
│   └── ColorPicker.tsx       # Color picker with dual modes
├── hooks/
│   └── useGradientGenerator.tsx  # Hook for gradient generation logic
└── lib/
    ├── services/
    │   └── gradientGenerator.ts  # SVG gradient generation service
    ├── __tests__/
    │   └── colorUtils.test.ts    # Test suite for color utilities
    ├── colorUtils.ts         # Color theory algorithms and utilities
    ├── constants.ts          # Color presets and constants
    └── utils.ts              # General utility functions
```

## Color Theory Implementation

The application implements standard color theory algorithms:

- **HSL Color Model**: Used for intuitive color manipulation
- **Color Wheel**: 360-degree hue representation with saturation and lightness control
- **Harmony Rules**: Mathematical relationships between colors based on their positions on the color wheel
- **Contrast Calculation**: WCAG-compliant relative luminance calculations

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Changelog

### v2.0.0 - Color Wheel & Recommendation System
- **New Features**:
  - Added interactive color wheel for visual color selection
  - Implemented dual-mode color selection (Free & Recommendation)
  - Added 6 color harmony algorithms based on color theory
  - Created comprehensive test suite for color utilities
  - Added test page at `/test` for verification

- **Improvements**:
  - Replaced individual color inputs with unified color picker interface
  - Enhanced user experience with real-time color preview
  - Added lightness adjustment slider
  - Improved color palette management

- **Technical**:
  - Implemented HSL color space conversions
  - Added color theory utility functions
  - Created modular component architecture
  - Added comprehensive test coverage

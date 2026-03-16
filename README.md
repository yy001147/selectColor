# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Choose colors from an intuitive color wheel interface
- **Dual Color Selection**: Select two primary colors simultaneously on the same wheel
- **Free Selection Mode**: Customize both colors independently with full control
- **Recommended Selection Mode**: Get smart color combination recommendations based on color theory
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Recommendation Algorithm

The recommended selection mode uses well-established color theory principles to suggest harmonious color combinations:

1. **Complementary Colors**: Colors opposite each other on the color wheel (high contrast, vibrant)
2. **Analogous Colors**: Colors adjacent to each other on the wheel (harmonious, cohesive)
3. **Triadic Colors**: Three colors equally spaced around the wheel (balanced, dynamic)
4. **Split Complementary**: A base color plus two colors adjacent to its complement (versatile, less jarring)
5. **Monochromatic**: Shades, tones, and tints of a single hue (elegant, minimalist)

The `getBestColorCombination` function intelligently selects the most appropriate scheme based on the primary color's saturation and value characteristics.

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Usage

### Color Selection Modes

1. **Free Selection Mode**
   - Drag the two markers on the color wheel to select any colors
   - Click on either color preview box to activate it for editing
   - Use the color picker or manual hex input for precise color control

2. **Recommended Selection Mode**
   - Choose a primary color using the color picker or hex input
   - Browse through 5 professionally designed color combination schemes
   - Click on any recommendation to apply it instantly
   - The "Best Combination" is automatically selected based on color theory

### Tips
- For vibrant colors, complementary colors work best
- For a more subtle look, try analogous or monochromatic schemes
- You can still add up to 6 additional colors for complex gradients
- Use the "Randomize" button to explore unexpected color combinations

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

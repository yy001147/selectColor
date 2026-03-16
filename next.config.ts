import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
};

export default nextConfig;

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
// 仅在非 Windows 环境或明确需要时启用
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// 检查是否在 Cloudflare 环境或需要绑定
const shouldInitCloudflare = process.env.ENABLE_CLOUDFLARE_DEV === 'true' || process.platform !== 'win32';

if (shouldInitCloudflare) {
	initOpenNextCloudflareForDev();
}

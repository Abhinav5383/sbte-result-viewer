import { execSync } from "node:child_process";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
	define: {
		__BUILD_ID__: JSON.stringify(getBuildId()),
	},

	plugins: [tailwindcss(), solid()],
	base: process.env.BASE_PATH,

	server: {
		proxy: {
			"/api": {
				// target: "http://localhost:3001",
				target: "https://sbte-results-api.kabhinav.dev",
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/api/, ""),
			},
		},
	},

	resolve: {
		tsconfigPaths: true,
	},
});

function getBuildId(): string {
	const sha = process.env.GITHUB_SHA?.trim();
	if (sha) return sha.slice(0, 7);

	try {
		return execSync("git rev-parse --short=7 HEAD", {
			stdio: ["ignore", "pipe", "ignore"],
		})
			.toString()
			.trim();
	} catch {
		return Date.now().toString(36);
	}
}

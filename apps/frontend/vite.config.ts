import { execSync } from "node:child_process";
import { copyFileSync } from "node:fs";
import path from "node:path";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

export default defineConfig({
	define: {
		__BUILD_ID__: JSON.stringify(getBuildId()),
	},

	plugins: [tailwindcss(), solid(), spa404Fallback()],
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
		alias: {
			"~": path.resolve(import.meta.dirname, "src"),
			"@app/shared": path.resolve(import.meta.dirname, "../shared/src"),
		},
	},
});

function spa404Fallback(): Plugin {
	let outDir = "dist";
	return {
		name: "spa-404-fallback",
		apply: "build",
		configResolved(config) {
			outDir = path.resolve(config.root, config.build.outDir);
		},
		closeBundle() {
			copyFileSync(path.join(outDir, "index.html"), path.join(outDir, "404.html"));
		},
	};
}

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

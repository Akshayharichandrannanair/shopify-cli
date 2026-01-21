import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import { resolve } from "path";

export default defineConfig({
    plugins: [preact()],
    build: {
        outDir: "../../extensions/countdown-timer-ext/assets",
        emptyOutDir: false, // Don't delete other assets
        lib: {
            entry: resolve(__dirname, "src/index.jsx"),
            name: "CountdownWidget",
            fileName: () => "widget.js",
            formats: ["iife"], // IIFE for immediate execution in browser
        },
        rollupOptions: {
            external: [], // Bundle everything
        },
        // Minify for production
        minify: true,
    },
    define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
    },
});

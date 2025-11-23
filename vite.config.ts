import path from "path";

import { defineConfig } from "vite";
import dtsPlugin from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    dtsPlugin({
      include: ["lib"],
      exclude: ["lib/**/*.test.ts", "lib/_/**.*"],
    }),
  ],
  build: {
    lib: {
      entry: path.resolve(__dirname, "lib/main.ts"),
      formats: ["es", "cjs"],
      name: "YOUR_LIBRARY_NAME",
      fileName: (format) => `YOUR_LIBRARY_NAME.${format}.js`,
    },
    rollupOptions: {
      output: {
        preserveModules: true,
        preserveModulesRoot: "lib",
        entryFileNames: "[name].[format].js",
      },
      external: (id: string) => {
        return id.includes("/_/") || id.includes("\\_\\");
      },
      treeshake: {
        moduleSideEffects: false,
      },
    },
  },
});

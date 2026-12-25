import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Three.js objects are mutable by design and are updated inside the frame loop,
    // which the React Compiler rules cannot tell apart from mutating React state.
    files: ["src/three/**"],
    rules: { "react-hooks/immutability": "off", "react-hooks/refs": "off", "react-hooks/purity": "off" },
  },
  globalIgnores([".next/**", "next-env.d.ts", "playwright-report/**", "test-results/**", ".lighthouse/**", "out/**", ".screenshots/**"]),
]);

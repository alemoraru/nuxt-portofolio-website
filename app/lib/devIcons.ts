import { normalizeTechName } from "@/lib/utils"

/**
 * Maps normalized tech names to their SVG icon filename when the two differ.
 * Any name not listed here is passed directly to DevIcon after normalization.
 * DevIcon falls back to a generic chip icon automatically if the SVG file does not exist.
 * The idea is to handle common abbreviations and variations that DevIcon does not recognize,
 * while still allowing for flexible input and gracefully resolving to a default icon when necessary.
 */
const iconExceptions: Record<string, string> = {
  ts: "typescript",
  js: "javascript",
  react: "reactjs",
  "react-native": "reactjs",
  reactnative: "reactjs",
  next: "nextjs",
  nuxt: "nuxtjs",
  node: "nodejs",
  "node-js": "nodejs",
  tailwind: "tailwindcss",
  springboot: "spring",
  "spring-boot": "spring",
  c: "c-sharp",
  csharp: "c-sharp",
  flask: "flask-dark",
  github: "github-dark",
  gcp: "google-cloud",
  "aws-iot": "aws",
  awsiot: "aws",
  vue: "vuejs",
  go: "golang",
  html: "html5",
  postgres: "postgresql",
  "robot-operating-system": "ros",
  "ros-robot-operating-system": "ros",
  "web3-js": "web3js",
  "oculus-sdk": "oculus",
}

/**
 * Maps a technology name to the name of its icon in `public/dev/` (without the `.svg`).
 * Normalizes the input, then checks the exceptions map for icon filename overrides.
 * @param techName - Name of the technology (e.g., "TypeScript", "ts", "React Native").
 * @returns The icon name to pass to DevIcon (e.g., "typescript", "reactjs").
 */
export function techToIconName(techName: string): string {
  const normalized = normalizeTechName(techName)
  return iconExceptions[normalized] ?? normalized
}

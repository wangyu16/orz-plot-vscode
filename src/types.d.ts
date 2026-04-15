// Allows importing .jsonc files as raw strings via esbuild text loader
declare module '*.jsonc' {
  const content: string;
  export default content;
}

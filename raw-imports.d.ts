/** Vite gives the text of a file when its import ends with `?raw`. */
declare module '*?raw' {
  const source: string;
  export default source;
}

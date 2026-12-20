const LANGUAGE_MAP: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  json: "json",
  md: "markdown",
  css: "css",
  scss: "scss",
  less: "less",
  html: "html",
  xml: "xml",
  yaml: "yaml",
  yml: "yaml",
  py: "python",
  rb: "ruby",
  go: "go",
  rs: "rust",
  c: "c",
  cpp: "cpp",
  h: "c",
  hpp: "cpp",
  java: "java",
  kt: "kotlin",
  swift: "swift",
  sh: "shell",
  bash: "shell",
  sql: "sql",
  graphql: "graphql",
  prisma: "prisma",
  svg: "xml",
  txt: "plaintext",
}

export function getFileExtension(path: string): string {
  const slashIdx = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"))
  const baseName = slashIdx >= 0 ? path.slice(slashIdx + 1) : path
  const dotIdx = baseName.lastIndexOf(".")
  if (dotIdx <= 0 || dotIdx === baseName.length - 1) return ""
  return baseName.slice(dotIdx + 1).toLowerCase()
}

export function getLanguageFromPath(path: string): string {
  const ext = getFileExtension(path)
  return Object.hasOwn(LANGUAGE_MAP, ext) ? LANGUAGE_MAP[ext]! : "plaintext"
}

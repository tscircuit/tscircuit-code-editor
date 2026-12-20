import { afterEach, expect, test } from "bun:test"
import { buildTree, isHiddenFile } from "../src/components/FileSidebar"
import { fuzzyMatch } from "../src/components/QuickOpen"
import { getFileExtension, getLanguageFromPath } from "../src/lib/language-map"
import { fetchWithCache } from "../src/lib/ts-lib-cache"

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

test("getFileExtension and getLanguageFromPath handle extensionless paths, dotfiles, and prototype keys", () => {
  expect(getFileExtension("Makefile")).toBe("")
  expect(getFileExtension("src/ts")).toBe("")
  expect(getFileExtension("dir.ts/README")).toBe("")
  expect(getFileExtension(".ts")).toBe("")
  expect(getFileExtension("src/index.tsx")).toBe("tsx")
  expect(getFileExtension("src\\components\\App.TS")).toBe("ts")

  expect(getLanguageFromPath("ts")).toBe("plaintext")
  expect(getLanguageFromPath("dir.ts/README")).toBe("plaintext")
  expect(getLanguageFromPath("foo.toString")).toBe("plaintext")
  expect(getLanguageFromPath("foo.constructor")).toBe("plaintext")
  expect(getLanguageFromPath("src/index.tsx")).toBe("typescript")
})

test("fetchWithCache keys Request inputs by URL and caches empty responses", async () => {
  const fetchedUrls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url
    fetchedUrls.push(url)
    if (url.endsWith("/empty.d.ts")) {
      return new Response("", { status: 200 })
    }
    return new Response(`// content for ${url}`, { status: 200 })
  }) as typeof fetch

  const first = await fetchWithCache(
    new Request("https://example.test/pkg/a.d.ts"),
  )
  const second = await fetchWithCache(
    new Request("https://example.test/pkg/b.d.ts"),
  )
  expect(await first.text()).toBe(
    "// content for https://example.test/pkg/a.d.ts",
  )
  expect(await second.text()).toBe(
    "// content for https://example.test/pkg/b.d.ts",
  )

  const empty1 = await fetchWithCache("https://example.test/pkg/empty.d.ts")
  const empty2 = await fetchWithCache("https://example.test/pkg/empty.d.ts")
  expect(await empty1.text()).toBe("")
  expect(await empty2.text()).toBe("")
  expect(
    fetchedUrls.filter((u) => u === "https://example.test/pkg/empty.d.ts"),
  ).toHaveLength(1)
})

test("fuzzyMatch does not reject valid matches in deeply nested directories", () => {
  const deepPath =
    "packages/very-long-workspace-name/src/features/editor/components/deeply/nested/workspace/subdirectory/path/with/many/segments/for/testing/long/directory/structures/a.tsx"
  const score = fuzzyMatch("ax", deepPath)
  expect(score).not.toBeNull()
  expect(score!).toBeGreaterThan(0)
})

test("FileSidebar treats leading ./ paths as visible and builds clean tree roots", () => {
  expect(isHiddenFile("./index.tsx")).toBe(false)
  expect(isHiddenFile("./src/App.tsx")).toBe(false)
  expect(isHiddenFile("./.env")).toBe(true)
  expect(isHiddenFile("src/.git/config")).toBe(true)

  const tree = buildTree([
    { path: "./src/index.tsx", content: "" },
    { path: "/README.md", content: "" },
  ])
  expect(tree.map((n) => n.name)).toEqual(["src", "README.md"])
})

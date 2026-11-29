import { describe, expect, it } from "vitest"
import { renderHook } from "@testing-library/react"
import { usePageMeta } from "@/hooks/usePageMeta"

const meta = (key: string) => document.head.querySelector<HTMLMetaElement>(`meta[name="${key}"],meta[property="${key}"]`)?.content

describe("usePageMeta", () => {
  it("sets the title, description and social tags", () => {
    renderHook(() => usePageMeta({ title: "All tours", description: "Browse tours" }))
    expect(document.title).toBe("All tours · TourPro")
    expect(meta("description")).toBe("Browse tours")
    expect(meta("og:title")).toBe("All tours · TourPro")
    expect(meta("robots")).toBe("index, follow")
  })

  it("marks private pages noindex and adds JSON-LD when given", () => {
    renderHook(() => usePageMeta({ title: "Sign in", noindex: true, jsonLd: { "@type": "Thing", name: "x" } }))
    expect(meta("robots")).toBe("noindex, nofollow")
    const ld = document.getElementById("page-jsonld")
    expect(JSON.parse(ld?.textContent ?? "{}").name).toBe("x")
  })
})

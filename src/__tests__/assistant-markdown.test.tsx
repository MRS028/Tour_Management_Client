import { afterEach, describe, expect, it } from "vitest"
import { cleanup, render } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { Markdown } from "@/components/assistant/chat-widget"

const renderMd = (text: string) =>
  render(
    <MemoryRouter>
      <Markdown text={text} />
    </MemoryRouter>,
  )

afterEach(cleanup)

describe("assistant Markdown", () => {
  it("renders bold text and site links", () => {
    const { container } = renderMd("Try **Sajek** — [Sajek Valley](/tours/sajek-valley)")
    expect(container.querySelector("strong")?.textContent).toBe("Sajek")
    const link = container.querySelector("a")
    expect(link?.getAttribute("href")).toBe("/tours/sajek-valley")
    expect(link?.textContent).toBe("Sajek Valley")
  })

  it("does not make external links clickable", () => {
    const { container } = renderMd("[click me](https://evil.example)")
    expect(container.querySelector("a")).toBeNull()
    expect(container.textContent).toContain("click me")
  })

  it("renders bullet lists", () => {
    const { container } = renderMd("Options:\n* One\n- Two")
    expect(container.querySelectorAll("li")).toHaveLength(2)
  })

  it("never renders HTML from the model", () => {
    const { container } = renderMd('<img src=x onerror="alert(1)"> <script>alert(1)</script>')
    expect(container.querySelector("img")).toBeNull()
    expect(container.querySelector("script")).toBeNull()
    expect(container.textContent).toContain("<script>")
  })
})

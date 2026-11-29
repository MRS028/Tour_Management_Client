import { describe, expect, it } from "vitest"
import { formatBDT, initials } from "@/lib/format"
import { isUpcoming, tourDays, tourImage } from "@/lib/tour"

describe("formatBDT", () => {
  it("uses the taka sign and Indian digit grouping", () => {
    expect(formatBDT(1250000)).toBe("৳12,50,000")
    expect(formatBDT(9200.4)).toBe("৳9,200")
  })
})

describe("initials", () => {
  it("takes the first letters of the name", () => {
    expect(initials("Md Rifat Sheikh")).toMatch(/^[A-Z]{1,2}$/)
  })
})

describe("tour helpers", () => {
  it("counts tour days inclusively from the dates", () => {
    expect(tourDays({ startDate: "2026-12-12", endDate: "2026-12-15" })).toBe(4)
  })
  it("falls back to the first image for the thumbnail", () => {
    expect(tourImage({ thumbnail: undefined, images: ["a.jpg", "b.jpg"] })).toBe("a.jpg")
    expect(tourImage({ thumbnail: "t.jpg", images: ["a.jpg"] })).toBe("t.jpg")
  })
  it("treats tours without a start date as upcoming", () => {
    expect(isUpcoming({})).toBe(true)
    expect(isUpcoming({ startDate: "2000-01-01" })).toBe(false)
  })
})

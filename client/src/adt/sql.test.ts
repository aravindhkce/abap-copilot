import { describe, expect, it } from "vitest"
import { wrapSqlLines } from "./sql"

describe("wrapSqlLines", () => {
  it("normalizes line endings to CRLF", () => {
    expect(wrapSqlLines("SELECT a\nFROM b\rWHERE c")).toBe("SELECT a\r\nFROM b\r\nWHERE c")
  })

  it("wraps long lines at whitespace outside string literals", () => {
    const sql = `SELECT ${"field, ".repeat(45)}'a value longer than the line boundary' FROM table`
    const wrapped = wrapSqlLines(sql)

    expect(wrapped.split("\r\n").every(line => line.length <= 255)).toBe(true)
    expect(wrapped.replace(/\r\n/g, " ")).toBe(sql)
  })

  it("does not split whitespace inside literals, including escaped quotes", () => {
    const literal = `'${"value with spaces and ''quotes'' ".repeat(18)}end'`
    const sql = `SELECT ${"field, ".repeat(25)}${literal} FROM table`
    const wrapped = wrapSqlLines(sql)

    expect(wrapped).toContain(literal)
    expect(wrapped.replace(/\r\n/g, " ")).toBe(sql)
  })

  it("leaves an overlong token or literal unbroken when there is no safe whitespace", () => {
    const token = "x".repeat(260)
    expect(wrapSqlLines(`SELECT ${token}`)).toBe(`SELECT\r\n${token}`)

    const literal = `'${"x ".repeat(130)}'`
    expect(wrapSqlLines(literal)).toBe(literal)
  })

  it("requires a positive maximum line length", () => {
    expect(() => wrapSqlLines("SELECT 1", 0)).toThrow("maxLength must be positive")
  })
})

export function wrapSqlLines(sql: string, maxLength = 255): string {
  if (maxLength < 1) throw new Error("maxLength must be positive")

  const lines = sql.split(/\r\n|\r|\n/)
  const wrapped: string[] = []

  for (const line of lines) {
    let remaining = line

    while (remaining.length > maxLength) {
      let cut = -1
      let inLiteral = false

      for (let index = 0; index <= maxLength && index < remaining.length; index++) {
        const character = remaining[index]

        if (character === "'" && inLiteral && remaining[index + 1] === "'") {
          index++
        } else if (character === "'") {
          inLiteral = !inLiteral
        } else if (!inLiteral && (character === " " || character === "\t")) {
          cut = index
        }
      }

      if (cut <= 0) break

      wrapped.push(remaining.slice(0, cut))
      remaining = remaining.slice(cut + 1).replace(/^[ \t]+/, "")
    }

    wrapped.push(remaining)
  }

  return wrapped.join("\r\n")
}

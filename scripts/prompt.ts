import { createInterface } from "readline"

export function askVisible(label: string): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(label)
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    })
    rl.on("line", (line) => {
      rl.close()
      resolve(line.trim())
    })
  })
}

export function askHidden(label: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin
    if (!stdin.isTTY) {
      process.stdout.write("Run this command in an interactive terminal\n")
      process.exit(1)
    }

    process.stdout.write(label)
    let buf = ""
    let done = false

    const finish = (value: string) => {
      if (done) return
      done = true
      try {
        stdin.setRawMode(false)
      } catch {
        // Best effort.
      }
      stdin.removeListener("data", onData)
      process.stdout.write("\n")
      resolve(value)
    }

    const onData = (chunk: Buffer) => {
      if (done) return
      const text = chunk.toString()
      for (let i = 0; i < text.length; i++) {
        const char = text[i]
        if (char === "\r" || char === "\n") {
          finish(buf)
          return
        }
        if (char === "\u0003") {
          process.stdout.write("\n")
          process.exit(130)
        }
        if (char === "\b" || char === "\u007f") {
          if (buf.length > 0) {
            buf = buf.slice(0, -1)
            process.stdout.write("\b \b")
          }
          continue
        }
        if (char < " " || char > "~") continue
        buf += char
      }
    }

    stdin.setRawMode(true)
    stdin.on("data", onData)
  })
}

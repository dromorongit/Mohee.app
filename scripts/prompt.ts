function readLine(echo: boolean, label: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin

    // Reset any previous input state before starting this prompt.
    stdin.removeAllListeners("data")
    try {
      stdin.setRawMode(false)
    } catch {
      // Best effort.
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
          process.stdout.write("^C\n")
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
        if (echo) {
          process.stdout.write(char)
        }
      }
    }

    stdin.setRawMode(true)
    stdin.on("data", onData)
  })
}

export function askVisible(label: string): Promise<string> {
  return readLine(true, label)
}

export function askHidden(label: string): Promise<string> {
  return readLine(false, label)
}

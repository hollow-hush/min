module.exports = function renderMarkdown (source) {
  const root = document.createElement('div')
  root.className = 'studio-markdown'
  const lines = String(source ?? '').replace(/\r\n?/g, '\n').split('\n')
  let index = 0

  function isBlockStart (line, next) {
    if (!line.trim()) return true
    if (/^ {0,3}(`{3,}|~{3,})/.test(line)) return true
    if (/^ {0,3}#{1,6}\s+/.test(line)) return true
    if (/^ {0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) return true
    if (/^ {0,3}>\s?/.test(line)) return true
    if (/^ {0,3}([-+*])\s+/.test(line) || /^ {0,3}\d+[.)]\s+/.test(line)) return true
    if (line.includes('|') && next && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(next)) return true
    return false
  }

  function inline (parent, value) {
    const pattern = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\*[^*\n]+\*|_[^_\n]+_|\[[^\]\n]+\]\([^)\n]+\))/g
    let last = 0
    for (const match of value.matchAll(pattern)) {
      if (match.index > last) parent.append(document.createTextNode(value.slice(last, match.index)))
      const token = match[0]
      if (token.startsWith('`')) {
        const code = document.createElement('code')
        code.textContent = token.slice(1, -1)
        parent.append(code)
      } else if (token.startsWith('**') || token.startsWith('__')) {
        const strong = document.createElement('strong')
        inline(strong, token.slice(2, -2))
        parent.append(strong)
      } else if (token.startsWith('~~')) {
        const strike = document.createElement('s')
        inline(strike, token.slice(2, -2))
        parent.append(strike)
      } else if (token.startsWith('[')) {
        const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        const label = document.createElement('span')
        label.className = 'studio-md-link'
        label.textContent = link[1]
        label.title = link[2]
        parent.append(label)
      } else {
        const em = document.createElement('em')
        inline(em, token.slice(1, -1))
        parent.append(em)
      }
      last = match.index + token.length
    }
    if (last < value.length) parent.append(document.createTextNode(value.slice(last)))
  }

  function tableCells (line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim())
  }

  function table (header, rows) {
    const wrap = document.createElement('div')
    wrap.className = 'studio-table-wrap studio-md-table-wrap'
    const element = document.createElement('table')
    element.className = 'studio-table studio-md-table'
    const head = element.createTHead().insertRow()
    for (const cell of header) {
      const th = document.createElement('th')
      th.scope = 'col'
      inline(th, cell)
      head.append(th)
    }
    const body = element.createTBody()
    for (const row of rows) {
      const line = body.insertRow()
      for (let column = 0; column < header.length; column++) inline(line.insertCell(), row[column] ?? '')
    }
    wrap.append(element)
    return wrap
  }

  while (index < lines.length) {
    const line = lines[index]
    if (!line.trim()) { index++; continue }

    const fence = line.match(/^ {0,3}(`{3,}|~{3,})/)
    if (fence) {
      const marker = fence[1][0]
      const length = fence[1].length
      const close = new RegExp('^ {0,3}' + marker + '{' + length + ',}\\s*$')
      const codeLines = []
      index++
      while (index < lines.length && !close.test(lines[index])) { codeLines.push(lines[index]); index++ }
      if (index < lines.length) index++
      const pre = document.createElement('pre')
      pre.className = 'studio-md-pre'
      const code = document.createElement('code')
      code.textContent = codeLines.join('\n')
      pre.append(code)
      root.append(pre)
      continue
    }

    const heading = line.match(/^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/)
    if (heading) {
      const element = document.createElement('h' + Math.min(heading[1].length, 4))
      inline(element, heading[2])
      root.append(element)
      index++
      continue
    }

    if (/^ {0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      root.append(document.createElement('hr'))
      index++
      continue
    }

    if (/^ {0,3}>\s?/.test(line)) {
      const quote = document.createElement('blockquote')
      let first = true
      while (index < lines.length && /^ {0,3}>\s?/.test(lines[index])) {
        if (!first) quote.append(document.createElement('br'))
        inline(quote, lines[index].replace(/^ {0,3}>\s?/, ''))
        first = false
        index++
      }
      root.append(quote)
      continue
    }

    if (line.includes('|') && index + 1 < lines.length &&
      /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[index + 1])) {
      const header = tableCells(line)
      if (header.length) {
        index += 2
        const rows = []
        while (index < lines.length && lines[index].trim() && lines[index].includes('|')) {
          rows.push(tableCells(lines[index]))
          index++
        }
        root.append(table(header, rows))
        continue
      }
    }

    const orderedMatch = line.match(/^ {0,3}(\d+)[.)]\s+(.*)$/)
    const unorderedMatch = line.match(/^ {0,3}[-+*]\s+(.*)$/)
    if (orderedMatch || unorderedMatch) {
      const element = document.createElement(orderedMatch ? 'ol' : 'ul')
      if (orderedMatch && Number(orderedMatch[1]) > 1) element.start = Number(orderedMatch[1])
      while (index < lines.length) {
        const itemMatch = orderedMatch
          ? lines[index].match(/^ {0,3}\d+[.)]\s+(.*)$/)
          : lines[index].match(/^ {0,3}[-+*]\s+(.*)$/)
        if (!itemMatch) break
        const item = document.createElement('li')
        let content = itemMatch[1]
        const task = content.match(/^\[([ xX])\]\s+(.*)$/)
        if (task) {
          const box = document.createElement('span')
          box.className = 'studio-md-task' + (task[1].toLowerCase() === 'x' ? ' is-done' : '')
          box.setAttribute('aria-hidden', 'true')
          item.append(box)
          content = task[2]
        }
        inline(item, content)
        element.append(item)
        index++
      }
      root.append(element)
      continue
    }

    const paragraph = []
    while (index < lines.length && lines[index].trim() &&
      !isBlockStart(lines[index], lines[index + 1])) {
      paragraph.push(lines[index])
      index++
    }
    if (!paragraph.length) {
      paragraph.push(lines[index])
      index++
    }
    const element = document.createElement('p')
    paragraph.forEach((line, lineIndex) => {
      if (lineIndex) element.append(document.createElement('br'))
      inline(element, line)
    })
    root.append(element)
  }

  return root
}

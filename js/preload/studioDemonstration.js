/* global ipc, MutationObserver */
/* Passive, main-process-controlled capture for Skill demonstrations. */
;(function () {
  var session = null
  var started = false
  var observer
  var settleTimer
  var lastAction
  var lastSubmitClick
  var omittedTags = new Set(['script', 'style', 'template', 'noscript'])

  function normalizeName (value) {
    return (value || '').replace(/\s+/g, ' ').trim().slice(0, 160)
  }

  function isAuthorizedPage () {
    return session && window.top === window && window.location.origin === session.origin
  }

  function isSensitive (element) {
    var node = element
    while (node && node !== document) {
      if (node.matches && node.matches('input, textarea, select')) {
        var type = (node.type || '').toLowerCase()
        var hint = [node.name, node.id, node.autocomplete, node.getAttribute('aria-label'), node.placeholder].join(' ').toLowerCase()
        if (type === 'password' || type === 'email' || type === 'tel' || type === 'hidden' ||
            /pass(word)?|otp|one.?time|auth|token|secret|credential|login|user(name)?|e.?mail|phone|card|cvv|ssn/.test(hint)) return true
      }
      node = node.parentElement
    }
    return false
  }

  function roleOf (element) {
    var explicit = element.getAttribute('role')
    if (explicit) return explicit.toLowerCase()
    var tag = element.tagName.toLowerCase()
    if (tag === 'a' && element.hasAttribute('href')) return 'link'
    if (tag === 'button' || (tag === 'input' && /^(button|submit|reset)$/i.test(element.type))) return 'button'
    if (tag === 'input' || tag === 'textarea') return 'textbox'
    if (tag === 'select') return 'combobox'
    return null
  }

  function nameOf (element) {
    var name = element.getAttribute('aria-label')
    if (!name && element.id) {
      var labels = document.getElementsByTagName('label')
      for (var i = 0; i < labels.length; i++) {
        if (labels[i].htmlFor === element.id) {
          name = labels[i].innerText || labels[i].textContent
          break
        }
      }
    }
    if (!name && /^(button|a)$/i.test(element.tagName)) name = element.innerText || element.textContent
    return normalizeName(name)
  }

  function selectorOf (element) {
    var parts = []
    for (var node = element; node && parts.length < 32; node = node.parentElement) {
      var tag = node.localName
      if (!/^[a-z][a-z0-9-]*$/.test(tag)) return ''
      var position = 1
      for (var sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
        if (sibling.localName === tag) position++
      }
      parts.unshift(node === document.documentElement ? tag : tag + ':nth-of-type(' + position + ')')
    }
    var selector = parts.join(' > ')
    return node || selector.length > 640 ? '' : selector
  }

  function snapshot () {
    var lines = []
    var nodes = 0
    var size = 0
    var truncated = false
    function visit (node, depth) {
      if (depth > 20 || nodes >= 200 || size >= 8000) { truncated = true; return }
      nodes++
      var tag = node.localName
      if (!/^[a-z][a-z0-9-]{0,40}$/.test(tag) || omittedTags.has(tag)) return
      var indent = ' '.repeat(depth)
      var start = indent + '<' + tag
      if (node.hasAttribute('disabled')) start += ' disabled'
      for (var attribute of ['aria-expanded', 'aria-pressed']) {
        var value = node.getAttribute(attribute)
        if (value === 'true' || value === 'false') start += ' ' + attribute + '="' + value + '"'
      }
      lines.push(start + '>')
      size += start.length + 2 * indent.length + tag.length + 5
      for (var child = node.firstElementChild; child && !truncated; child = child.nextElementSibling) visit(child, depth + 1)
      if (!/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag)) lines.push(indent + '</' + tag + '>')
    }
    if (document.documentElement) visit(document.documentElement, 0)
    if (truncated) lines.push('<!-- snapshot truncated -->')
    return lines.join('\n')
  }

  function send (value) {
    ipc.send('studio-demo:action', Object.assign({ id: session.id, documentToken: session.documentToken }, value))
  }

  function captureAfter () {
    clearTimeout(settleTimer)
    settleTimer = null
    if (!lastAction || !isAuthorizedPage()) return
    var html = snapshot()
    if (html === lastAction.after) return
    lastAction.after = html
    send({ kind: 'after', sequence: lastAction.sequence, html: html })
  }

  function scheduleAfter () {
    if (lastAction && !settleTimer) settleTimer = setTimeout(captureAfter, 100)
  }

  function sendAction (event, action, element) {
    if (!session || !isAuthorizedPage() || !event.isTrusted || isSensitive(element)) return
    var role = action === 'browser.submit' ? 'form' : roleOf(element)
    if (!role) return
    var time = Date.now()
    captureAfter()
    lastAction = { sequence: ++session.sequence }
    send({
      kind: 'action',
      sequence: lastAction.sequence,
      time: time,
      action: action,
      role: role,
      name: nameOf(element) || role,
      selector: selectorOf(element),
      html: snapshot()
    })
    scheduleAfter()
  }

  function onClick (event) {
    if (!session || !isAuthorizedPage() || !event.isTrusted) return
    var element = event.target && event.target.closest
      ? event.target.closest('a, button, [role="button"], [role="link"], input[type="button"], input[type="submit"], input[type="reset"], input[type="checkbox"], input[type="radio"]')
      : null
    if (!element || isSensitive(element)) return
    lastSubmitClick = element.type === 'submit' && element.form ? element.form : null
    sendAction(event, 'browser.click', element)
  }

  function onSubmit (event) {
    if (event.target !== lastSubmitClick) sendAction(event, 'browser.submit', event.target)
    lastSubmitClick = null
  }

  function onChange (event) {
    var element = event.target
    if (!element || element.tagName.toLowerCase() !== 'input') return
    var type = (element.type || 'text').toLowerCase()
    if (!/^(text|search|url|number)$/i.test(type) || isSensitive(element)) return
    sendAction(event, 'browser.fill', element)
  }

  function stop () {
    session = null
    lastAction = null
    lastSubmitClick = null
    clearTimeout(settleTimer)
    settleTimer = null
    if (started) {
      observer.disconnect()
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('change', onChange, true)
      document.removeEventListener('submit', onSubmit, true)
      started = false
    }
  }

  ipc.on('studio-demo:start', function (_event, data) {
    stop()
    if (!data || typeof data.id !== 'string' || !data.id || typeof data.origin !== 'string' || typeof data.documentToken !== 'string') return
    try {
      var origin = new URL(data.origin).origin
      if (origin !== data.origin || window.top !== window || window.location.origin !== origin) return
      session = { id: data.id, origin: origin, documentToken: data.documentToken, sequence: 0 }
      document.addEventListener('click', onClick, true)
      document.addEventListener('change', onChange, true)
      document.addEventListener('submit', onSubmit, true)
      observer = new MutationObserver(scheduleAfter)
      observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled', 'aria-expanded', 'aria-pressed'] })
      started = true
      if (data.captureNavigation) send({ kind: 'ready', html: snapshot() })
    } catch (_) {}
  })

  ipc.on('studio-demo:stop', stop)
})()

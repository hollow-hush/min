/* Passive, main-process-controlled capture for Skill demonstrations. */
;(function () {
  var session = null
  var started = false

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
    if (!name && element.tagName.toLowerCase() === 'button') name = element.innerText || element.textContent
    if (!name && element.tagName.toLowerCase() === 'a') name = element.innerText || element.textContent
    return normalizeName(name)
  }

  function sendAction (event, action, element) {
    if (!session || !isAuthorizedPage() || !event.isTrusted || isSensitive(element)) return
    var role = roleOf(element)
    var name = nameOf(element)
    if (!role || !name) return
    ipc.send('studio-demo:action', { id: session.id, action: action, role: role, name: name })
  }

  function onClick (event) {
    if (!session || !isAuthorizedPage() || !event.isTrusted) return
    var element = event.target && event.target.closest
      ? event.target.closest('a, button, [role="button"], [role="link"], input[type="button"], input[type="submit"], input[type="reset"], input[type="checkbox"], input[type="radio"]')
      : null
    if (!element || isSensitive(element)) return
    if (element.tagName.toLowerCase() === 'a') {
      var target
      try { target = new URL(element.href, window.location.href) } catch (_) { return }
      if (target.origin !== session.origin) return
    }
    sendAction(event, 'browser.click', element)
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
    if (started) {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('change', onChange, true)
      started = false
    }
  }

  ipc.on('studio-demo:start', function (_event, data) {
    stop()
    if (!data || typeof data.id !== 'string' || !data.id || typeof data.origin !== 'string') return
    try {
      var origin = new URL(data.origin).origin
      if (origin !== data.origin || window.top !== window || window.location.origin !== origin) return
      session = { id: data.id, origin: origin }
      document.addEventListener('click', onClick, true)
      document.addEventListener('change', onChange, true)
      started = true
    } catch (_) {}
  })

  ipc.on('studio-demo:stop', stop)
})()

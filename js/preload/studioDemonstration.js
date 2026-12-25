/* global ipc, CSS, MutationObserver */
/* Passive, main-process-controlled capture for Skill demonstrations. */
;(function () {
  var session = null
  var started = false
  var observer
  var settleTimer
  var lastAction
  var lastSubmitClick
  var pendingEditable
  var editableTimer
  var recordedValues = new WeakMap()
  var omittedTags = new Set(['script', 'style', 'template', 'noscript'])

  function normalizeName (value) {
    return (value || '').replace(/\s+/g, ' ').trim().slice(0, 160)
  }

  function isAuthorizedPage () {
    return session && window.top === window && window.location.origin === session.origin
  }

  function isSensitive (element) {
    if (element.closest('[data-private]')) return true
    var node = element
    while (node && node !== document) {
      if (node.matches && node.matches('input, textarea, select, [contenteditable]')) {
        var type = (node.type || '').toLowerCase()
        var hint = [node.name, node.id, node.autocomplete, node.getAttribute('aria-label'), node.placeholder].join(' ').toLowerCase()
        if (type === 'password' || type === 'hidden' ||
            /pass(word)?|otp|one.?time|auth|token|secret|credential|login|user(name)?|card|cc-|cvv|ssn/.test(hint)) return true
      }
      node = node.parentElement
    }
    return false
  }

  function authenticationPage () {
    return /(?:^|\/)\b(?:login|log-in|signin|sign-in|auth|oauth|sso)(?:\/|$)/i.test(window.location.pathname) ||
      Array.from(document.querySelectorAll('form input[type="password"]')).some(input => input.getClientRects().length > 0)
  }

  function routeOf () {
    return window.location.pathname + window.location.search
  }

  function roleOf (element) {
    var explicit = element.getAttribute('role')
    if (explicit && explicit.trim()) return explicit.trim().toLowerCase().split(/\s+/, 1)[0]
    var tag = element.tagName.toLowerCase()
    if (element.isContentEditable) return 'textbox'
    if (tag === 'input' && /^(checkbox|radio)$/i.test(element.type)) return element.type.toLowerCase()
    if (tag === 'a' && element.hasAttribute('href')) return 'link'
    if (tag === 'button' || (tag === 'input' && /^(button|submit|reset)$/i.test(element.type))) return 'button'
    if (tag === 'summary') return 'button'
    if (tag === 'input' || tag === 'textarea') return 'textbox'
    if (tag === 'select') return 'combobox'
    return null
  }

  function nameOf (element) {
    var ids = (element.getAttribute('aria-labelledby') || '').trim().split(/\s+/).filter(Boolean)
    var name = ids.map(id => {
      var label = document.getElementById(id)
      return label && !label.closest('[data-private]') ? label.textContent : ''
    }).join(' ').trim() || element.getAttribute('aria-label')
    if (!name && element.labels) name = Array.from(element.labels).map(label => label.textContent).join(' ').trim()
    if (!name && element.id) {
      var labels = document.getElementsByTagName('label')
      for (var i = 0; i < labels.length; i++) {
        if (labels[i].htmlFor === element.id) {
          name = labels[i].innerText || labels[i].textContent
          break
        }
      }
    }
    if (!name && !element.isContentEditable && !element.querySelector('[data-private], [contenteditable]') &&
        (element.matches('button, a, summary, [role], [data-action], [onclick]'))) name = element.innerText || element.textContent
    return normalizeName(name)
  }

  function attributeSelectors (element) {
    var selectors = []
    if (element.id && element.id.length <= 120) selectors.push('#' + CSS.escape(element.id))
    for (var attribute of ['data-testid', 'data-test', 'data-qa', 'data-action', 'name']) {
      var value = element.getAttribute(attribute)
      if (value && /^[\w.:-]{1,120}$/.test(value)) selectors.push(element.localName + '[' + attribute + '="' + value + '"]')
    }
    return selectors
  }

  function selectorsOf (element) {
    var business = attributeSelectors(element)
    var candidates = business.slice()
    var byClassList = classListSelectorOf(element)
    if (byClassList) candidates.push(byClassList)
    var byClass = classSelectorOf(element)
    if (byClass && byClass !== byClassList) candidates.push(byClass)
    var label = element.getAttribute('aria-label')
    if (label && label.length <= 120) candidates.push(element.localName + '[aria-label="' + CSS.escape(label) + '"]')
    var stable = candidates.filter(selector => selector.length <= 640 && document.querySelectorAll(selector).length === 1)
    // A named field can repeat in several forms. Scope it to a unique container when available.
    for (var parent = element.parentElement; !stable.length && candidates.length && parent; parent = parent.parentElement) {
      var scope = attributeSelectors(parent).find(selector => document.querySelectorAll(selector).length === 1)
      if (!scope) continue
      stable = candidates.map(selector => scope + ' ' + selector)
        .filter(selector => selector.length <= 640 && document.querySelectorAll(selector).length === 1)
    }
    // An aria-label is a display name, not a stable business identifier. Keep the name
    // check enabled unless the element also provides an id, data-* attribute or name.
    if (stable.length) return { selector: stable[0], alternateSelector: stable[1], stableSelector: business.length > 0 }
    var parts = []
    for (var node = element; node && parts.length < 32; node = node.parentElement) {
      var tag = node.localName
      if (!/^[a-z][a-z0-9-]*$/.test(tag)) return { selector: '' }
      var position = 1
      for (var sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
        if (sibling.localName === tag) position++
      }
      parts.unshift(node === document.documentElement ? tag : tag + stableClassSuffix(node) + ':nth-of-type(' + position + ')')
    }
    var selector = parts.join(' > ')
    return { selector: node || selector.length > 640 || document.querySelector(selector) !== element ? '' : selector }
  }

  function stableClassNames (element) {
    var classes = (element.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean)
    var names = []
    for (var index = 0; index < classes.length && index < 4; index++) {
      var name = classes[index]
      if (!/^[a-zA-Z][\w-]{2,60}$/.test(name) || /\d{3,}/.test(name)) continue
      names.push(name)
    }
    return names
  }

  function stableClassSuffix (element) {
    var names = stableClassNames(element)
    return names.length ? '.' + CSS.escape(names[0]) : ''
  }

  // Prefer a unique human-readable class over a brittle nth-of-type path for the
  // activation container. Hashed class names are skipped.
  function classSelectorOf (element) {
    var suffix = stableClassSuffix(element)
    if (!suffix) return ''
    var selector = element.localName + suffix
    return document.querySelectorAll(selector).length === 1 ? selector : ''
  }

  // Prefer the full stable class set when unique: a.pager-link.next-page stays
  // correct while a.pager-link alone would also match the previous-page link.
  function classListSelectorOf (element) {
    var names = stableClassNames(element)
    if (!names.length) return ''
    var selector = element.localName + names.map(function (name) { return '.' + CSS.escape(name) }).join('')
    return document.querySelectorAll(selector).length === 1 ? selector : ''
  }

  // Some editors create their real input only after the surrounding field is activated.
  // Record the nearest focusable container so replay can restore that state before locating.
  function activationSelectorOf (element, target) {
    for (var parent = element.parentElement, depth = 0; parent && parent !== document.documentElement && depth < 8; parent = parent.parentElement, depth++) {
      var role = (parent.getAttribute('role') || '').trim().toLowerCase()
      if (!parent.hasAttribute('tabindex') && !parent.isContentEditable &&
          role !== 'textbox' && role !== 'combobox' && role !== 'searchbox') continue
      if (parent.matches('form, body, html, main')) continue
      var bounds = parent.getBoundingClientRect()
      if (bounds.width <= 0 || bounds.height <= 0 || bounds.width * bounds.height > innerWidth * innerHeight * 0.6) continue
      var selector = selectorsOf(parent).selector
      if (!selector || selector.indexOf(':nth-of-type') !== -1) {
        var byClass = classSelectorOf(parent)
        if (byClass) selector = byClass
      }
      if (selector && selector !== target.selector) return selector
    }
    return ''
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

  function describe (element, action) {
    var tag = element.tagName.toLowerCase()
    var role = (action === 'browser.submit' ? 'form' : roleOf(element)) || tag
    var selectors = selectorsOf(element)
    var activationSelector = action === 'browser.fill' && selectors.selector ? activationSelectorOf(element, selectors) : ''
    return Object.assign({
      role: role,
      name: nameOf(element) || role,
      tag: tag,
      inputType: tag === 'input' ? (element.type || 'text').toLowerCase() : undefined,
      contentEditable: element.isContentEditable || undefined
    }, selectors, activationSelector ? { activationSelector: activationSelector } : {})
  }

  function inputValue (element) {
    return element.isContentEditable ? element.innerText.replace(/\r\n/g, '\n') : element.value
  }

  function sendAction (event, action, element, edit) {
    if (!session || !isAuthorizedPage() || !event.isTrusted || isSensitive(element)) return
    var authentication = authenticationPage()
    var value
    if (action === 'browser.fill') {
      value = edit ? edit.value : inputValue(element)
      if (typeof value !== 'string' || recordedValues.get(element) === value) return
      recordedValues.set(element, value)
    }
    var time = Date.now()
    captureAfter()
    lastAction = { sequence: ++session.sequence }
    send(Object.assign({
      kind: 'action',
      sequence: lastAction.sequence,
      time: time,
      action: action,
      value: authentication || (value && value.length > 10000) ? undefined : value,
      route: routeOf(),
      authentication: authentication || undefined,
      html: snapshot()
    }, edit ? edit.target : describe(element, action)))
    scheduleAfter()
  }

  function onClick (event) {
    if (!session || !isAuthorizedPage() || !event.isTrusted) return
    flushEditable()
    var element = event.target && event.target.closest
      ? event.target.closest('a, button, summary, [role="button"], [role="link"], [role="option"], [role="menuitem"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="treeitem"], [data-action], [onclick], input[type="button"], input[type="submit"], input[type="reset"], input[type="checkbox"], input[type="radio"]')
      : null
    if (!element || isSensitive(element)) return
    lastSubmitClick = element.type === 'submit' && element.form ? element.form : null
    sendAction(event, 'browser.click', element)
  }

  function onSubmit (event) {
    flushEditable()
    if (event.target !== lastSubmitClick) sendAction(event, 'browser.submit', event.target)
    lastSubmitClick = null
  }

  function eligibleInput (element) {
    if (!element || isSensitive(element)) return false
    var type = (element.type || 'text').toLowerCase()
    var tag = element.tagName.toLowerCase()
    return tag === 'input' ? /^(text|search|url|number|email|tel)$/i.test(type) : tag === 'textarea' || tag === 'select' || element.isContentEditable
  }

  function onChange (event) {
    if (!event.isTrusted || !session || !isAuthorizedPage() || !eligibleInput(event.target)) return
    if (pendingEditable) flushEditable()
    sendAction(event, 'browser.fill', event.target)
  }

  function flushEditable () {
    clearTimeout(editableTimer)
    editableTimer = null
    var edit = pendingEditable
    pendingEditable = null
    if (edit) sendAction({ isTrusted: true }, 'browser.fill', edit.element, edit)
  }

  function onInput (event) {
    var element = event.target
    if (!event.isTrusted || !session || !isAuthorizedPage() || !eligibleInput(element)) return
    if (pendingEditable && pendingEditable.element !== element) flushEditable()
    if (!pendingEditable) pendingEditable = { element: element, target: describe(element, 'browser.fill') }
    pendingEditable.value = inputValue(element)
    clearTimeout(editableTimer)
    editableTimer = setTimeout(flushEditable, 450)
  }

  function stop () {
    flushEditable()
    session = null
    lastAction = null
    lastSubmitClick = null
    recordedValues = new WeakMap()
    clearTimeout(settleTimer)
    settleTimer = null
    if (started) {
      observer.disconnect()
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('change', onChange, true)
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('submit', onSubmit, true)
      started = false
    }
  }

  function pickerXPathMatches (path, element) {
    try {
      return document.evaluate(path, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue === element
    } catch (_) { return false }
  }

  function pickerXPath (element) {
    if (element.id && element.id.indexOf('"') === -1) {
      var idPath = '//*[@id="' + element.id + '"]'
      if (pickerXPathMatches(idPath, element)) return idPath
    }
    var parts = []
    for (var node = element; node && node !== document.documentElement; node = node.parentElement) {
      var tag = node.localName
      if (!tag || !/^[a-z][a-z0-9-]*$/.test(tag)) return ''
      var index = 1
      for (var sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
        if (sibling.localName === tag) index++
      }
      parts.unshift(tag + '[' + index + ']')
    }
    if (!parts.length) return ''
    var path = '/html/' + parts.join('/')
    return pickerXPathMatches(path, element) ? path : ''
  }

  var picker = null

  var pickerBlockedEvents = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'dblclick', 'auxclick', 'contextmenu']

  function pickerStop () {
    if (!picker) return
    document.removeEventListener('mousemove', pickerMove, true)
    document.removeEventListener('click', pickerClick, true)
    document.removeEventListener('keydown', pickerKey, true)
    for (var blockedEvent of pickerBlockedEvents) document.removeEventListener(blockedEvent, pickerBlock, true)
    window.removeEventListener('scroll', pickerRefresh, true)
    window.removeEventListener('resize', pickerRefresh, true)
    if (picker.overlay && picker.overlay.parentNode) picker.overlay.parentNode.removeChild(picker.overlay)
    if (picker.label && picker.label.parentNode) picker.label.parentNode.removeChild(picker.label)
    if (picker.previousCursor) document.documentElement.style.cursor = picker.previousCursor
    else document.documentElement.style.removeProperty('cursor')
    picker = null
  }

  function pickerRefresh () {
    if (!picker || !picker.hover || !picker.hover.isConnected) return
    var rect = picker.hover.getBoundingClientRect()
    picker.overlay.style.left = rect.left + 'px'
    picker.overlay.style.top = rect.top + 'px'
    picker.overlay.style.width = Math.max(0, rect.width) + 'px'
    picker.overlay.style.height = Math.max(0, rect.height) + 'px'
    picker.overlay.style.display = 'block'
    picker.label.style.left = Math.max(0, rect.left) + 'px'
    picker.label.style.top = Math.max(0, rect.top - 20) + 'px'
    picker.label.textContent = picker.hover.localName + (picker.hover.id ? '#' + picker.hover.id : '') + ' · ' +
      Math.round(rect.width) + '×' + Math.round(rect.height)
    picker.label.style.display = 'block'
  }

  function pickerMove (event) {
    if (!picker) return
    var element = document.elementFromPoint(event.clientX, event.clientY)
    if (!element || element === picker.overlay || element === picker.label || !(element instanceof HTMLElement)) return
    picker.hover = element
    pickerRefresh()
    event.preventDefault()
    event.stopPropagation()
  }

  function pickerBlock (event) {
    if (!picker) return
    event.preventDefault()
    event.stopPropagation()
    event.stopImmediatePropagation()
  }

  function pickerTableHeader (element) {
    var cell = element.closest('th, td')
    if (!cell) return ''
    var table = cell.closest('table')
    if (!table) return ''
    var row = cell.parentElement
    var head = table.tHead
    if (!row || !head || !head.rows.length) return ''
    var headerRow = head.rows[0]
    if (row.parentElement === head) return (cell.innerText || '').trim().slice(0, 200)
    var index = Array.prototype.indexOf.call(row.cells, cell)
    if (index < 0 || index >= headerRow.cells.length) return ''
    return (headerRow.cells[index].innerText || '').trim().slice(0, 200)
  }

  function pickerClick (event) {
    if (!picker) return
    event.preventDefault()
    event.stopPropagation()
    event.stopImmediatePropagation()
    var element = document.elementFromPoint(event.clientX, event.clientY) || event.target
    if (!(element instanceof HTMLElement)) return
    var selectors = selectorsOf(element)
    var payload = {
      token: picker.token,
      origin: location.origin,
      css: selectors.selector || '',
      xpath: pickerXPath(element),
      framePath: [],
      tag: element.localName,
      name: normalizeName(element.getAttribute('aria-label') || element.innerText || ''),
      tableHeader: pickerTableHeader(element)
    }
    ipc.send('studio-picker:selected', payload)
    pickerStop()
  }

  function pickerKey (event) {
    if (!picker || event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    event.stopImmediatePropagation()
    var token = picker.token
    pickerStop()
    ipc.send('studio-picker:cancelled', { token: token })
  }

  function pickerStart (data) {
    if (!data || typeof data.token !== 'string' || !data.token) return
    try {
      if (window.top !== window) return
    } catch (_) { return }
    pickerStop()
    var overlay = document.createElement('div')
    overlay.setAttribute('data-studio-picker', 'overlay')
    overlay.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;border:2px solid #2f7cf6;background:rgba(47,124,246,0.12);border-radius:2px;box-sizing:border-box;display:none'
    var label = document.createElement('div')
    label.setAttribute('data-studio-picker', 'label')
    label.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;padding:2px 5px;border-radius:3px;background:#1d3f75;color:#fff;font:10px/1.4 monospace;display:none;max-width:320px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis'
    document.documentElement.append(overlay, label)
    picker = {
      token: data.token,
      overlay: overlay,
      label: label,
      hover: null,
      previousCursor: document.documentElement.style.cursor
    }
    document.documentElement.style.setProperty('cursor', 'crosshair', 'important')
    document.addEventListener('mousemove', pickerMove, true)
    document.addEventListener('click', pickerClick, true)
    document.addEventListener('keydown', pickerKey, true)
    for (var blockedEvent of pickerBlockedEvents) document.addEventListener(blockedEvent, pickerBlock, true)
    window.addEventListener('scroll', pickerRefresh, true)
    window.addEventListener('resize', pickerRefresh, true)
  }

  ipc.on('studio-picker:start', function (_event, data) { pickerStart(data) })
  ipc.on('studio-picker:stop', function () { pickerStop() })

  ipc.on('studio-demo:start', function (_event, data) {
    stop()
    if (!data || typeof data.id !== 'string' || !data.id || typeof data.origin !== 'string' || typeof data.documentToken !== 'string') return
    try {
      var origin = new URL(data.origin).origin
      if (origin !== data.origin || window.top !== window || window.location.origin !== origin) return
      session = { id: data.id, origin: origin, documentToken: data.documentToken, sequence: 0 }
      document.addEventListener('click', onClick, true)
      document.addEventListener('change', onChange, true)
      document.addEventListener('input', onInput, true)
      document.addEventListener('submit', onSubmit, true)
      observer = new MutationObserver(scheduleAfter)
      observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled', 'aria-expanded', 'aria-pressed'] })
      started = true
      send({ kind: 'ready', html: snapshot(), route: routeOf(), authentication: authenticationPage() || undefined })
    } catch (_) {}
  })

  ipc.on('studio-demo:stop', stop)
  ipc.on('studio-demo:flush', function (_event, data) {
    if (!session || data.id !== session.id) return
    flushEditable()
    captureAfter()
    send({ kind: 'flushed' })
  })
})()

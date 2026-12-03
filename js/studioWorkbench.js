module.exports = function setupStudioWorkbench () {
  const webviews = require('webviews.js')
  const get = id => document.getElementById(id)
  const panel = get('studio-agent-panel')
  const toggle = get('studio-agent-toggle')
  const goal = get('studio-agent-goal')
  const status = get('studio-agent-status')
  const contextLabel = get('studio-agent-context')
  const result = get('studio-agent-result')
  const start = get('studio-agent-start')
  const bind = get('studio-bind-context')
  const labels = {
    CREATED: 'Preparing', READY: 'Ready', RUNNING: 'Observing page',
    WAITING_USER: 'Waiting for you', PAUSED: 'Paused', SUCCEEDED: 'Observation complete',
    FAILED: 'Observation failed', CANCELLED: 'Cancelled', UNKNOWN: 'Result unknown'
  }
  const errors = {
    INVALID_CONTEXT: 'Select an open web page and bind it again.',
    DOCUMENT_CHANGED: 'The page changed. Bind the current page again.',
    CONTEXT_IN_USE: 'This page already has an active run.',
    CONTEXT_UNAVAILABLE: 'Wait for the page to finish loading.',
    ACTION_FAILED: 'The observation did not finish. Review the page and resume.',
    INVALID_COMMAND: 'This command is unavailable for the current run.',
    INVALID_ARGUMENTS: 'Enter a goal and bind the page before starting.'
  }
  const commandStates = {
    pause: ['RUNNING'], resume: ['PAUSED', 'WAITING_USER'],
    cancel: ['RUNNING', 'READY', 'PAUSED', 'WAITING_USER']
  }
  let selection
  let run
  let requestPending = false
  let rightMargin = 0
  let bottomMargin = 0

  function resizePanel () {
    const narrow = window.innerWidth < 920
    panel.classList.toggle('studio-agent-bottom', narrow)
    panel.style.setProperty('--studio-viewport-top', webviews.getViewBounds().y + 'px')
    const right = !panel.hidden && !narrow ? Math.round(panel.getBoundingClientRect().width) : 0
    const bottom = !panel.hidden && narrow ? Math.round(panel.getBoundingClientRect().height) : 0
    if (right !== rightMargin || bottom !== bottomMargin) {
      webviews.adjustMargin([0, right - rightMargin, bottom - bottomMargin, 0])
      rightMargin = right
      bottomMargin = bottom
    }
  }

  function show (open) {
    panel.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    resizePanel()
    if (open) {
      goal.focus()
      const runId = run?.runId || sessionStorage.getItem('studio-run-id')
      if (runId) refresh(runId)
    } else {
      toggle.focus()
    }
  }

  function showContext (context) {
    contextLabel.replaceChildren()
    const title = document.createElement('strong')
    title.textContent = context.title || context.origin
    const site = document.createElement('span')
    site.textContent = context.origin
    contextLabel.append(title, site)
    if (context.selection) {
      const selection = document.createElement('blockquote')
      selection.textContent = context.selection
      contextLabel.append(selection)
    }
  }

  function updateButtons () {
    bind.disabled = requestPending
    start.disabled = requestPending || !selection || !goal.value.trim()
    for (const [command, states] of Object.entries(commandStates)) {
      get('studio-agent-' + command).disabled = requestPending || !states.includes(run?.status)
    }
  }

  function render (snapshot) {
    if (snapshot.runId === run?.runId && snapshot.eventSeq < run.eventSeq) return
    run = snapshot
    status.dataset.state = snapshot.status
    status.textContent = labels[snapshot.status] || snapshot.status
    if (errors[snapshot.reason]) status.textContent += ' · ' + errors[snapshot.reason]
    if (!selection) showContext(snapshot.context)
    result.replaceChildren()
    for (const step of snapshot.steps) {
      const row = document.createElement('div')
      row.className = 'studio-agent-step'
      const name = document.createElement('span')
      name.textContent = step.action
      const state = document.createElement('span')
      state.textContent = labels[step.status] || step.status
      row.append(name, state)
      result.append(row)
    }
    if (snapshot.result?.text) {
      const text = document.createElement('p')
      text.textContent = snapshot.result.text
      result.append(text)
    }
    updateButtons()
  }

  async function refresh (runId) {
    try {
      const snapshot = await ipc.invoke('workbench:get-run', { runId })
      if (snapshot.error || panel.hidden ||
        (run && run.runId !== snapshot.runId && snapshot.runId !== sessionStorage.getItem('studio-run-id'))) return
      render(snapshot)
    } catch {
      status.textContent = 'The run could not be refreshed.'
    }
  }

  async function request (work) {
    if (requestPending) return
    requestPending = true
    updateButtons()
    try {
      await work()
    } catch (error) {
      status.textContent = errors[error.message] || 'Agent could not complete the request.'
    } finally {
      requestPending = false
      updateButtons()
    }
  }

  async function invoke (name, payload) {
    const response = await ipc.invoke('workbench:' + name, payload)
    if (response.error) throw new Error(response.error)
    return response
  }

  toggle.addEventListener('click', () => show(panel.hidden))
  get('studio-agent-close').addEventListener('click', () => show(false))
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      show(false)
    }
  })
  window.addEventListener('resize', resizePanel)
  goal.addEventListener('input', updateButtons)
  bind.addEventListener('click', () => request(async () => {
    selection = await invoke('bind-context', {
      tabId: tabs.getSelected(), includeSelection: get('studio-include-selection').checked
    })
    showContext(selection)
    status.textContent = 'Page bound'
  }))
  start.addEventListener('click', () => request(async () => {
    if (!selection) return
    const snapshot = await invoke('start-run', { contextRef: selection.contextRef, goal: goal.value, mode: 'analyze' })
    selection = undefined
    sessionStorage.setItem('studio-run-id', snapshot.runId)
    render(snapshot)
  }))
  for (const command of Object.keys(commandStates)) {
    get('studio-agent-' + command).addEventListener('click', () => request(async () => {
      if (run) render(await invoke('command-run', { runId: run.runId, command }))
    }))
  }
  ipc.on('workbench:run-event', (_event, event) => {
    if (!panel.hidden && run?.runId === event.runId && event.eventSeq > run.eventSeq) refresh(run.runId)
  })
}

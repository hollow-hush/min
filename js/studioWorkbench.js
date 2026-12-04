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
  const modeSelect = get('studio-agent-mode')
  const bind = get('studio-bind-context')
  const modelSelect = get('studio-agent-model')
  const share = get('studio-agent-share')
  const modelSettings = new Map()
  const requestDrafts = new Map()
  const requestChoice = get('studio-request-choice')
  const requestAgent = get('studio-request-agent')
  const unknownRequest = get('studio-request-unknown')
  let requestCheck
  let draftClean = false
  const labels = {
    CREATED: 'Preparing', READY: 'Ready', RUNNING: 'Observing page',
    WAITING_USER: 'Waiting for you', PAUSED: 'Paused', SUCCEEDED: 'Observation complete',
    FAILED: 'Observation failed', CANCELLED: 'Cancelled', UNKNOWN: 'Result unknown'
  }
  const errors = {
    INVALID_CONTEXT: 'Select an open web page and bind it again.',
    DOCUMENT_CHANGED: 'The page changed. Bind the current page again.',
    SESSION_EXPIRED: 'Sign in on the bound page and then resume.',
    CONTEXT_IN_USE: 'This page already has an active run.',
    CONTEXT_UNAVAILABLE: 'Wait for the page to finish loading.',
    ACTION_FAILED: 'The observation did not finish. Review the page and resume.',
    INVALID_COMMAND: 'This command is unavailable for the current run.',
    INVALID_ARGUMENTS: 'Check the required fields and try again.',
    INVALID_MODEL_ENDPOINT: 'Enter a full HTTPS API endpoint or a local loopback endpoint.',
    MODEL_AUTHORIZATION_REQUIRED: 'Approve the selected model and data before starting.',
    MODEL_CONFIGURATION_REQUIRED: 'Save a model with its API key before starting.',
    MODEL_STORAGE_UNAVAILABLE: 'Secure credential storage is unavailable.',
    MODEL_ENDPOINT_BLOCKED: 'The configured model endpoint is blocked.',
    MODEL_AUTH_FAILED: 'The model endpoint rejected its credential.',
    MODEL_UNAVAILABLE: 'The model endpoint could not be reached.',
    INVALID_MODEL_RESPONSE: 'The model returned an invalid response.',
    MODEL_BUDGET_EXCEEDED: 'The analysis reached its model call limit.',
    RATE_LIMITED: 'The model endpoint is rate limiting requests.',
    TIMEOUT: 'The model did not respond in time.',
    NETWORK_UNAVAILABLE: 'Network evidence is unavailable for this run.',
    INVALID_STORAGE_QUERY: 'Enter an allowed, non-sensitive storage key.',
    INVALID_DRAFT: 'Check the request URL, method, fields and body.',
    INVALID_HEADER: 'Use ordinary business headers and valid single-line values.',
    STALE_REVISION: 'The draft changed. Select its current revision before sending.',
    REQUEST_SCOPE_DENIED: 'The request must use the bound site and session.',
    REQUEST_RECONCILIATION_REQUIRED: 'Check the unresolved write before sending this draft again.',
    RUN_BUSY: 'Finish the active run or demonstration first.',
    INVALID_SKILL_JSON: 'Enter valid Skill JSON and test inputs.',
    SKILL_VERIFICATION_FAILED: 'The bound page did not pass the Skill’s read-only test. Review the site, inputs and steps.',
    STALE_SKILL_DRAFT: 'This Skill draft changed. Save your current revision before testing.',
    SKILL_VERSION_EXISTS: 'This version is already published. Set a new version to publish changes.',
    SKILL_NOT_FOUND: 'Choose an available published Skill version.',
    INVALID_SKILL_INPUTS: 'Check the JSON values against the Skill’s declared inputs.',
    SKILL_TOOL_VERSION_CHANGED: 'A required tool version has changed. Test and publish a new Skill version.',
    SKILL_INVALID_OUTPUT: 'The Skill did not return valid output.',
    SKILL_LOOP_LIMIT: 'The Skill reached its loop limit.',
    SKILL_STEP_LIMIT: 'The Skill reached its step limit.',
    INVALID_CRAWL_RULES: 'Check the source, fields, pagination, limits and deduplication rules.',
    INVALID_CRAWL_SOURCE: 'The source did not return a supported set of rows.',
    CRAWL_SCOPE_DENIED: 'The collection source must stay within the bound site and profile.',
    INVALID_CURSOR: 'The site rejected the current checkpoint.',
    INVALID_PAGINATION: 'Choose one visible same-site link for the next page.',
    TABLE_HEADER_MISMATCH: 'Match each field to a unique table header.',
    PAGE_ROWS_LIMIT: 'This page exceeds 100 rows. Narrow the row selection or page size.',
    EXPORT_WRITE_FAILED: 'Could not save the file. Choose a writable location and try again.',
    EXPORT_NO_SPACE: 'The target disk has insufficient space to finish the export.',
    INVALID_SCHEDULE: 'Choose a schedule with a future date and time.',
    INVALID_SCHEDULE_RULE: 'Check the schedule rule and local time.',
    INVALID_TIME_ZONE: 'Enter a valid IANA time zone.',
    SCHEDULE_UNSUPPORTED_TOOL: 'This Skill needs a model or an explicitly selected saved request. Run it interactively.',
    UNATTENDED_WRITE_REQUIRES_USER: 'The schedule paused before a write. Open the task to continue manually.',
    PREVIOUS_RUN_PENDING: 'Previous run still needs attention',
    MISSED: 'Missed trigger skipped',
    NOT_UNATTENDED: 'Missed trigger requires user action',
    SCHEDULE_CONTEXT_UNAVAILABLE: 'No authorized page was available',
    AUTHORIZATION_REVOKED: 'Run authorization revoked.'
  }
  const commandStates = {
    pause: ['RUNNING'], resume: ['PAUSED', 'WAITING_USER'],
    cancel: ['RUNNING', 'READY', 'PAUSED', 'WAITING_USER']
  }
  let selection
  let run
  let requestPending = false
  let demo
  let skillDraft
  let skillTrial
  const publishedSkills = new Map()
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
      refreshModels().catch(() => {})
      refreshRequests().catch(() => {})
      refreshPublishedSkills().catch(() => {})
      refreshSkillDrafts().catch(() => {})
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
    updateSkillButtons()
    updateCrawlButtons()
    get('studio-schedule-preview').disabled = requestPending
    get('studio-schedule-save').disabled = requestPending || !selection || !selectedSkill() || !schedulePreview || schedulePreview.nextAt === null
    get('studio-schedule-refresh').disabled = requestPending || !selection
    get('studio-diagnostics-load').disabled = requestPending
    bind.disabled = requestPending
    get('studio-request-send').disabled = requestPending || Boolean(demo?.active) || !selection || !draftClean
    requestAgent.disabled = !draftClean || modeSelect.value !== 'execute'
    get('studio-request-load-unknown').disabled = requestPending || !selection
    get('studio-request-check-unknown').disabled = requestPending || !selection || !draftClean || !unknownRequest.value
    for (const state of ['success', 'failure']) {
      get('studio-request-confirm-' + state).disabled = requestPending || !requestCheck || !selection || requestCheck.runId !== unknownRequest.value
    }
    get('studio-agent-check-model').disabled = requestPending || !modelSelect.value
    start.disabled = requestPending || Boolean(demo?.active) || !selection || !goal.value.trim() || (Boolean(modelSelect.value) && !share.checked) || (modeSelect.value === 'execute' && (!modelSelect.value || !share.checked))
    for (const [command, states] of Object.entries(commandStates)) {
      get('studio-agent-' + command).disabled = requestPending || !states.includes(run?.status) ||
        (command === 'resume' && Boolean(run?.waiting)) || (run?.persisted && command !== 'cancel')
    }
  }

  function render (snapshot) {
    if (snapshot.runId === run?.runId && snapshot.eventSeq < run.eventSeq) return
    run = snapshot
    get('studio-network').hidden = !snapshot.networkEnabled
    status.dataset.state = snapshot.status
    status.textContent = labels[snapshot.status] || snapshot.status
    if (snapshot.skill) {
      status.textContent = `${snapshot.skill.id} · ${snapshot.skill.version} · ${snapshot.status}`
      if (skillTrial?.runId === snapshot.runId && snapshot.status === 'SUCCEEDED') skillTrial.passed = true
    }
    if (errors[snapshot.reason]) status.textContent += ' · ' + errors[snapshot.reason]
    if (!selection) showContext(snapshot.context)
    result.replaceChildren()
    if (snapshot.plan?.length) {
      const plan = document.createElement('p')
      plan.textContent = 'Next actions · ' + snapshot.plan.join(' → ')
      result.append(plan)
    }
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
    if (snapshot.skill && snapshot.result) {
      const output = document.createElement('pre')
      output.textContent = JSON.stringify(snapshot.result, null, 2)
      result.append(output)
    } else if (snapshot.result?.text) {
      const text = document.createElement('p')
      text.textContent = snapshot.result.text
      result.append(text)
    }
    const data = snapshot.data
    if (data) {
      const summary = document.createElement('p')
      summary.textContent = [data.origin, data.source.kind, data.source.selector].join(' · ')
      result.append(summary)
      const table = document.createElement('table')
      const head = table.createTHead().insertRow()
      for (const field of data.fields) {
        const th = document.createElement('th')
        th.scope = 'col'
        th.textContent = field.name + ' (' + field.type + ')'
        head.append(th)
      }
      const body = table.createTBody()
      for (const item of data.rows) {
        const row = body.insertRow()
        for (const field of data.fields) row.insertCell().textContent = String(item[field.name] ?? '—')
      }
      result.append(table)
      for (const issue of data.issues) {
        const detail = document.createElement('p')
        detail.textContent = 'Row ' + issue.row + ' · ' + issue.field + ' · ' +
          (issue.code === 'REQUIRED' ? 'Required value missing' : 'Invalid field type')
        result.append(detail)
      }
    }
    const waiting = get('studio-agent-waiting')
    waiting.replaceChildren()
    waiting.hidden = !snapshot.waiting
    if (snapshot.waiting) {
      const approval = snapshot.waiting
      const detail = document.createElement('p')
      detail.textContent = approval.kind === 'human' ? approval.prompt :
        [approval.action, approval.origin, JSON.stringify(approval.summary || approval.args)].filter(Boolean).join(' · ')
      waiting.append(detail)
      const choices = approval.kind === 'human'
        ? [['accept-human', 'Continue'], ['reject-human', 'Decline']]
        : approval.kind === 'scheduled-action' ? [['takeover', 'Review this action manually']] : [['confirm', 'Confirm this action']]
      for (const [command, label] of choices) {
        const button = document.createElement('button')
        button.textContent = label
        button.addEventListener('click', () => request(async () => {
          render(await invoke('command-run', { runId: snapshot.runId, command, waitingRef: approval.id }))
        }))
        waiting.append(button)
      }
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

  function showModelScope () {
    const model = modelSettings.get(modelSelect.value)
    modeSelect.options[1].disabled = !model
    if (!model) modeSelect.value = 'analyze'
    share.checked = false
    get('studio-demo-share').checked = false
    get('studio-skill-share-run').checked = false
    get('studio-skill-model-consent').checked = false
    get('studio-demo-model-endpoint').textContent = model?.endpoint || ''
    get('studio-agent-consent').hidden = !model
    const fields = modeSelect.value === 'execute'
      ? 'the goal, page information, Action results and extracted fields'
      : 'the goal, title and site'
    get('studio-agent-model-scope').textContent = model
      ? 'Send ' + fields + (selection ? ' from ' + selection.origin : '') + ' to ' + model.endpoint
      : ''
    updateButtons()
  }

  async function refreshModels (selectedId) {
    const models = await invoke('list-models', {})
    const previous = selectedId || modelSelect.value
    modelSettings.clear()
    modelSelect.replaceChildren(new Option('Local observation', ''))
    for (const model of models) {
      modelSettings.set(model.id, model)
      const option = new Option(model.model + ' · ' + (model.protocol === 'anthropic' ? 'Anthropic' : 'OpenAI compatible'), model.id)
      option.disabled = !model.hasKey
      modelSelect.append(option)
    }
    modelSelect.value = modelSettings.has(previous) ? previous : ''
    showModelScope()
  }

  function showDraft () {
    const draft = requestDrafts.get(requestChoice.value)
    for (const [key, value] of Object.entries({
      title: draft?.title || '', url: draft?.url || '', method: draft?.method || 'GET', body: draft?.body || '',
      headers: JSON.stringify(draft?.headers || {}, null, 2), variables: JSON.stringify(draft?.variables || {}, null, 2)
    })) get('studio-request-' + key).value = value
    draftClean = Boolean(draft)
    requestAgent.checked = false
    get('studio-skill-request-consent').checked = false
    updateButtons()
  }

  async function refreshRequests (selectedId) {
    const drafts = await invoke('list-requests', {})
    const previous = selectedId || requestChoice.value
    requestDrafts.clear()
    requestChoice.replaceChildren(new Option('New draft', ''))
    for (const draft of drafts) {
      requestDrafts.set(draft.id, draft)
      requestChoice.append(new Option(draft.title + ' · v' + draft.revision, draft.id))
    }
    requestChoice.value = requestDrafts.has(previous) ? previous : ''
    showDraft()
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
  modelSelect.addEventListener('change', showModelScope)
  modeSelect.addEventListener('change', showModelScope)
  share.addEventListener('change', updateButtons)
  requestChoice.addEventListener('change', showDraft)
  for (const key of ['title', 'url', 'method', 'headers', 'body', 'variables']) {
    get('studio-request-' + key).addEventListener('input', () => {
      draftClean = false
      requestAgent.checked = false
      updateButtons()
    })
  }
  get('studio-request-save').addEventListener('click', () => request(async () => {
    const draft = Object.fromEntries(['title', 'url', 'method', 'headers', 'body', 'variables'].map(key => [key, get('studio-request-' + key).value]))
    try {
      draft.headers = JSON.parse(draft.headers)
      draft.variables = JSON.parse(draft.variables)
    } catch { throw new Error('INVALID_DRAFT') }
    const previous = requestDrafts.get(requestChoice.value)
    const saved = await invoke('save-request', { draft, ...(previous && { expected: { id: previous.id, revision: previous.revision } }) })
    await refreshRequests(saved.id)
    get('studio-request-result').textContent = 'Saved revision ' + saved.revision
  }))
  get('studio-request-send').addEventListener('click', () => request(async () => {
    const draft = requestDrafts.get(requestChoice.value)
    if (!draft || !draftClean || !selection) return
    const response = await invoke('send-request', { id: draft.id, revision: draft.revision, contextRef: selection.contextRef, authorized: true })
    get('studio-request-result').textContent = response.code === 'REQUEST_RECONCILIATION_REQUIRED'
      ? errors.REQUEST_RECONCILIATION_REQUIRED : JSON.stringify(response, null, 2)
  }))
  unknownRequest.addEventListener('change', () => { requestCheck = undefined; updateButtons() })
  get('studio-request-load-unknown').addEventListener('click', () => request(async () => {
    if (!selection) return
    const records = await invoke('list-unknown-requests', { contextRef: selection.contextRef })
    unknownRequest.replaceChildren(...records.map(item => new Option(item.goal + ' · ' + item.runId.slice(0, 8), item.runId)))
    requestCheck = undefined
    if (!records.length) get('studio-request-result').textContent = 'No unresolved requests on this site'
  }))
  get('studio-request-check-unknown').addEventListener('click', () => request(async () => {
    const draft = requestDrafts.get(requestChoice.value)
    if (!selection || !draft) return
    const runId = unknownRequest.value
    const response = await invoke('check-unknown-request', {
      runId, contextRef: selection.contextRef, draft: { id: draft.id, revision: draft.revision }
    })
    requestCheck = response.checkRef ? { runId, checkRef: response.checkRef } : undefined
    get('studio-request-result').textContent = JSON.stringify(response, null, 2)
  }))
  for (const [button, outcome] of [['success', 'SUCCEEDED'], ['failure', 'FAILED']]) {
    get('studio-request-confirm-' + button).addEventListener('click', () => request(async () => {
      if (!selection || !requestCheck) return
      await invoke('reconcile-unknown-request', { ...requestCheck, contextRef: selection.contextRef, outcome })
      unknownRequest.querySelector('option:checked')?.remove()
      requestCheck = undefined
      get('studio-request-result').textContent = outcome === 'SUCCEEDED' ? 'Confirmed success recorded' : 'Confirmed failure recorded'
    }))
  }
  get('studio-agent-save-model').addEventListener('click', () => request(async () => {
    const key = get('studio-agent-api-key')
    const model = await invoke('save-model', {
      protocol: get('studio-agent-protocol').value,
      endpoint: get('studio-agent-endpoint').value.trim(),
      model: get('studio-agent-model-name').value.trim(),
      apiKey: key.value
    })
    key.value = ''
    await refreshModels(model.id)
    status.textContent = 'Model saved'
  }))
  get('studio-agent-check-model').addEventListener('click', () => request(async () => {
    await invoke('check-model', { id: modelSelect.value })
    status.textContent = 'Model connection verified'
  }))
  const demoStart = get('studio-demo-start')
  const demoStop = get('studio-demo-stop')
  const demoEvidence = get('studio-demo-evidence')
  const demoShare = get('studio-demo-share')
  const skillText = get('studio-skill-json')
  const skillDraftButton = get('studio-skill-draft')
  const skillShareRun = get('studio-skill-share-run')
  const skillFromRun = get('studio-skill-from-run')
  const skillSave = get('studio-skill-save')
  const skillPublish = get('studio-skill-publish')
  const skillResult = get('studio-skill-result')
  const graphRoot = get('studio-graph-editor')
  const graphButton = get('studio-graph-open')
  const graph = require('studioSkillGraph.js')(graphRoot, {
    onChange (document) {
      skillText.value = JSON.stringify(document, null, 2)
      skillDraft = undefined
      skillTrial = undefined
      skillResult.textContent = 'Graph changed. Validate and save the draft.'
      updateButtons()
    }
  })
  const skillDraftPicker = get('studio-skill-draft-picker')
  const skillLoad = get('studio-skill-load')
  const skillExport = get('studio-skill-export')
  const skillTest = get('studio-skill-test')
  const skillPicker = get('studio-skill-picker')
  const skillRun = get('studio-skill-run')
  const skillHistory = get('studio-skill-history')
  const skillHistoryResult = get('studio-skill-history-result')
  const scheduleResult = get('studio-schedule-result')
  const scheduleList = get('studio-schedule-list')
  const scheduleTimeZone = get('studio-schedule-timezone')
  const scheduleRule = get('studio-schedule-rule')
  scheduleTimeZone.value = Intl.DateTimeFormat().resolvedOptions().timeZone
  let schedulePreview
  function formatScheduleDate (at, timeZone) {
    return at === null ? 'No upcoming run' : new Intl.DateTimeFormat([], { dateStyle: 'medium', timeStyle: 'medium', timeZone }).format(at) + ' · ' + timeZone
  }
  function readScheduleRule () {
    try { return JSON.parse(scheduleRule.value) } catch { throw new Error('INVALID_SCHEDULE_RULE') }
  }
  async function refreshSchedules () {
    if (!selection) return
    const contextRef = selection.contextRef
    const schedules = await invoke('list-schedules', { contextRef })
    if (selection?.contextRef !== contextRef) return
    scheduleList.replaceChildren()
    for (const item of schedules) {
      const row = document.createElement('section')
      const summary = document.createElement('p')
      summary.textContent = `${item.name} · ${item.skill.version} · ${item.active ? formatScheduleDate(item.nextAt, item.timeZone) : 'Disabled'}`
      row.append(summary)
      const disable = document.createElement('button')
      disable.textContent = 'Disable schedule'
      disable.disabled = !item.active
      disable.addEventListener('click', () => request(async () => {
        await invoke('disable-schedule', { contextRef, id: item.id })
        await refreshSchedules()
      }))
      row.append(disable)
      for (const trigger of item.triggers || []) {
        const itemView = document.createElement(trigger.runId ? 'button' : 'p')
        itemView.textContent = formatScheduleDate(trigger.at, item.timeZone) + ' · ' + (trigger.runId ? 'Open run' : errors[trigger.reason] || trigger.reason)
        if (trigger.runId) itemView.addEventListener('click', () => request(async () => {
          displaySkillRun(await invoke('open-scheduled-run', { contextRef, id: trigger.runId }))
        }))
        row.append(itemView)
      }
      scheduleList.append(row)
    }
  }
  get('studio-schedule-preview').addEventListener('click', () => request(async () => {
    schedulePreview = await invoke('preview-schedule', { rule: readScheduleRule(), timeZone: scheduleTimeZone.value.trim() })
    const { nextAt, timeZone } = schedulePreview
    scheduleResult.textContent = formatScheduleDate(nextAt, timeZone) + (nextAt === null ? '' : ' · ' + new Date(nextAt).toISOString())
  }))
  get('studio-schedule-save').addEventListener('click', () => request(async () => {
    const selected = selectedSkill()
    if (!selection || !selected || !schedulePreview) return
    const saved = await invoke('save-schedule', { contextRef: selection.contextRef, id: selected.id, version: selected.version,
      inputs: skillInputs(), rule: readScheduleRule(), timeZone: scheduleTimeZone.value.trim(), missed: get('studio-schedule-missed').value, authorized: true })
    scheduleResult.textContent = 'Scheduled ' + saved.name + ' · ' + formatScheduleDate(saved.nextAt, saved.timeZone)
    schedulePreview = undefined
    await refreshSchedules()
  }))
  get('studio-schedule-refresh').addEventListener('click', () => request(refreshSchedules))
  for (const field of [scheduleTimeZone, scheduleRule]) field.addEventListener('input', () => {
    schedulePreview = undefined
    scheduleResult.textContent = ''
    updateButtons()
  })
  function skillInputs () {
    try { return JSON.parse(get('studio-skill-inputs').value || '{}') } catch { throw new Error('INVALID_SKILL_JSON') }
  }
  function selectedSkill () { return publishedSkills.get(skillPicker.value) }
  function skillAuthorizations () {
    const draft = get('studio-skill-request-consent').checked && draftClean && requestDrafts.get(requestChoice.value)
    return {
      ...(modelSelect.value && get('studio-skill-model-consent').checked && { modelId: modelSelect.value, authorizeModel: true }),
      ...(draft && { requestDraft: { id: draft.id, revision: draft.revision } })
    }
  }
  function showPublishedScope () {
    const selected = selectedSkill()
    const summary = selected ? [selected.permissions.origins.join(', '), selected.permissions.tools.join(', '),
      Object.entries(selected.inputs).map(([key, field]) => `${key} (${field.type})`).join(', ')].filter(Boolean) : []
    get('studio-skill-scope').textContent = summary.join(' · ')
    updateButtons()
  }
  async function refreshPublishedSkills (selectedId) {
    const items = await invoke('list-published-skills', {})
    const current = selectedId || skillPicker.value
    publishedSkills.clear()
    skillPicker.replaceChildren(new Option('Choose a version', ''))
    for (const item of items) {
      const key = item.id + '@' + item.version
      publishedSkills.set(key, item)
      skillPicker.append(new Option(item.name + ' · ' + item.version, key))
    }
    if (publishedSkills.has(current)) skillPicker.value = current
    showPublishedScope()
  }
  async function refreshSkillDrafts (selectedId) {
    const drafts = await invoke('list-skill-drafts', {})
    const current = selectedId || skillDraftPicker.value
    skillDraftPicker.replaceChildren(new Option('Choose a draft', ''))
    for (const draft of drafts) skillDraftPicker.append(new Option(draft.name + ' · ' + draft.version, draft.id))
    if (drafts.some(draft => draft.id === current)) skillDraftPicker.value = current
    updateButtons()
  }
  function displaySkillRun (snapshot) {
    sessionStorage.setItem('studio-run-id', snapshot.runId)
    render(snapshot)
  }
  function updateSkillButtons () {
    demoStart.disabled = requestPending || !selection || Boolean(demo?.active)
    demoStop.disabled = requestPending || !demo?.active
    demoShare.disabled = requestPending || !demo || demo.active || !modelSelect.value
    skillDraftButton.disabled = demoShare.disabled || !demoShare.checked
    skillShareRun.disabled = requestPending || !selection || run?.status !== 'SUCCEEDED' || !modelSelect.value
    skillFromRun.disabled = skillShareRun.disabled || !skillShareRun.checked
    skillSave.disabled = requestPending || !skillText.value.trim()
    const ready = !requestPending && Boolean(selection) && !demo?.active
    skillPublish.disabled = !ready || !skillDraft
    skillLoad.disabled = requestPending || !skillDraftPicker.value
    skillExport.disabled = requestPending || !skillDraft
    graphButton.disabled = requestPending || !skillText.value.trim()
    skillPublish.textContent = skillTrial?.passed ? 'Publish tested revision' : 'Run read-only test and publish'
    skillTest.disabled = !ready || !skillDraft
    skillRun.disabled = !ready || !selectedSkill()?.permissions.origins.includes(selection?.origin)
    skillHistory.disabled = !selection || requestPending
  }
  function showSkillDraft (saved) {
    skillDraft = saved.issues ? undefined : saved
    skillTrial = undefined
    if (saved.issues) {
      skillResult.textContent = saved.issues.map(issue => [issue.node, issue.field, issue.code].filter(Boolean).join(' · ')).join('\n')
      if (!graphRoot.hidden) {
        try { graph.show(JSON.parse(skillText.value), saved.issues) } catch { /* The source may be invalid YAML. */ }
      }
      return
    }
    skillText.value = JSON.stringify(saved.document, null, 2)
    if (!graphRoot.hidden) graph.show(saved.document)
    skillResult.textContent = 'Draft saved. Steps are unverified.'
  }
  demoStart.addEventListener('click', () => request(async () => {
    if (!selection) return
    demo = await invoke('start-demo', { contextRef: selection.contextRef, authorized: true })
    demoShare.checked = false
    demoEvidence.textContent = 'Recording demonstration on ' + demo.origin
  }))
  demoStop.addEventListener('click', () => request(async () => {
    if (!demo?.active) return
    const evidence = await invoke('stop-demo', { id: demo.id })
    demo = { id: demo.id, active: false }
    demoEvidence.textContent = JSON.stringify(evidence, null, 2)
  }))
  skillDraftButton.addEventListener('click', () => request(async () => {
    if (!demo || demo.active || !modelSelect.value || !demoShare.checked) return
    demoShare.checked = false
    showSkillDraft(await invoke('draft-skill', { id: demo.id, modelId: modelSelect.value, authorized: true }))
    if (skillDraft) await refreshSkillDrafts(skillDraft.id)
  }))
  skillShareRun.addEventListener('change', updateButtons)
  skillFromRun.addEventListener('click', () => request(async () => {
    if (!selection || run?.status !== 'SUCCEEDED' || !modelSelect.value || !skillShareRun.checked) return
    skillShareRun.checked = false
    showSkillDraft(await invoke('draft-skill-from-run', { runId: run.runId, modelId: modelSelect.value,
      contextRef: selection.contextRef, authorized: true }))
    if (skillDraft) await refreshSkillDrafts(skillDraft.id)
  }))
  skillText.addEventListener('input', () => {
    skillDraft = undefined
    skillTrial = undefined
    graphRoot.hidden = true
    graphButton.setAttribute('aria-expanded', 'false')
    graphButton.textContent = 'Open graph editor'
    updateSkillButtons()
  })
  graphButton.setAttribute('aria-expanded', 'false')
  graphButton.addEventListener('click', () => request(async () => {
    if (!graphRoot.hidden) {
      graphRoot.hidden = true
      graphButton.setAttribute('aria-expanded', 'false')
      graphButton.textContent = 'Open graph editor'
      return
    }
    let document
    try { document = JSON.parse(skillText.value) } catch { document = skillDraft?.document }
    if (!document) throw new Error('INVALID_SKILL_JSON')
    graph.show(document)
    graphRoot.hidden = false
    graphButton.setAttribute('aria-expanded', 'true')
    graphButton.textContent = 'Close graph editor'
  }))
  demoShare.addEventListener('change', updateSkillButtons)
  skillSave.addEventListener('click', () => request(async () => {
    let document
    try { document = JSON.parse(skillText.value) } catch { /* YAML is parsed and validated in the main process. */ }
    showSkillDraft(await invoke('save-skill-draft', document === undefined ? { source: skillText.value } : { document }))
    if (skillDraft) await refreshSkillDrafts(skillDraft.id)
  }))
  skillDraftPicker.addEventListener('change', updateButtons)
  skillLoad.addEventListener('click', () => request(async () => {
    showSkillDraft(await invoke('get-skill-draft', { id: skillDraftPicker.value }))
  }))
  skillExport.addEventListener('click', () => request(async () => {
    const exported = await invoke('export-skill-yaml', { id: skillDraft.id, revision: skillDraft.revision })
    skillText.value = exported.source
  }))
  skillPublish.addEventListener('click', () => request(async () => {
    if (!skillDraft || !selection) return
    const published = await invoke('publish-skill', {
      id: skillDraft.id,
      revision: skillDraft.revision,
      contextRef: selection.contextRef,
      approved: true,
      ...(skillTrial?.passed ? { testRunId: skillTrial.runId } : { inputs: skillInputs() })
    })
    skillResult.textContent = 'Published ' + published.id + ' · ' + published.version + '\n' + JSON.stringify(published.testEvidence, null, 2)
    await refreshPublishedSkills(published.id + '@' + published.version)
  }))
  skillPicker.addEventListener('change', showPublishedScope)
  skillTest.addEventListener('click', () => request(async () => {
    if (!skillDraft || !selection) return
    const trial = await invoke('start-skill-test', { id: skillDraft.id, revision: skillDraft.revision,
      contextRef: selection.contextRef, inputs: skillInputs(), authorized: true, ...skillAuthorizations() })
    if (trial.issues) return showSkillDraft(trial)
    skillTrial = { runId: trial.runId, passed: false }
    displaySkillRun(trial)
  }))
  skillRun.addEventListener('click', () => request(async () => {
    const selected = selectedSkill()
    if (!selected || !selection) return
    displaySkillRun(await invoke('start-skill', { id: selected.id, version: selected.version,
      contextRef: selection.contextRef, inputs: skillInputs(), authorized: true, ...skillAuthorizations() }))
  }))
  skillHistory.addEventListener('click', () => request(async () => {
    if (!selection) return
    const history = await invoke('list-skill-runs', { contextRef: selection.contextRef })
    skillHistoryResult.textContent = history.length ? JSON.stringify(history, null, 2) : 'No Skill runs for this site and profile.'
  }))
  const crawlRules = get('studio-crawl-rules')
  const datasetPicker = get('studio-dataset-picker')
  const crawlStatus = get('studio-crawl-status')
  const crawlResult = get('studio-crawl-result')
  let crawlPreview
  let dataset
  let datasetOffset = 0
  let datasetTimer
  let exportJob
  let exportTimer
  const exportStatus = get('studio-export-status')

  function collectionRules () {
    let rules
    try { rules = JSON.parse(crawlRules.value) } catch { throw new Error('INVALID_CRAWL_RULES') }
    if (!rules || typeof rules !== 'object' || Array.isArray(rules)) throw new Error('INVALID_CRAWL_RULES')
    const draft = draftClean && requestDrafts.get(requestChoice.value)
    if (rules.source?.kind === 'json' && !rules.requestDraft && draft) {
      rules.requestDraft = { id: draft.id, revision: draft.revision }
    }
    return rules
  }
  function updateCrawlButtons () {
    const ready = !requestPending && Boolean(selection) && !demo?.active
    get('studio-crawl-preview').disabled = !ready || !crawlRules.value.trim()
    get('studio-crawl-start').disabled = !ready || !crawlPreview
    get('studio-dataset-list').disabled = !ready
    get('studio-crawl-pause').disabled = !ready || !dataset?.active
    get('studio-crawl-resume').disabled = !ready || !dataset?.canResume || dataset.active
    get('studio-dataset-prev').disabled = !ready || !dataset || datasetOffset <= 0
    get('studio-dataset-next').disabled = !ready || !dataset || datasetOffset + 100 >= dataset.count
    get('studio-export-start').disabled = !ready || !dataset || dataset.active || exportJob?.status === 'RUNNING'
    get('studio-export-cancel').disabled = requestPending || exportJob?.status !== 'RUNNING'
    get('studio-cleanup-data').disabled = requestPending
  }
  function showCrawlRows (fields, rows, issues) {
    crawlResult.replaceChildren()
    const table = document.createElement('table')
    const headings = table.createTHead().insertRow()
    for (const { name } of fields) {
      const heading = document.createElement('th')
      heading.scope = 'col'
      heading.textContent = name
      headings.append(heading)
    }
    const body = table.createTBody()
    for (const row of rows) {
      const cells = body.insertRow()
      for (const { name } of fields) cells.insertCell().textContent = String(row[name] ?? '—')
    }
    crawlResult.append(table)
    for (const issue of issues.slice(0, 25)) {
      const item = document.createElement('p')
      item.textContent = [issue.page && 'Page ' + issue.page, 'Row ' + issue.row, issue.field, issue.code].filter(Boolean).join(' · ')
      crawlResult.append(item)
    }
  }
  async function refreshDatasets (selectedId) {
    const contextRef = selection?.contextRef
    if (!contextRef) return
    const datasets = await invoke('list-datasets', { contextRef })
    if (selection?.contextRef !== contextRef) return
    const previous = selectedId || datasetPicker.value
    datasetPicker.replaceChildren(new Option('Choose a dataset', ''))
    for (const item of datasets) datasetPicker.append(new Option(`${item.count} rows · ${item.rules.source.selector} · ${item.id.slice(0, 8)}`, item.id))
    if (datasets.some(item => item.id === previous)) datasetPicker.value = previous
  }
  async function readDataset () {
    clearTimeout(datasetTimer)
    const contextRef = selection?.contextRef
    const id = datasetPicker.value
    if (!contextRef || !id) return
    const result = await invoke('get-dataset', { contextRef, id, offset: datasetOffset })
    if (selection?.contextRef !== contextRef || datasetPicker.value !== id) return
    dataset = result.dataset
    crawlStatus.textContent = `${dataset.active ? 'Collecting' : dataset.status} · ${dataset.pages} pages · ${dataset.count} rows · ${dataset.duplicates} duplicates · ${dataset.issueCount} issues` +
      (dataset.reason ? ' · ' + (errors[dataset.reason] || dataset.reason) : '')
    showCrawlRows(dataset.rules.fields, result.rows, result.issues)
    updateButtons()
    if (dataset.active && !panel.hidden) datasetTimer = setTimeout(() => readDataset().catch(() => {}), 400)
  }
  function resetCrawlContext () {
    clearTimeout(datasetTimer)
    dataset = undefined
    datasetOffset = 0
    crawlPreview = undefined
    datasetPicker.replaceChildren(new Option('Choose a dataset', ''))
    crawlResult.replaceChildren()
    crawlStatus.textContent = ''
  }
  crawlRules.addEventListener('input', () => { crawlPreview = undefined; updateButtons() })
  requestChoice.addEventListener('change', () => { crawlPreview = undefined; updateButtons() })
  get('studio-crawl-preview').addEventListener('click', () => request(async () => {
    if (!selection) return
    const rules = collectionRules()
    const sample = await invoke('preview-crawl', { contextRef: selection.contextRef, rules })
    crawlPreview = sample.truncated ? undefined : JSON.stringify(rules)
    crawlStatus.textContent = sample.truncated ? errors.PAGE_ROWS_LIMIT : `Preview · ${sample.rows.length} rows · ${sample.issues.length} field issues`
    showCrawlRows(sample.fields, sample.rows, sample.issues)
  }))
  get('studio-crawl-start').addEventListener('click', () => request(async () => {
    if (!selection) return
    const rules = collectionRules()
    if (JSON.stringify(rules) !== crawlPreview) throw new Error('INVALID_CRAWL_RULES')
    const started = await invoke('start-crawl', { contextRef: selection.contextRef, rules, authorized: true })
    datasetOffset = 0
    await refreshDatasets(started.id)
    await readDataset()
  }))
  datasetPicker.addEventListener('change', () => request(async () => {
    datasetOffset = 0
    dataset = undefined
    await readDataset()
  }))
  get('studio-dataset-list').addEventListener('click', () => request(async () => { await refreshDatasets(); await readDataset() }))
  for (const [control, change] of [['prev', -100], ['next', 100]]) {
    get('studio-dataset-' + control).addEventListener('click', () => request(async () => { datasetOffset += change; await readDataset() }))
  }
  for (const command of ['pause', 'resume']) {
    get('studio-crawl-' + command).addEventListener('click', () => request(async () => {
      if (!selection || !dataset) return
      await invoke(command + '-crawl', { contextRef: selection.contextRef, id: dataset.id, ...(command === 'resume' && { authorized: true }) })
      await readDataset()
    }))
  }
  function showExport (snapshot) {
    clearTimeout(exportTimer)
    exportJob = snapshot
    if (snapshot.status === 'SUCCEEDED') exportStatus.textContent = `${snapshot.rows} rows saved to ${snapshot.path}`
    else if (snapshot.status === 'FAILED') exportStatus.textContent = errors[snapshot.reason] || 'Export failed.'
    else if (snapshot.status === 'CANCELLED') exportStatus.textContent = 'Export cancelled.'
    else {
      exportStatus.textContent = 'Writing export…'
      exportTimer = setTimeout(async () => {
        try { showExport(await invoke('get-dataset-export', { id: snapshot.id })) } catch {
          exportJob = undefined
          exportStatus.textContent = 'Export status unavailable.'
          updateButtons()
        }
      }, 350)
    }
    updateButtons()
  }
  get('studio-export-start').addEventListener('click', () => request(async () => {
    if (!selection || !dataset) return
    const format = get('studio-export-format').value
    if (dataset.status !== 'COMPLETE' || dataset.reason) {
      if (!window.confirm(`Export the current ${dataset.count} rows from this partial dataset?`)) return
    }
    showExport(await invoke('start-dataset-export', { contextRef: selection.contextRef, id: dataset.id, version: dataset.version, format }))
  }))
  get('studio-export-cancel').addEventListener('click', () => request(async () => {
    if (exportJob?.status === 'RUNNING') showExport(await invoke('cancel-dataset-export', { id: exportJob.id }))
  }))
  get('studio-cleanup-data').addEventListener('click', () => request(async () => {
    const cleanup = await invoke('cleanup-studio-data', {})
    get('studio-cleanup-status').textContent = cleanup.cancelled ? 'Cleanup cancelled.' :
      `${cleanup.runsDeleted} completed runs removed · ${cleanup.bodiesEvicted} network previews evicted`
  }))
  async function showDiagnostics () {
    const scope = get('studio-diagnostics-scope')
    const history = get('studio-diagnostics-runs')
    const { scope: { origin, profileId }, history: runs } = await invoke('studio-diagnostics', selection ? { contextRef: selection.contextRef } : {})
    scope.textContent = `${origin} · Profile ${profileId}`
    history.replaceChildren()
    for (const item of runs) {
      const entry = document.createElement('details')
      const summary = document.createElement('summary')
      summary.textContent = [item.goal, item.source, item.skill?.version, item.status].filter(Boolean).join(' · ')
      entry.append(summary)
      const detail = document.createElement('pre')
      detail.textContent = [errors[item.reason] || item.reason, ...item.steps.map(step => `${step.action} · ${step.status}`)].filter(Boolean).join('\n')
      if (detail.textContent) entry.append(detail)
      if (item.revocable) {
        const revoke = document.createElement('button')
        revoke.textContent = 'Revoke run authorization'
        revoke.addEventListener('click', () => request(async () => {
          const snapshot = await invoke('revoke-run-authorization', { runId: item.runId })
          if (run?.runId === snapshot.runId) render(snapshot)
          await showDiagnostics()
        }))
        entry.append(revoke)
      }
      history.append(entry)
    }
    if (!history.childNodes.length) history.textContent = 'No recent tasks in this site and profile.'
  }
  get('studio-diagnostics-load').addEventListener('click', () => request(showDiagnostics))
  bind.addEventListener('click', () => request(async () => {
    selection = await invoke('bind-context', {
      tabId: tabs.getSelected(), includeSelection: get('studio-include-selection').checked
    })
    showContext(selection)
    requestCheck = undefined
    unknownRequest.replaceChildren()
    get('studio-storage-result').textContent = ''
    skillHistoryResult.textContent = ''
    resetCrawlContext()
    scheduleList.replaceChildren()
    schedulePreview = undefined
    get('studio-diagnostics-scope').textContent = ''
    get('studio-diagnostics-runs').replaceChildren()
    await refreshSchedules()
    await refreshDatasets()
    showModelScope()
    status.textContent = 'Page bound'
  }))
  start.addEventListener('click', () => request(async () => {
    if (!selection) return
    const draft = modeSelect.value === 'execute' && requestAgent.checked && draftClean && requestDrafts.get(requestChoice.value)
    const snapshot = await invoke('start-run', {
      contextRef: selection.contextRef, goal: goal.value, mode: modeSelect.value,
      recordNetwork: get('studio-agent-record-network').checked,
      ...(draft && { requestDraft: { id: draft.id, revision: draft.revision } }),
      ...(modelSelect.value ? { modelId: modelSelect.value, authorizeModel: share.checked } : {})
    })
    selection = undefined
    sessionStorage.setItem('studio-run-id', snapshot.runId)
    render(snapshot)
  }))
  get('studio-storage-read').addEventListener('click', () => request(async () => {
    if (!selection) throw new Error('INVALID_CONTEXT')
    const evidence = await invoke('read-site-storage', { contextRef: selection.contextRef,
      key: get('studio-storage-key').value.trim(), area: get('studio-storage-area').value })
    get('studio-storage-result').textContent = evidence.value ?? 'Key not present'
  }))
  get('studio-network-refresh').addEventListener('click', () => request(async () => {
    if (!run?.networkEnabled) return
    const runId = run.runId
    const evidence = await invoke('list-network', { runId })
    const requests = get('studio-network-requests')
    const output = get('studio-network-result')
    requests.replaceChildren()
    output.textContent = ''
    for (const record of evidence) {
      const button = document.createElement('button')
      button.textContent = [record.method, record.status || 'Pending', record.url].join(' · ')
      button.addEventListener('click', () => request(async () => {
        output.textContent = JSON.stringify(await invoke('get-network', { runId, id: record.id }), null, 2)
      }))
      requests.append(button)
    }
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

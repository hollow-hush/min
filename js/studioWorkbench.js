module.exports = function setupStudioWorkbench () {
  const webviews = require('webviews.js')
  const renderMarkdown = require('studioMarkdown.js')
  const get = id => document.getElementById(id)
  const panel = get('studio-agent-panel')
  const resizeHandle = get('studio-agent-resize')
  const toggle = get('studio-agent-toggle')
  const goal = get('studio-agent-goal')
  const status = get('studio-agent-status')
  const contextLabel = get('studio-agent-context')
  const contextError = get('studio-context-error')
  const result = get('studio-agent-result')
  const start = get('studio-agent-start')
  const bind = get('studio-bind-context')
  const modelSelect = get('studio-agent-model')
  const fullAccessInput = get('studio-agent-full-access')
  const fullAccessSetting = get('studio-settings-full-access')
  const turnLimitInput = get('studio-model-turn-limit')
  const contextBudgetInput = get('studio-model-context-budget')
  const evidenceThresholdInput = get('studio-evidence-threshold')
  const logSettingsGroup = get('studio-settings-logs')
  const main = get('studio-agent-main')
  const agentContent = document.querySelector('.studio-agent-content')
  const orchestrationInputDialog = get('studio-orchestration-input')
  const orchestrationInputQuestion = get('studio-orchestration-input-question')
  const orchestrationInputValue = get('studio-orchestration-input-value')
  const orchestrationInputConfirm = get('studio-orchestration-input-confirm')
  const orchestrationInputCancel = get('studio-orchestration-input-cancel')
  const settings = get('studio-settings')
  const settingsButton = get('studio-open-settings')
  const settingsBack = get('studio-settings-back')
  const promptList = get('studio-prompt-list')
  const promptsResetAll = get('studio-prompts-reset-all')
  const settingsStatus = get('studio-settings-status')
  const orchestrationPanel = get('studio-orchestration')
  const orchestrationOpen = get('studio-orchestration-open')
  const orchestrationBack = get('studio-orchestration-back')
  const orchestrationStatus = get('studio-orchestration-status')
  const orchestrationName = get('studio-orchestration-name')
  const orchestrationListView = get('studio-orchestration-list-view')
  const orchestrationEditorView = get('studio-orchestration-editor-view')
  const orchestrationListStatus = get('studio-orchestration-list-status')
  const orchestrationList = get('studio-orchestration-list')
  const orchestrationNew = get('studio-orchestration-new')
  const pageContentOpen = get('studio-page-content-open')
  const pageContentPanel = get('studio-page-content')
  const pageContentBack = get('studio-page-content-back')
  const pageContentMeta = get('studio-page-content-meta')
  const pageContentBody = get('studio-page-content-body')
  const extractionPreviewPanel = get('studio-extraction-preview-panel')
  const extractionPreviewClose = get('studio-extraction-preview-close')
  const extractionPreviewMeta = get('studio-extraction-preview-meta')
  const extractionPreviewBody = get('studio-extraction-preview-body')
  const retryMax = get('studio-retry-max')
  const retryBackoffMin = get('studio-retry-backoff-min')
  const retryBackoffMax = get('studio-retry-backoff-max')
  const retryReauth = get('studio-retry-reauth')
  const retryPageFailure = get('studio-retry-page-failure')
  const retrySkipped = get('studio-retry-skipped')
  const retrySave = get('studio-retry-save')
  const retryStatus = get('studio-retry-status')
  const orchestrationToList = get('studio-orchestration-to-list')
  const orchestrationDelete = get('studio-orchestration-delete')
  const orchestrationAdd = get('studio-orchestration-add')
  const orchestrationSave = get('studio-orchestration-save')
  const orchestrationRun = get('studio-orchestration-run')
  const orchestrationDryRun = get('studio-orchestration-dry-run')
  const orchestrationRetry = get('studio-orchestration-retry')
  const orchestrationSteps = get('studio-orchestration-steps')
  const capturePanel = get('studio-capture')
  const captureBack = get('studio-capture-back')
  const captureStatus = get('studio-capture-status')
  const captureStart = get('studio-capture-start')
  const captureStop = get('studio-capture-stop')
  const captureDiscard = get('studio-capture-discard')
  const captureToggleDetail = get('studio-capture-toggle-detail')
  const captureRequests = get('studio-capture-requests')
  const captureSearch = get('studio-capture-search')
  const captureTypeFilter = get('studio-capture-type-filter')
  const captureStatusFilter = get('studio-capture-status-filter')
  const captureSelectAll = get('studio-capture-select-all')
  const captureSelectNone = get('studio-capture-select-none')
  const captureSelection = get('studio-capture-selection')
  const captureAllCurl = get('studio-capture-all-curl')
  const captureAllCurlText = get('studio-capture-all-curl-text')
  const captureDetail = get('studio-capture-detail')
  const captureModelLabel = get('studio-capture-model-label')
  const captureThread = get('studio-capture-thread')
  const captureQuestion = get('studio-capture-question')
  const captureAnalyze = get('studio-capture-analyze')
  const captureApply = get('studio-capture-apply')
  const captureJsBox = get('studio-capture-js-box')
  const captureJs = get('studio-capture-js')
  const captureAnalysis = get('studio-capture-analysis')
  const captureAnalysisBody = get('studio-capture-analysis-body')
  const captureResultEmpty = get('studio-capture-result-empty')
  const captureTabChat = get('studio-capture-tab-chat')
  const captureTabResult = get('studio-capture-tab-result')
  const captureViewChat = get('studio-capture-view-chat')
  const captureViewResult = get('studio-capture-view-result')
  const captureTest = get('studio-capture-test')
  const captureTestInputs = get('studio-capture-test-inputs')
  const captureTestRun = get('studio-capture-test-run')
  const captureTestStop = get('studio-capture-test-stop')
  const captureTestRepair = get('studio-capture-test-repair')
  const captureTestResult = get('studio-capture-test-result')
  const captureChat = capturePanel.querySelector('.studio-capture-chat')
  const captureChatResize = get('studio-capture-chat-resize')
  const runStatus = get('studio-run-status')
  const runStatusLabel = get('studio-run-status-label')
  const modelSettingsButton = get('studio-open-model-settings')
  const modelSettingsGroup = get('studio-settings-model')
  const modelSettings = new Map()
  let preferredModel
  try { preferredModel = localStorage.getItem('studio-preferred-model') ?? undefined } catch { /* Preferences are optional. */ }
  const requestDrafts = new Map()
  const requestChoice = get('studio-request-choice')
  const requestAgent = get('studio-request-agent')
  const unknownRequest = get('studio-request-unknown')
  let requestCheck
  let draftClean = false
  const labels = {
    CREATED: '准备中',
    READY: '就绪',
    RUNNING: '处理中',
    WAITING_USER: '等待确认',
    PAUSED: '已暂停',
    SUCCEEDED: '已完成',
    FAILED: '运行失败',
    CANCELLED: '已取消',
    UNKNOWN: '结果未知'
  }
  const errors = {
    INVALID_CONTEXT: '当前页面绑定已失效或没有可用页面，请打开页面并点击“刷新当前页”后重试。',
    DOCUMENT_CHANGED: '页面已经变化。',
    SESSION_EXPIRED: '登录状态已失效，请在当前页面重新登录后继续。',
    CONTEXT_IN_USE: '这个页面已有正在进行的运行。',
    CONTEXT_UNAVAILABLE: '页面没有可读取的正文，或当前页面不支持调试读取。请确认页面已打开且不是浏览器内部页面，再重试。',
    ACTION_FAILED: '操作没有完成，请检查页面后重试。',
    RESULT_UNKNOWN: '点击或写入已经发出，但页面在返回结果前发生了变化。请查看运行日志确认实际结果。',
    INVALID_COMMAND: '当前运行不能执行这个命令。',
    INVALID_ARGUMENTS: '请检查必填字段后重试。',
    REPLAY_INCOMPLETE: '录制中缺少可回放的目标或输入。',
    REPLAY_START_PAGE_MISMATCH: '请恢复录制时的业务页面后重试。',
    INVALID_WORKFLOW_SOURCE: '请选择工作台生成的录制 JS 文件。',
    WORKFLOW_UNAVAILABLE: '当前没有可执行的录制脚本。',
    INVALID_ORCHESTRATION: '请检查编排名称、步骤字段和延迟。',
    ORCHESTRATION_NOT_FOUND: '编排不存在或已被删除。',
    UNSUPPORTED_STEP: '当前版本还不能执行滑动或 AI 填写步骤。',
    INVALID_OUTPUTS: '请求输出必须返回 { outputs: { ... } }。',
    MISSING_OUTPUT: '缺少声明的必填输出。',
    INVALID_OUTPUT_TYPE: '输出值类型与声明不符。',
    REQUEST_SOURCE_EMPTY: '请求步骤还没有可执行的 JS。',
    MISSING_INPUT: '请求步骤缺少必填输入参数，请在编辑器中填写后重试。',
    INVALID_INPUT: '请求输入参数类型不正确。',
    INVALID_ANALYSIS: '请求分析结果缺少目标请求、参数来源或依赖结构。',
    INVALID_JAVASCRIPT: '生成的请求 JS 语法无效。',
    REQUEST_STEP_FAILED: '请求步骤执行失败，请查看运行日志。',
    NATIVE_REQUEST_UNAVAILABLE: '当前环境不支持请求会话桥接。',
    UNSUPPORTED_LOCATOR: '这个步骤没有可用的 CSS 或 XPath 选择器，请重新拾取控件。',
    INVALID_URL: '跳转步骤的 URL 无效。',
    ENCRYPTION_UNAVAILABLE: '本机安全存储不可用，无法加密保存或读取填写值。',
    ORCHESTRATION_DECRYPT_FAILED: '无法解密这组编排的填写值，可能来自其他设备或用户。',
    CAPTURE_BUSY: '已经有捕获在运行，请先停止。',
    CAPTURE_NOT_FOUND: '捕获不存在或已过期。',
    ORIGIN_NOT_ALLOWED: '当前页面与捕获来源不一致，请回到捕获时的页面再测试。',
    WRITE_CONFIRMATION_REQUIRED: '测试执行包含写请求，需要确认后才能发送。',
    CAPTURE_TOO_LARGE: '捕获内容过大，请缩短操作或减少请求。',
    CAPTURE_DECRYPT_FAILED: '无法解密捕获内容，可能来自其他设备或用户。',
    PROMPT_NOT_FOUND: '提示词不存在。',
    INVALID_PROMPT: '提示词不能为空，且长度不能超过 24000 字符。',
    LOCATOR_MISMATCH: '目标控件与录制时的类型或名称不一致。',
    ELEMENT_NOT_FOUND: '没有找到录制时操作的控件。',
    ELEMENT_AMBIGUOUS: '有多个控件符合录制时的定位条件。',
    ELEMENT_NOT_INTERACTABLE: '目标控件被遮挡或已经移动。',
    MISSING_WORKFLOW_INPUT: '请填写脚本所需的输入。',
    WORKFLOW_PARAMETER_UNAVAILABLE: '接口响应缺少后续步骤需要的参数。',
    ROOT_NOT_FOUND: '采集区域 root 没有匹配到元素，请清除 root 或重新选择包含结果的区域。',
    FIELDS_OUTSIDE_ROOT: '采集区域 root 内没有匹配到任何字段元素，root 可能选成了分页按钮或无关区域；请清除 root 或重新拾取结果容器。',
    DATASET_NOT_FOUND: '数据集不存在或已被删除。',
    INVALID_SOURCE_SELECTOR: '提取范围需要有效的 CSS 选择器。',
    INVALID_FIELD_SELECTOR: '提取字段需要有效的 CSS 选择器。',
    INVALID_TABLE: '未定位到受支持的表格。',
    TABLE_HEADER_MISMATCH: '表头缺失或字段与列标题不匹配。',
    SUBAGENT_USE_CURRENT_TAB: '可直接在当前标签页完成。',
    SUBAGENT_BUDGET_EXCEEDED: '子 Agent 的模型轮次不足。',
    INVALID_MODEL_ENDPOINT: '请输入完整的 HTTPS API 地址，或本机回环地址。',
    MODEL_AUTHORIZATION_REQUIRED: '开始前请确认所选模型和发送的数据。',
    MODEL_CONFIGURATION_REQUIRED: '开始前请先保存模型和 API 密钥。',
    MODEL_STORAGE_UNAVAILABLE: '本机安全存储不可用。',
    MODEL_ENDPOINT_BLOCKED: '配置的模型地址被阻止。',
    MODEL_AUTH_FAILED: '模型端点拒绝了凭据。',
    MODEL_UNAVAILABLE: '无法访问模型端点，请检查模型地址和网络。',
    MODEL_ENDPOINT_NOT_FOUND: '模型端点找不到（HTTP 404/405）。请检查 API 地址是否包含完整接口路径，并与协议匹配。',
    MODEL_REQUEST_REJECTED: '模型端点拒绝了请求。请检查模型 ID、权限和请求参数。',
    MODEL_SERVICE_ERROR: '模型服务暂时不可用，请稍后重试。',
    WORKBENCH_REQUEST_FAILED: '工作台请求没有完成，请重试；如果持续出现，请查看主进程日志。',
    INVALID_MODEL_RESPONSE: '模型返回了无效响应。',
    MODEL_BUDGET_EXCEEDED: '已达到本次任务的模型轮次上限。请在设置 → 运行与网络调整“单次任务模型轮次上限”后重试。',
    RATE_LIMITED: '模型端点正在限流。',
    TIMEOUT: '模型响应超时。',
    NETWORK_UNAVAILABLE: '本次运行没有可用的网络证据。',
    INVALID_STORAGE_QUERY: '请输入允许的、非敏感的存储键。',
    INVALID_DRAFT: '请检查请求地址、方法、字段和请求体。',
    INVALID_HEADER: '请使用普通业务请求头，并保持单行有效值。',
    STALE_REVISION: '草稿已变化，请选择当前修订后再发送。',
    REQUEST_SCOPE_DENIED: '请求必须使用绑定的站点和会话。',
    REQUEST_RECONCILIATION_REQUIRED: '请先核对未决写入，再重新发送这个草稿。',
    RUN_BUSY: '请先完成当前运行或演示。',
    INVALID_SKILL_JSON: '请输入有效的 Skill JSON 和测试输入。',
    SKILL_VERIFICATION_FAILED: '绑定页面没有通过 Skill 的只读测试，请检查站点、输入和步骤。',
    STALE_SKILL_DRAFT: 'Skill 草稿已变化，请保存当前修订后再测试。',
    SKILL_VERSION_EXISTS: '这个版本已经发布，请使用新版本发布修改。',
    SKILL_NOT_FOUND: '请选择一个可用的已发布 Skill 版本。',
    INVALID_SKILL_INPUTS: '请检查 JSON 值是否符合 Skill 声明的输入。',
    SKILL_TOOL_VERSION_CHANGED: '依赖的工具版本已变化，请测试并发布新的 Skill 版本。',
    SKILL_INVALID_OUTPUT: 'Skill 没有返回有效输出。',
    SKILL_LOOP_LIMIT: 'Skill 已达到循环上限。',
    SKILL_STEP_LIMIT: 'Skill 已达到步骤上限。',
    INVALID_CRAWL_RULES: '请检查来源、字段、分页、限制和去重规则。',
    INVALID_CRAWL_SOURCE: '来源没有返回受支持的数据行。',
    CRAWL_SCOPE_DENIED: '采集来源必须位于绑定站点和配置内。',
    CRAWL_UNAVAILABLE: '站点采集当前不可用。',
    CRAWL_READ_FAILED: '采集页面读取失败。',
    CRAWL_NOT_FOUND: '采集任务不存在或已过期。',
    USER_PAUSED: '采集任务已暂停。',
    USER_CANCELLED: '采集任务已取消。',
    INVALID_CURSOR: '站点拒绝了当前检查点。',
    INVALID_PAGINATION: '请选择一个可见的同站链接作为下一页。',
    TABLE_HEADER_MISMATCH: '请把每个字段匹配到唯一的表头。',
    PAGE_ROWS_LIMIT: '这个页面超过 100 行，请缩小行选择或分页。',
    EXPORT_FAILED: '文件保存失败，请选择可写位置后重试。',
    EXPORT_WRITE_FAILED: '文件保存失败，请选择可写位置后重试。',
    EXPORT_NO_SPACE: '目标磁盘空间不足，无法完成导出。',
    INVALID_SCHEDULE: '请选择未来时间的调度。',
    INVALID_SCHEDULE_RULE: '请检查调度规则和本地时间。',
    INVALID_TIME_ZONE: '请输入有效的 IANA 时区。',
    SCHEDULE_UNSUPPORTED_TOOL: '这个 Skill 需要模型或明确选择的已保存请求，请交互运行。',
    UNATTENDED_WRITE_REQUIRES_USER: '调度在写入前暂停，请打开任务手动继续。',
    PREVIOUS_RUN_PENDING: '上一次运行仍需要处理',
    MISSED: '已跳过错过的触发',
    NOT_UNATTENDED: '错过的触发需要手动处理',
    SCHEDULE_CONTEXT_UNAVAILABLE: '没有可用的授权页面',
    AUTHORIZATION_REVOKED: '运行授权已撤销。'
  }
  const commandStates = {
    pause: ['RUNNING'], resume: ['PAUSED', 'WAITING_USER'],
    cancel: ['RUNNING', 'READY', 'PAUSED', 'WAITING_USER']
  }
  const datasetLabels = {
    READY: '未完成',
    COMPLETE: '已完成',
    PARTIAL: '部分完成',
    FAILED: '失败',
    CANCELLED: '已取消',
    PAUSED: '已暂停'
  }
  const stepLabels = {
    CREATED: '排队中',
    READY: '就绪',
    RUNNING: '进行中',
    WAITING_USER: '等待',
    PAUSED: '已暂停',
    SUCCEEDED: '完成',
    FAILED: '失败',
    CANCELLED: '已取消',
    UNKNOWN: '未知',
    INTERRUPTED: '已中断'
  }
  function actionIcon (action) {
    if (action.startsWith('browser.observe')) return 'carbon:view'
    if (action.startsWith('browser.navigate')) return 'carbon:arrow-up-right'
    if (action.startsWith('browser.click')) return 'carbon:scan'
    if (action.startsWith('browser.fill')) return 'carbon:edit'
    if (action.startsWith('data.')) return 'carbon:data-table'
    if (action.startsWith('request.')) return 'carbon:send'
    if (action.startsWith('skill.human')) return 'carbon:user'
    if (action.startsWith('skill.agent_decision')) return 'carbon:idea'
    if (action.startsWith('skill.')) return 'carbon:flow'
    return 'carbon:task'
  }
  let selection
  let bindingPromise = null
  let run
  let conversation = []
  let committedRunId
  const finalStatuses = new Set(['SUCCEEDED', 'FAILED', 'CANCELLED', 'UNKNOWN'])
  let requestPending = false
  let orchestration = { id: '', name: '', version: 0, steps: [] }
  let orchestrationBusy = false
  let orchestrationRunning = false
  let orchestrationView = 'list'
  let lastOrchestrationFailure = null
  let siteCrawlPoll = null
  let siteCrawlSelectedJob = ''
  let siteCrawlReaderDoc = null
  let siteCrawlReaderText = ''
  let siteCrawlReaderNextOffset = null
  let pickerTarget = null
  let loopPickerMode = null
  let loopPickerFieldName = ''
  let loopPickerFieldIndex = -1
  let collapsedUi = new Set()
  const apiLoopTests = new Map()
  let captureStep = null
  let captureId = ''
  let captureActive = false
  let captureBusy = false
  let captureItems = []
  let captureSelected = ''
  let captureCurlAll = ''
  let captureExcludedStatic = 0
  let captureSelectedSet = new Set()
  let capturePollTimer = null
  let capturePollBusy = false
  let capturePendingIndex = -1
  let captureMessages = []
  let captureGenerated = ''
  let captureGeneratedInputs = []
  let captureGeneratedAnalysis = null
  let captureAnalyzing = false
  let captureTestRunning = false
  let captureTestValues = {}
  let captureTestError = ''
  let captureChatHeight = null
  let captureChatDrag = null
  let captureView = 'chat'
  let captureAnalysisState = 'READY'
  let demo
  let demoChat = false
  let skillDraft
  let skillTrial
  const publishedSkills = new Map()
  const minPanelWidth = 320
  const maxPanelWidth = () => window.innerWidth - 420
  let preferredPanelWidth = 360
  try {
    const savedWidth = Number(localStorage.getItem('studio-agent-panel-width'))
    if (Number.isSafeInteger(savedWidth) && savedWidth >= minPanelWidth) preferredPanelWidth = savedWidth
  } catch { /* Preferences are optional. */ }
  let rightMargin = 0
  let bottomMargin = 0

  function resizePanel () {
    const narrow = window.innerWidth < 920
    panel.classList.toggle('studio-agent-bottom', narrow)
    panel.style.setProperty('--studio-viewport-top', webviews.getViewBounds().y + 'px')
    const width = Math.min(preferredPanelWidth, maxPanelWidth())
    const right = !panel.hidden && !narrow ? width : 0
    if (!narrow) {
      panel.style.setProperty('--studio-panel-width', width + 'px')
      resizeHandle.setAttribute('aria-valuemin', minPanelWidth)
      resizeHandle.setAttribute('aria-valuemax', maxPanelWidth())
      resizeHandle.setAttribute('aria-valuenow', width)
    }
    const bottom = !panel.hidden && narrow ? Math.round(panel.getBoundingClientRect().height) : 0
    if (right !== rightMargin || bottom !== bottomMargin) {
      webviews.adjustMargin([0, right - rightMargin, bottom - bottomMargin, 0])
      rightMargin = right
      bottomMargin = bottom
    }
  }

  function setPanelWidth (width) {
    if (!rightMargin) return
    const nextWidth = Math.max(minPanelWidth, Math.min(maxPanelWidth(), Math.round(width)))
    if (nextWidth === rightMargin) return
    preferredPanelWidth = nextWidth
    resizePanel()
  }

  function savePanelWidth () {
    try { localStorage.setItem('studio-agent-panel-width', String(preferredPanelWidth)) } catch { /* Preferences are optional. */ }
  }

  let resizeOffset = 0
  resizeHandle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    event.preventDefault()
    resizeHandle.focus()
    resizeOffset = event.clientX - panel.getBoundingClientRect().left
    resizeHandle.setPointerCapture(event.pointerId)
  })
  resizeHandle.addEventListener('pointermove', event => {
    if (resizeHandle.hasPointerCapture(event.pointerId)) setPanelWidth(window.innerWidth - event.clientX + resizeOffset)
  })
  resizeHandle.addEventListener('lostpointercapture', savePanelWidth)
  resizeHandle.addEventListener('keydown', event => {
    const widths = { ArrowLeft: rightMargin + 32, ArrowRight: rightMargin - 32, Home: minPanelWidth, End: maxPanelWidth() }
    if (!Object.hasOwn(widths, event.key)) return
    event.preventDefault()
    setPanelWidth(widths[event.key])
    savePanelWidth()
  })

  function setSettingsStatus (text, tone) {
    settingsStatus.hidden = !text
    settingsStatus.textContent = text || ''
    if (tone) settingsStatus.dataset.tone = tone
    else delete settingsStatus.dataset.tone
  }

  function fullAccessEnabled () {
    return fullAccessInput.checked
  }

  function setFullAccess (enabled, persist = true) {
    fullAccessInput.checked = enabled
    fullAccessSetting.checked = enabled
    get('studio-full-access-note').hidden = !enabled
    panel.classList.toggle('studio-full-access-on', enabled)
    if (persist) {
      try { localStorage.setItem('studio-full-access', enabled ? '1' : '0') } catch { /* Local storage can be unavailable. */ }
    }
  }

  function modelTurnLimit () {
    const value = Number(turnLimitInput.value)
    if (value === -1) return -1
    return Number.isInteger(value) && value >= 1 && value <= 1000 ? value : 12
  }

  function contextBudget () {
    const value = Number(contextBudgetInput.value)
    if (value === -1) return -1
    return Number.isInteger(value) && value >= 8000 && value <= 1000000 ? value : 40000
  }

  function evidenceThreshold () {
    const value = Number(evidenceThresholdInput.value)
    return Number.isInteger(value) && value >= 128 && value <= 4096 ? value : 512
  }

  function setEvidenceThreshold (value, persist = true) {
    const next = Number(value)
    const threshold = Number.isInteger(next) && next >= 128 && next <= 4096 ? next : 512
    evidenceThresholdInput.value = String(threshold)
    if (persist) {
      try { localStorage.setItem('studio-evidence-threshold', String(threshold)) } catch { /* Local storage can be unavailable. */ }
    }
    if (!capturePanel.hidden) updateCaptureButtons()
  }

  function setContextBudget (value, persist = true) {
    const next = Number(value)
    const budget = next === -1 || (Number.isInteger(next) && next >= 8000 && next <= 1000000) ? next : 40000
    contextBudgetInput.value = String(budget)
    if (persist) {
      try { localStorage.setItem('studio-model-context-budget', String(budget)) } catch { /* Local storage can be unavailable. */ }
    }
    if (!capturePanel.hidden) updateCaptureButtons()
  }

  function setModelTurnLimit (value, persist = true) {
    const next = Number(value)
    const limit = next === -1 || (Number.isInteger(next) && next >= 1 && next <= 1000) ? next : 12
    turnLimitInput.value = String(limit)
    if (persist) {
      try { localStorage.setItem('studio-model-turn-limit', String(limit)) } catch { /* Local storage can be unavailable. */ }
    }
    if (!capturePanel.hidden) updateCaptureButtons()
  }

  function logUi (level, event, detail) {
    try {
      ipc.invoke('workbench:renderer-log', { level, event, detail }).catch(() => {})
    } catch { /* Logging must not interrupt the UI. */ }
  }

  async function refreshLogInfo () {
    try {
      const info = await invoke('get-log-info', {})
      get('studio-log-directory').textContent = info.directory
      get('studio-log-level').value = info.level
      const latest = String(info.file || '').split(/[\\/]/).pop()
      get('studio-log-summary').textContent = '保留 ' + info.retentionDays + ' 天 · 当前文件 ' + latest
    } catch {
      get('studio-log-summary').textContent = '暂时无法读取日志信息。'
    }
  }

  function openModelSettings () {
    showSettings(true, false)
    modelSettingsGroup.open = true
    modelSettingsGroup.scrollIntoView({ block: 'start' })
    get('studio-agent-endpoint').focus()
  }

  function openRunSettings () {
    showSettings(true, false)
    const group = get('studio-settings-run')
    group.open = true
    group.scrollIntoView({ block: 'start' })
    get('studio-model-turn-limit').focus()
  }

  async function refreshPrompts () {
    try {
      const result = await invoke('list-prompts', {})
      renderPrompts(result.items || [])
    } catch (error) {
      setSettingsStatus(errors[error.message] || error.message, 'error')
    }
  }

  function renderPrompts (items) {
    promptList.replaceChildren()
    for (const item of items) {
      const details = document.createElement('details')
      details.className = 'studio-prompt'
      const summary = document.createElement('summary')
      const title = document.createElement('strong')
      title.textContent = item.title
      const badge = document.createElement('span')
      badge.className = 'studio-prompt-badge'
      badge.textContent = item.customized ? '已自定义' : '默认'
      summary.append(title, badge)
      const description = document.createElement('p')
      description.className = 'studio-note'
      description.textContent = item.description
      const area = document.createElement('textarea')
      area.rows = 7
      area.value = item.text
      area.spellcheck = false
      const actions = document.createElement('div')
      actions.className = 'studio-button-row'
      const save = document.createElement('button')
      save.type = 'button'
      save.className = 'studio-button studio-button-primary studio-button-small'
      save.textContent = '保存提示词'
      const reset = document.createElement('button')
      reset.type = 'button'
      reset.className = 'studio-button studio-button-secondary studio-button-small'
      reset.textContent = '恢复默认'
      reset.disabled = !item.customized
      save.addEventListener('click', () => {
        save.disabled = true
        invoke('save-prompt', { id: item.id, text: area.value }).then(() => {
          setSettingsStatus('已保存提示词：' + item.title, 'success')
          refreshPrompts()
        }).catch(error => {
          save.disabled = false
          setSettingsStatus(errors[error.message] || error.message, 'error')
        })
      })
      reset.addEventListener('click', () => {
        reset.disabled = true
        invoke('reset-prompt', { id: item.id }).then(() => {
          setSettingsStatus('已恢复默认：' + item.title, 'success')
          refreshPrompts()
        }).catch(error => {
          reset.disabled = false
          setSettingsStatus(errors[error.message] || error.message, 'error')
        })
      })
      actions.append(save, reset)
      details.append(summary, description, area, actions)
      promptList.append(details)
    }
  }

  function showSettings (open, focus = true) {
    if (open && !orchestrationPanel.hidden) showOrchestration(false, false)
    settings.hidden = !open
    main.hidden = open
    settingsButton.hidden = open
    settingsButton.setAttribute('aria-expanded', String(open))
    panel.classList.toggle('studio-settings-open', open)
    settings.scrollTop = 0
    if (open) {
      setSettingsStatus('')
      refreshLogInfo()
      refreshPrompts().catch(() => {})
      refreshDatasets().catch(() => {})
    }
    if (!focus) return
    if (open) settingsBack.focus()
    else settingsButton.focus()
  }

  function showExtractionPreview (result) {
    extractionPreviewMeta.textContent = '共 ' + (result.rowCount ?? 0) + ' 行' + (result.issues?.length ? ' · ' + result.issues.length + ' 个问题' : '')
    extractionPreviewBody.replaceChildren()
    const rows = Array.isArray(result.rows) ? result.rows : []
    const fields = Array.isArray(result.fields) ? result.fields.map(field => typeof field === 'string' ? field : field.name) : Object.keys(rows[0] || {})
    const table = document.createElement('table')
    table.style.width = '100%'; table.style.borderCollapse = 'collapse'; table.style.fontSize = '12px'
    const head = document.createElement('thead'); const headRow = document.createElement('tr')
    for (const field of fields) { const th = document.createElement('th'); th.textContent = field; th.style.textAlign = 'left'; th.style.padding = '6px 8px'; th.style.borderBottom = '1px solid rgba(0,0,0,.12)'; headRow.append(th) }
    head.append(headRow); table.append(head); const body = document.createElement('tbody')
    for (const row of rows) {
      const tr = document.createElement('tr')
      for (const field of fields) { const td = document.createElement('td'); const value = row?.[field]; td.textContent = value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value); td.style.padding = '6px 8px'; td.style.borderBottom = '1px solid rgba(0,0,0,.06)'; td.style.verticalAlign = 'top'; tr.append(td) }
      body.append(tr)
    }
    table.append(body); extractionPreviewBody.append(table)
    extractionPreviewPanel.hidden = false
    extractionPreviewPanel.scrollIntoView({ block: 'nearest' })
  }
  function closePageContent () {
    pageContentPanel.hidden = true
    main.hidden = false
    settingsButton.hidden = false
    pageContentOpen.focus()
  }
  async function openPageContent () {
    if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
    pageContentMeta.textContent = '读取中…'; pageContentBody.replaceChildren()
    pageContentPanel.hidden = false
    main.hidden = true
    settingsButton.hidden = true
    try {
      const result = await invoke('read-page-content', { contextRef: selection.contextRef })
      pageContentMeta.textContent = (result.title || '页面') + ' · ' + (result.content?.markdown?.length || 0) + ' 字符' + (result.content?.truncated ? ' · 已截断' : '')
      pageContentBody.replaceChildren(renderMarkdown(result.content?.markdown || ''))
    } catch (error) { pageContentMeta.textContent = errors[error.message] || error.message }
  }
  async function loadCollectionRetrySettings () {
    try {
      const settings = await invoke('get-collection-settings')
      const retry = settings.retry || {}
      retryMax.value = String(retry.maxRetries ?? 2)
      retryBackoffMin.value = String(retry.backoff?.minMs ?? 500)
      retryBackoffMax.value = String(retry.backoff?.maxMs ?? 1500)
      retryReauth.checked = retry.reauthOn401 !== false
      retryPageFailure.value = retry.onPageFailure === 'stop' ? 'stop' : 'skip'
      retrySkipped.value = JSON.stringify(retry.skippedPageFields || {}, null, 2)
    } catch { /* Keep defaults until the workbench is ready. */ }
  }
  async function saveCollectionRetrySettings () {
    try {
      const skippedPageFields = retrySkipped.value.trim() ? JSON.parse(retrySkipped.value) : {}
      const result = await invoke('save-collection-settings', { retry: {
        maxRetries: Number(retryMax.value) || 0, backoff: { minMs: Number(retryBackoffMin.value) || 0, maxMs: Number(retryBackoffMax.value) || 0 },
        retryOn: ['NETWORK', 'TIMEOUT', 'HTTP_429', 'HTTP_5XX'], reauthOn401: retryReauth.checked,
        onPageFailure: retryPageFailure.value, skippedPageFields } })
      retryStatus.textContent = '已保存重试默认值。'
      retryMax.value = String(result.retry.maxRetries); retryBackoffMin.value = String(result.retry.backoff.minMs); retryBackoffMax.value = String(result.retry.backoff.maxMs)
      retryReauth.checked = result.retry.reauthOn401 !== false; retryPageFailure.value = result.retry.onPageFailure; retrySkipped.value = JSON.stringify(result.retry.skippedPageFields || {}, null, 2)
    } catch (error) { retryStatus.textContent = errors[error.message] || error.message }
  }
  function setOrchestrationStatus (message, kind = '') {
    orchestrationStatus.textContent = message
    orchestrationStatus.hidden = !message
    orchestrationStatus.dataset.tone = kind
  }

  function setOrchestrationListStatus (message, kind = '') {
    orchestrationListStatus.textContent = message
    orchestrationListStatus.hidden = !message
    orchestrationListStatus.dataset.tone = kind
  }

  function orchestrationStepLabel (kind) {
    return kind === 'click' ? '点击' : kind === 'swipe' ? '滑动' : kind === 'fill' ? '填写' : kind === 'navigate' ? '跳转' : kind === 'collect' ? '数据采集（旧）' : kind === 'loop' ? '循环' : '接口请求'
  }

  function clearOrchestrationFailure () {
    lastOrchestrationFailure = null
    orchestrationRetry.hidden = true
  }

  function uiStateStorageKey () { return 'studio-orchestration-ui:' + (orchestration.id || 'new') }
  function loadUiState () {
    try {
      const parsed = JSON.parse(localStorage.getItem(uiStateStorageKey()) || '[]')
      collapsedUi = new Set(Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string') : [])
    } catch { collapsedUi = new Set() }
  }
  function saveUiState () {
    try { localStorage.setItem(uiStateStorageKey(), JSON.stringify([...collapsedUi])) } catch { /* Preferences are optional. */ }
  }
  function isUiCollapsed (key) { return collapsedUi.has(key) }
  function setUiCollapsed (key, collapsed) {
    if (collapsed) collapsedUi.add(key); else collapsedUi.delete(key)
    saveUiState()
  }
  function resetOrchestration () {
    clearOrchestrationFailure()
    collapsedUi = new Set()
    orchestration = { id: '', name: '', version: 0, steps: [] }
    orchestrationName.value = ''
    renderOrchestrationSteps()
    setOrchestrationStatus('')
  }

  function showOrchestration (open, focus = true) {
    abandonCapture()
    if (open) {      if (!settings.hidden) showSettings(false, false)
      orchestrationPanel.hidden = false
      main.hidden = true
      settingsButton.hidden = true
      orchestrationPanel.scrollTop = 0
      showOrchestrationListView()
      if (focus) orchestrationNew.focus()
    } else {
      if (pickerTarget) {
        pickerTarget = null
        if (selection) invoke('cancel-picker', { contextRef: selection.contextRef }).catch(() => {})
      }
      orchestrationPanel.hidden = true
      main.hidden = false
      settingsButton.hidden = false
      if (focus) orchestrationOpen.focus()
    }
  }

  function showOrchestrationEditor () {
    orchestrationView = 'editor'
    orchestrationListView.hidden = true
    orchestrationEditorView.hidden = false
    orchestrationName.value = orchestration.name
    renderOrchestrationSteps()
    updateButtons()
  }

  function showOrchestrationListView () {
    orchestrationView = 'list'
    orchestrationListView.hidden = false
    orchestrationEditorView.hidden = true
    updateButtons()
    refreshOrchestrationList().catch(error => setOrchestrationListStatus(errors[error.message] || error.message, 'error'))
  }

  function defaultOrchestrationStep (kind, previous) {
    const id = previous?.id || 'step-' + (orchestration.steps.length + 1) + '-' + Math.random().toString(36).slice(2, 7)
    const previousDefaultName = previous && previous.name === orchestrationStepLabel(previous.kind)
    const base = { id, kind, name: previous && !previousDefaultName ? previous.name : orchestrationStepLabel(kind),
      description: previous?.description || '', delayMs: previous?.delayMs ?? 0 }
    if (kind === 'click') return Object.assign(base, { locator: previous?.locator || { css: '', xpath: '', framePath: [] } })
    if (kind === 'fill') return Object.assign(base, { locator: previous?.locator || { css: '', xpath: '', framePath: [] },
      mode: 'manual', value: '', sensitive: false })
    if (kind === 'navigate') return Object.assign(base, { url: previous?.url || '' })
    if (kind === 'swipe') return Object.assign(base, { direction: 'down', distance: 300, durationMs: 300 })
    if (kind === 'loop') {
      const driver = previous?.driver === 'api' ? 'api' : 'page'
      const fields = Array.isArray(previous?.fields) && previous.fields.length ? previous.fields : [{ name: 'field1', location: '', type: 'string', required: false }]
      if (driver === 'api') {
        return Object.assign(base, { driver: 'api', source: typeof previous?.source === 'string' ? previous.source : '', fields,
          responseSelector: previous?.responseSelector || '$.items', maxPages: previous?.maxPages ?? 1, maxRecords: previous?.maxRecords ?? 1,
          intervalMs: previous?.intervalMs ?? 100, ...(previous?.intervalMaxMs !== undefined && { intervalMaxMs: previous.intervalMaxMs }),
          dedupe: previous?.dedupe || [], ...(previous?.retry && { retry: previous.retry }) })
      }
      const pageSource = previous?.source && typeof previous.source === 'object' ? previous.source : { kind: 'dom', mode: 'columns', selector: '' }
      return Object.assign(base, { driver: 'page', source: pageSource,
        fields, ...(previous?.pagination && { pagination: previous.pagination }),
        maxPages: previous?.maxPages ?? 1, maxRecords: previous?.maxRecords ?? 1,
        intervalMs: previous?.intervalMs ?? 100, ...(previous?.intervalMaxMs !== undefined && { intervalMaxMs: previous.intervalMaxMs }),
        dedupe: previous?.dedupe || [], ...(previous?.retry && { retry: previous.retry }) })
    }
    return Object.assign(base, { source: '', requestDelay: { minMs: 200, maxMs: 800 }, inputs: [] })
  }

  function orchestrationInput (type, value, onInput, options = {}) {
    const input = document.createElement('input')
    input.type = type
    if (options.min !== undefined) input.min = String(options.min)
    if (options.max !== undefined) input.max = String(options.max)
    if (options.step !== undefined) input.step = String(options.step)
    if (options.placeholder) input.placeholder = options.placeholder
    input.value = value === undefined || value === null ? '' : String(value)
    input.addEventListener('input', () => onInput(input.value))
    return input
  }

  function orchestrationLabel (text, control, wide = false) {
    const label = document.createElement('label')
    if (wide) label.className = 'wide'
    if (control.title) label.title = control.title
    label.append(document.createTextNode(text), control)
    return label
  }

  function orchestrationTextArea (value, onInput, placeholder = '') {
    const area = document.createElement('textarea')
    area.value = value || ''
    area.placeholder = placeholder
    area.addEventListener('input', () => onInput(area.value))
    return area
  }

  function apiReadJsonPath (value, path) {
    if (typeof path !== 'string' || !path.startsWith('$')) return undefined
    if (path === '$') return value
    const rest = path.slice(1)
    let current = value
    let index = 0
    while (index < rest.length) {
      if (rest[index] === '.') {
        const match = /^\.([A-Za-z_$][A-Za-z0-9_$-]*)/.exec(rest.slice(index))
        if (!match) return undefined
        if (current === null || typeof current !== 'object' || Array.isArray(current) || !Object.prototype.hasOwnProperty.call(current, match[1])) return undefined
        current = current[match[1]]
        index += match[0].length
      } else if (rest[index] === '[') {
        const match = /^\[(\d+)\]/.exec(rest.slice(index))
        if (!match || !Array.isArray(current)) return undefined
        current = current[Number(match[1])]
        index += match[0].length
      } else return undefined
    }
    return current
  }

  function apiListCandidates (value) {
    const candidates = []
    const visit = (node, path, depth) => {
      if (depth > 6 || candidates.length > 30) return
      if (Array.isArray(node)) {
        if (node.some(item => item !== null && typeof item === 'object' && !Array.isArray(item))) {
          candidates.push({ path, count: node.length, rows: node })
        }
        return
      }
      if (!node || typeof node !== 'object') return
      for (const [key, child] of Object.entries(node)) {
        if (!/^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(key)) continue
        if (child && typeof child === 'object') visit(child, path + '.' + key, depth + 1)
      }
    }
    visit(value, '$', 0)
    return candidates
  }

  function apiFieldCandidates (rows) {
    const found = new Map()
    const sensitive = /pass(word)?|token|cookie|authorization|secret|credential|api.?key/i
    const visit = (node, path, depth) => {
      if (found.size >= 200 || depth > 8) return
      if (node === null || typeof node !== 'object') {
        if (path) found.set(path, '')
        return
      }
      if (Array.isArray(node)) return
      for (const [key, child] of Object.entries(node)) {
        if (!/^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(key) || sensitive.test(key)) continue
        visit(child, path ? path + '.' + key : '$.' + key, depth + 1)
      }
    }
    for (const row of rows.slice(0, 20)) visit(row, '', 0)
    const used = new Set()
    const values = []
    for (const path of found.keys()) {
      let base = path.split('.').pop().replace(/[^A-Za-z0-9_$-]/g, '_') || 'field'
      if (['__proto__', 'prototype', 'constructor'].includes(base)) base = 'field'
      let name = base
      let suffix = 2
      while (used.has(name)) name = base + '_' + suffix++
      used.add(name)
      values.push({ name, location: path })
    }
    return values
  }

  function apiUniqueFieldName (fields, baseName) {
    let base = String(baseName || 'field').trim().replace(/\s+/g, '_') || 'field'
    if (['__proto__', 'prototype', 'constructor'].includes(base)) base = 'field'
    let name = base
    let suffix = 2
    while (fields.some(field => field.name === name)) name = base + '_' + suffix++
    return name
  }

  function orchestrationFieldSection (title, editor, collapseKey) {
    if (collapseKey) {
      const section = document.createElement('details'); section.className = 'wide studio-config-section studio-field-section'
      section.open = !isUiCollapsed(collapseKey)
      section.addEventListener('toggle', () => setUiCollapsed(collapseKey, !section.open))
      const summary = document.createElement('summary'); summary.className = 'studio-config-section-head'
      const heading = document.createElement('span'); heading.className = 'studio-config-section-title'; heading.textContent = title
      summary.append(heading); section.append(summary, editor); return section
    }
    const section = document.createElement('div'); section.className = 'wide studio-config-section studio-field-section'
    const heading = document.createElement('div'); heading.className = 'studio-config-section-title'; heading.textContent = title
    section.append(heading, editor); return section
  }
  function orchestrationFieldsEditor (fields, rerender, pickLocation, hintText, simple = false) {
    const wrap = document.createElement('div'); wrap.className = 'wide studio-field-list'
    const hint = document.createElement('small'); hint.className = 'studio-field-hint'; hint.textContent = hintText || (pickLocation ? '每个字段单独拾取并作为一列提取；所有值按文本保存，缺失或出错显示“未采集”。' : '字段名是输出列名；接口字段位置填写响应行内的 JSON 路径（如 $.name）。')
    wrap.append(hint)
    const tableHead = document.createElement('div'); tableHead.className = 'studio-field-table-head' + (simple ? ' is-simple' : '')
    for (const label of (simple ? ['字段名', '位置 / 选择器', '操作'] : ['字段名', '位置 / 选择器', '类型', '转换', '必填', '操作'])) {
      const cell = document.createElement('span'); cell.textContent = label; tableHead.append(cell)
    }
    wrap.append(tableHead)
    fields.forEach((field, index) => {
      const row = document.createElement('div'); row.className = 'studio-field-row' + (simple ? ' is-simple' : '')
      const name = orchestrationInput('text', field.name || '', value => { field.name = value.trim() }, { placeholder: '字段名' })
      name.setAttribute('aria-label', '字段名')
      const nameCell = document.createElement('div'); nameCell.className = 'studio-field-cell studio-field-name'; nameCell.append(name)
      const location = orchestrationInput('text', field.location || '', value => { field.location = value.trim() }, { placeholder: pickLocation ? '页面字段选择器' : hintText && hintText.includes('JSONPath') ? '$.字段' : '表头文本' })
      location.setAttribute('aria-label', '位置 / 选择器')
      const locationCell = document.createElement('div'); locationCell.className = 'studio-field-cell studio-field-location'; locationCell.append(location)
      if (pickLocation) {
        const pick = document.createElement('button'); pick.type = 'button'; pick.className = 'studio-button studio-button-secondary studio-button-small studio-field-pick'; pick.textContent = '拾取'; pick.title = '在页面上拾取位置'
        pick.addEventListener('click', () => pickLocation(field, index, location))
        locationCell.append(pick)
      }
      const removeCell = document.createElement('div'); removeCell.className = 'studio-field-cell studio-field-remove'
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'studio-button studio-button-danger-text studio-button-small'; remove.textContent = '删除'; remove.title = '删除字段'
      remove.addEventListener('click', () => { fields.splice(index, 1); rerender() })
      removeCell.append(remove)
      if (simple) {
        row.append(nameCell, locationCell, removeCell); wrap.append(row); return
      }
      const type = document.createElement('select')
      for (const [value, label] of [['string', '文本'], ['number', '数字'], ['boolean', '布尔']]) type.append(new Option(label, value))
      type.value = field.type || 'string'; type.setAttribute('aria-label', '类型'); type.addEventListener('change', () => { field.type = type.value })
      const typeCell = document.createElement('div'); typeCell.className = 'studio-field-cell studio-field-type'; typeCell.append(type)
      const transform = document.createElement('select')
      for (const [value, label] of [['', '无转换'], ['trim', '去空格'], ['lowercase', '小写'], ['uppercase', '大写'], ['iso-date', 'ISO 日期'], ['decimal', '十进制数']]) transform.append(new Option(label, value))
      transform.value = field.transform || ''; transform.setAttribute('aria-label', '转换'); transform.addEventListener('change', () => { if (transform.value) field.transform = transform.value; else delete field.transform })
      const transformCell = document.createElement('div'); transformCell.className = 'studio-field-cell studio-field-transform'; transformCell.append(transform)
      const requiredLabel = document.createElement('label'); requiredLabel.className = 'studio-field-cell studio-field-required'
      const required = document.createElement('input'); required.type = 'checkbox'; required.checked = field.required !== false; required.setAttribute('aria-label', '必填'); required.addEventListener('change', () => { field.required = required.checked })
      const requiredText = document.createElement('span'); requiredText.className = 'studio-sr-only'; requiredText.textContent = '必填'
      requiredLabel.append(required, requiredText)
      row.append(nameCell, locationCell, typeCell, transformCell, requiredLabel, removeCell); wrap.append(row)
    })
    const add = document.createElement('button'); add.type = 'button'; add.className = 'studio-button studio-button-secondary studio-field-add'; add.textContent = '+ 添加字段'
    add.addEventListener('click', () => { fields.push({ name: 'field' + (fields.length + 1), location: '', type: 'string', required: simple ? false : true }); rerender() })
    wrap.append(add); return wrap
  }
  function orchestrationRetryEditor (step, rerender) {
    const wrap = document.createElement('div'); wrap.style.display = 'grid'; wrap.style.gap = '8px'; wrap.style.padding = '8px 0'
    const ensure = () => { if (!step.retry) step.retry = {}; return step.retry }
    const grid = document.createElement('div'); grid.style.display = 'grid'; grid.style.gridTemplateColumns = '1fr 1fr'; grid.style.gap = '8px'
    grid.append(orchestrationLabel('最大重试次数（留空用全局）', orchestrationInput('number', step.retry?.maxRetries ?? '', value => { if (value === '') delete ensure().maxRetries; else ensure().maxRetries = Number(value) }, { min: 0, max: 20, step: 1, placeholder: '2' })))
    grid.append(orchestrationLabel('失败页处理', (() => { const s = document.createElement('select'); s.append(new Option('跳过并生成占位行', 'skip'), new Option('停止采集', 'stop')); s.value = step.retry?.onPageFailure || 'skip'; s.addEventListener('change', () => { ensure().onPageFailure = s.value }); return s })()))
    grid.append(orchestrationLabel('退避最小间隔（ms，留空用全局）', orchestrationInput('number', step.retry?.backoff?.minMs ?? '', value => { const r = ensure(); r.backoff = r.backoff || { minMs: 500, maxMs: 1500 }; if (value === '') delete r.backoff.minMs; else r.backoff.minMs = Number(value); if (r.backoff.minMs === undefined) delete r.backoff }, { min: 0, max: 60000, step: 100, placeholder: '500' })))
    grid.append(orchestrationLabel('退避最大间隔（ms，留空用全局）', orchestrationInput('number', step.retry?.backoff?.maxMs ?? '', value => { const r = ensure(); r.backoff = r.backoff || { minMs: 500, maxMs: 1500 }; if (value === '') delete r.backoff.maxMs; else r.backoff.maxMs = Number(value); if (r.backoff.maxMs === undefined) delete r.backoff }, { min: 0, max: 60000, step: 100, placeholder: '1500' })))
    wrap.append(grid)
    const checks = document.createElement('div'); checks.style.display = 'flex'; checks.style.flexWrap = 'wrap'; checks.style.gap = '10px'
    for (const [value, label] of [['NETWORK', '网络错误'], ['TIMEOUT', '超时'], ['HTTP_429', 'HTTP 429'], ['HTTP_5XX', 'HTTP 5xx']]) {
      const labelEl = document.createElement('label'); labelEl.style.display = 'flex'; labelEl.style.gap = '4px'; labelEl.style.alignItems = 'center'
      const box = document.createElement('input'); box.type = 'checkbox'; box.checked = step.retry?.retryOn ? step.retry.retryOn.includes(value) : true
      box.addEventListener('change', () => { const current = new Set(step.retry?.retryOn || ['NETWORK', 'TIMEOUT', 'HTTP_429', 'HTTP_5XX']); if (box.checked) current.add(value); else current.delete(value); ensure().retryOn = [...current] })
      labelEl.append(box, document.createTextNode(label)); checks.append(labelEl)
    }
    const reauthLabel = document.createElement('label'); reauthLabel.style.display = 'flex'; reauthLabel.style.gap = '4px'; reauthLabel.style.alignItems = 'center'
    if (step.driver !== 'api') {
      const reauthBox = document.createElement('input'); reauthBox.type = 'checkbox'; reauthBox.checked = step.retry?.reauthOn401 !== false
      reauthBox.addEventListener('change', () => { ensure().reauthOn401 = reauthBox.checked }); reauthLabel.append(reauthBox, document.createTextNode('401/鉴权过期时重新鉴权')); checks.append(reauthLabel)
    }
    wrap.append(checks)
    const skipped = step.retry?.skippedPageFields || {}
    const skippedTitle = document.createElement('strong'); skippedTitle.textContent = '失败页占位字段'; wrap.append(skippedTitle)
    Object.entries(skipped).forEach(([key, value]) => {
      const row = document.createElement('div'); row.style.display = 'flex'; row.style.gap = '6px'; row.style.alignItems = 'center'
      const keyInput = orchestrationInput('text', key, newKey => { const r = ensure(); const entries = Object.entries(r.skippedPageFields || {}); const next = {}; for (const [k, v] of entries) next[k === key ? newKey : k] = v; r.skippedPageFields = next }, { placeholder: '字段名' })
      const valueInput = orchestrationInput('text', value, newValue => { ensure().skippedPageFields = { ...(step.retry?.skippedPageFields || {}), [key]: newValue } }, { placeholder: '占位值；“page”留空会填当前页码' }); valueInput.style.flex = '1'
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'studio-button studio-button-secondary studio-button-small'; remove.textContent = '删除'
      remove.addEventListener('click', () => { const r = ensure(); const next = { ...(r.skippedPageFields || {}) }; delete next[key]; r.skippedPageFields = next; rerender() })
      row.append(keyInput, valueInput, remove); wrap.append(row)
    })
    const addSkipped = document.createElement('button'); addSkipped.type = 'button'; addSkipped.className = 'studio-button studio-button-secondary studio-button-small'; addSkipped.textContent = '添加占位字段'
    addSkipped.addEventListener('click', () => { const r = ensure(); r.skippedPageFields = { ...(r.skippedPageFields || {}), ['field' + (Object.keys(r.skippedPageFields || {}).length + 1)]: '' }; rerender() })
    wrap.append(addSkipped); return wrap
  }
  function orchestrationActions (step, index) {
    const actions = document.createElement('div')
    actions.className = 'studio-orchestration-step-actions'
    const up = document.createElement('button')
    up.type = 'button'; up.textContent = '↑'; up.title = '上移'; up.disabled = index === 0
    up.addEventListener('click', () => {
      const [moved] = orchestration.steps.splice(index, 1)
      orchestration.steps.splice(index - 1, 0, moved)
      renderOrchestrationSteps()
    })
    const down = document.createElement('button')
    down.type = 'button'; down.textContent = '↓'; down.title = '下移'; down.disabled = index === orchestration.steps.length - 1
    down.addEventListener('click', () => {
      const [moved] = orchestration.steps.splice(index, 1)
      orchestration.steps.splice(index + 1, 0, moved)
      renderOrchestrationSteps()
    })
    const remove = document.createElement('button')
    remove.type = 'button'; remove.textContent = '删除'; remove.title = '删除这个操作'
    remove.className = 'danger'
    remove.addEventListener('click', () => {
      orchestration.steps.splice(index, 1)
      renderOrchestrationSteps()
    })
    actions.append(up, down, remove)
    return actions
  }

  async function startOrchestrationPicker (step) {
    if (!selection || orchestrationBusy) return
    pickerTarget = step
    setOrchestrationStatus('在页面上点击目标控件，Esc 取消。')
    try {
      await invoke('start-picker', { contextRef: selection.contextRef })
    } catch (error) {
      pickerTarget = null
      setOrchestrationStatus(errors[error.message] || error.message, 'error')
    }
  }

  function renderOrchestrationSteps () {
    orchestrationSteps.replaceChildren()
    if (!orchestration.steps.length) {
      const empty = document.createElement('li')
      empty.className = 'studio-orchestration-empty'
      empty.textContent = '还没有操作。点击下方“添加步骤”开始。'
      orchestrationSteps.append(empty)
      return
    }
    orchestration.steps.forEach((step, index) => {
      const item = document.createElement('li')
      item.className = 'studio-orchestration-step'

      const head = document.createElement('div')
      head.className = 'studio-orchestration-step-head'
      const number = document.createElement('span')
      number.className = 'studio-orchestration-step-index'
      number.textContent = '#' + (index + 1)
      const type = document.createElement('select')
      type.className = 'studio-orchestration-type'
      for (const kind of ['click', 'swipe', 'fill', 'navigate', 'request', 'loop']) {
        type.append(new Option(orchestrationStepLabel(kind), kind))
      }
      type.value = step.kind
      type.addEventListener('change', () => {
        orchestration.steps[index] = defaultOrchestrationStep(type.value, step)
        renderOrchestrationSteps()
      })
      const stepCollapsed = isUiCollapsed('step:' + step.id)
      const collapseButton = document.createElement('button')
      collapseButton.type = 'button'
      collapseButton.className = 'studio-orchestration-collapse'
      collapseButton.textContent = stepCollapsed ? '展开' : '收起'
      collapseButton.title = stepCollapsed ? '展开这个操作' : '收起这个操作'
      collapseButton.setAttribute('aria-expanded', String(!stepCollapsed))
      collapseButton.addEventListener('click', () => { setUiCollapsed('step:' + step.id, !isUiCollapsed('step:' + step.id)); renderOrchestrationSteps() })
      head.append(number, type, collapseButton, orchestrationActions(step, index))
      if (stepCollapsed) {
        item.classList.add('is-collapsed')
        const summary = document.createElement('div'); summary.className = 'studio-step-summary'; summary.title = '点击展开'
        const summaryName = document.createElement('strong'); summaryName.textContent = step.name || '未命名操作'
        const summaryDesc = document.createElement('span'); summaryDesc.textContent = (step.description || '').trim() || '无描述'
        summary.append(summaryName, summaryDesc)
        summary.addEventListener('click', () => { setUiCollapsed('step:' + step.id, false); renderOrchestrationSteps() })
        item.append(head, summary)
        orchestrationSteps.append(item)
        return
      }

      const name = orchestrationInput('text', step.name, value => { step.name = value })
      name.className = 'studio-orchestration-name'
      name.maxLength = 120

      const grid = document.createElement('div')
      grid.className = 'studio-orchestration-grid'
      grid.append(orchestrationLabel('延迟（ms）', orchestrationInput('number', step.delayMs,
        value => { step.delayMs = Number(value) || 0 }, { min: 0, max: 600000, step: 1 })))
      grid.append(orchestrationLabel('描述', orchestrationInput('text', step.description || '',
        value => { step.description = value })))
      if (step.kind === 'click' || step.kind === 'fill') {
        grid.append(orchestrationLabel('CSS 选择器', orchestrationInput('text', step.locator?.css || '',
          value => { step.locator.css = value }, { placeholder: '#submit 或 [data-testid="x"]' })))
        grid.append(orchestrationLabel('XPath', orchestrationInput('text', step.locator?.xpath || '',
          value => { step.locator.xpath = value }, { placeholder: '//*[@id="submit"]' })))
        const pick = document.createElement('button')
        pick.type = 'button'
        pick.className = 'studio-orchestration-pick studio-button studio-button-secondary studio-button-small'
        pick.textContent = '拾取控件'
        pick.addEventListener('click', () => startOrchestrationPicker(step))
        grid.append(pick)
      }
      if (step.kind === 'fill') {
        const mode = document.createElement('select')
        for (const value of ['manual', 'ai']) mode.append(new Option(value === 'manual' ? '人工填写' : 'AI 填写', value))
        mode.value = step.mode
        mode.addEventListener('change', () => {
          step.mode = mode.value
          if (step.mode === 'manual') { step.value = ''; delete step.prompt } else { step.prompt = ''; delete step.value; delete step.sensitive }
          renderOrchestrationSteps()
        })
        grid.append(orchestrationLabel('填写方式', mode))
        if (step.mode === 'ai') {
          grid.append(orchestrationLabel('AI 提示', orchestrationTextArea(step.prompt, value => { step.prompt = value },
            '说明希望 AI 填写的文本'), true))
        } else {
          const valueArea = orchestrationTextArea(step.value, value => { step.value = value })
          if (step.sensitive) valueArea.classList.add('masked')
          grid.append(orchestrationLabel('填写内容', valueArea, true))
          const sensitive = document.createElement('label')
          const checkbox = document.createElement('input')
          checkbox.type = 'checkbox'
          checkbox.checked = step.sensitive === true
          checkbox.addEventListener('change', () => {
            step.sensitive = checkbox.checked
            renderOrchestrationSteps()
          })
          sensitive.append(checkbox, document.createTextNode(' 敏感内容（界面掩码；所有填写值保存时加密）'))
          grid.append(sensitive)
        }
      }
      if (step.kind === 'navigate') {
        grid.append(orchestrationLabel('URL', orchestrationInput('url', step.url, value => { step.url = value },
          { placeholder: 'https://example.com/page' }), true))
      }
      if (step.kind === 'swipe') {
        const direction = document.createElement('select')
        for (const [value, label] of [['up', '向上'], ['down', '向下'], ['left', '向左'], ['right', '向右']]) {
          direction.append(new Option(label, value))
        }
        direction.value = step.direction
        direction.addEventListener('change', () => { step.direction = direction.value })
        grid.append(orchestrationLabel('方向', direction))
        grid.append(orchestrationLabel('距离（px）', orchestrationInput('number', step.distance,
          value => { step.distance = Number(value) || 0 }, { min: 1, max: 2000, step: 1 })))
        grid.append(orchestrationLabel('持续时间（ms）', orchestrationInput('number', step.durationMs,
          value => { step.durationMs = Number(value) || 0 }, { min: 1, max: 5000, step: 1 })))
      }
      if (step.kind === 'request') {
        const captureButton = document.createElement('button')
        captureButton.type = 'button'
        captureButton.className = 'studio-orchestration-pick studio-button studio-button-secondary studio-button-small'
        captureButton.textContent = '捕获请求'
        captureButton.addEventListener('click', () => openCapturePanel(step))
        grid.append(captureButton)
        const captureNote = document.createElement('p')
        captureNote.className = 'studio-orchestration-capture-note'
        captureNote.textContent = '先捕获 HTTP 请求，下一步再由 LLM 生成请求 JS。'
        grid.append(captureNote)
        grid.append(orchestrationLabel('请求 JS', orchestrationTextArea(step.source, value => { step.source = value },
          '由接口请求分析生成或手动编辑'), true))
        const authArea = orchestrationTextArea(step.authSource || '', value => { if (value) step.authSource = value; else delete step.authSource },
          '可选：一次性鉴权 JS；可读取 ctx.inputs，返回 auth 上下文供请求 JS 通过 ctx.auth 使用')
        grid.append(orchestrationLabel('鉴权 JS（可选，只执行一次）', authArea, true))
        if (step.analysis && step.analysis.targetRequest) {
          const analysisBox = document.createElement('div')
          analysisBox.className = 'studio-orchestration-analysis'
          const target = document.createElement('strong')
          target.textContent = step.analysis.targetRequest.method + ' ' + step.analysis.targetRequest.url
          const description = document.createElement('p')
          description.textContent = step.analysis.description || ''
          analysisBox.append(target, description)
          if (Array.isArray(step.analysis.parameters) && step.analysis.parameters.length) {
            const list = document.createElement('ul')
            for (const parameter of step.analysis.parameters) {
              const row = document.createElement('li')
              row.textContent = parameter.name + ' · ' + parameter.source + (parameter.description ? ' · ' + parameter.description : '')
              list.append(row)
            }
            analysisBox.append(list)
          }
          grid.append(analysisBox)
        }
        if (step.inputs === undefined) step.inputs = []
        if (!step.inputs.length) {
          const inputNote = document.createElement('p')
          inputNote.className = 'studio-orchestration-capture-note'
          inputNote.textContent = '捕获并由 LLM 分析、应用后，这里会生成输入参数。'
          grid.append(inputNote)
        } else {
          const inputSection = document.createElement('div')
          inputSection.className = 'studio-orchestration-inputs'
          const inputTitle = document.createElement('strong')
          inputTitle.textContent = '输入参数'
          inputSection.append(inputTitle)
          for (const input of step.inputs) {
            input.mode = input.mode === 'ai' ? 'ai' : 'manual'
            const field = document.createElement('div')
            field.className = 'studio-orchestration-input-field'
            field.dataset.mode = input.mode
            const label = document.createElement('span')
            label.textContent = input.name + (input.required ? ' *' : '') + (input.secret ? ' · 敏感' : '')
            const mode = document.createElement('select')
            mode.className = 'studio-orchestration-input-mode'
            mode.setAttribute('aria-label', input.name + ' 填写方式')
            for (const value of ['manual', 'ai']) mode.append(new Option(value === 'manual' ? '人工填写' : 'AI 填写', value))
            mode.value = input.mode
            mode.addEventListener('change', () => {
              input.mode = mode.value
              renderOrchestrationSteps()
            })
            field.append(label, mode)
            let control
            if (input.type === 'boolean' && input.mode !== 'ai') {
              control = document.createElement('input')
              control.type = 'checkbox'
              control.setAttribute('aria-label', input.name)
              control.checked = input.defaultValue === 'true'
              control.addEventListener('change', () => { input.defaultValue = control.checked ? 'true' : 'false' })
            } else if (input.mode !== 'ai') {
              control = document.createElement('input')
              control.type = input.type === 'number' ? 'number' : input.secret ? 'password' : 'text'
              control.setAttribute('aria-label', input.name)
              if (input.type === 'number') { control.min = '0'; control.step = 'any' }
              control.value = input.defaultValue || ''
              if (input.secret) control.placeholder = '敏感参数，随编排保存'
              control.addEventListener('input', () => { input.defaultValue = control.value })
            }
            if (control) field.append(control)
            if (input.mode === 'ai') {
              const descriptionInput = orchestrationInput('text', input.description || '', value => { input.description = value },
                { placeholder: '执行时由 AI 参考的填写说明' })
              descriptionInput.setAttribute('aria-label', input.name + ' 的 AI 填写说明')
              const description = document.createElement('small')
              description.textContent = '执行时由 LLM 填写；信息不足会弹框询问。'
              field.append(descriptionInput, description)
            } else {
              const description = document.createElement('small')
              description.textContent = input.description || '未提供说明'
              field.append(description)
            }
            inputSection.append(field)
          }
          const inputNote = document.createElement('small')
          inputNote.className = 'studio-orchestration-inputs-note'
          inputNote.textContent = '人工值随编排保存（敏感项加密）；AI 值在执行时填写，信息不足会弹框询问；最终作为 ctx.inputs 传入请求 JS。'
          inputSection.append(inputNote)
          grid.append(inputSection)
        }
        grid.append(orchestrationLabel('随机最小延迟（ms）', orchestrationInput('number', step.requestDelay?.minMs ?? 0,
          value => { step.requestDelay.minMs = Number(value) || 0 }, { min: 0, max: 600000, step: 1 })))
        grid.append(orchestrationLabel('随机最大延迟（ms）', orchestrationInput('number', step.requestDelay?.maxMs ?? 0,
          value => { step.requestDelay.maxMs = Number(value) || 0 }, { min: 0, max: 600000, step: 1 })))
      }
      if (step.kind === 'loop') {
        const driver = document.createElement('select')
        for (const [value, label] of [['page', '页面驱动（点击/链接/滚动）'], ['api', '接口驱动（采集接口数据）']]) driver.append(new Option(label, value))
        driver.value = step.driver
        driver.addEventListener('change', () => {
          orchestration.steps[index] = defaultOrchestrationStep('loop', { ...step, driver: driver.value })
          renderOrchestrationSteps()
        })
        grid.append(orchestrationLabel('循环驱动', driver))
        if (step.driver === 'page') {
          if (!step.source || typeof step.source !== 'object') step.source = { kind: 'dom', mode: 'columns', selector: '' }
          if (step.source.kind !== 'table') {
            step.source.kind = 'dom'
            step.source.mode = 'columns'
            delete step.source.groups
            if (typeof step.source.selector !== 'string') step.source.selector = ''
          }
          const kind = document.createElement('select')
          for (const [value, label] of [['dom', 'DOM 字段（按列）'], ['table', '表格']]) kind.append(new Option(label, value))
          kind.value = step.source.kind || 'dom'
          kind.addEventListener('change', () => {
            step.source = kind.value === 'table' ? { kind: 'table', selector: '' } : { kind: 'dom', mode: 'columns', selector: '', ...(step.source?.rootSelector ? { rootSelector: step.source.rootSelector } : {}) }
            renderOrchestrationSteps()
          })
          grid.append(orchestrationLabel('容器类型', kind))
          if (step.source.kind === 'table') {
            const selector = orchestrationInput('text', step.source.selector || '', value => { step.source.selector = value.trim() }, { placeholder: '例如 table#orders' })
            grid.append(orchestrationLabel('表格选择器', selector, true))
            const pickTable = document.createElement('button')
            pickTable.type = 'button'; pickTable.className = 'studio-orchestration-pick studio-button studio-button-secondary studio-button-small'; pickTable.textContent = '拾取表格'
            pickTable.addEventListener('click', async () => {
              if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
              pickerTarget = step; loopPickerMode = 'table'
              invoke('start-picker', { contextRef: selection.contextRef }).catch(error => { pickerTarget = null; loopPickerMode = null; setOrchestrationStatus(errors[error.message] || error.message, 'error') })
            })
            const pickRow = document.createElement('div'); pickRow.className = 'wide'; pickRow.style.display = 'flex'; pickRow.style.gap = '8px'; pickRow.style.alignItems = 'center'
            pickRow.append(pickTable); grid.append(pickRow)
          } else {
            const root = orchestrationInput('text', step.source.rootSelector || '', value => { if (value.trim()) step.source.rootSelector = value.trim(); else delete step.source.rootSelector }, { placeholder: '留空表示整页；填写包含结果元素的容器，例如 #b_results' })
            const rootLabel = orchestrationLabel('采集区域（root，可选，包含结果的容器）', root)
            const pickRoot = document.createElement('button')
            pickRoot.type = 'button'; pickRoot.className = 'studio-orchestration-pick studio-button studio-button-secondary studio-button-small'; pickRoot.textContent = '拾取区域'
            pickRoot.addEventListener('click', async () => {
              if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
              pickerTarget = step; loopPickerMode = 'root'
              invoke('start-picker', { contextRef: selection.contextRef }).catch(error => { pickerTarget = null; loopPickerMode = null; setOrchestrationStatus(errors[error.message] || error.message, 'error') })
            })
            const clearRoot = document.createElement('button')
            clearRoot.type = 'button'; clearRoot.className = 'studio-button studio-button-secondary studio-button-small'; clearRoot.textContent = '清除区域'; clearRoot.disabled = !step.source.rootSelector
            clearRoot.addEventListener('click', () => { delete step.source.rootSelector; renderOrchestrationSteps(); setOrchestrationStatus('已清除采集区域，将按整页提取。', 'success') })
            const rootRow = document.createElement('div'); rootRow.className = 'studio-hierarchy-root-row'
            rootRow.append(rootLabel, pickRoot, clearRoot); grid.append(rootRow)
            const note = document.createElement('p'); note.className = 'studio-orchestration-capture-note'
            note.textContent = 'root 应拾取包含字段的结果容器（例如 #b_results），不要选成“下一页”按钮；留空表示整页提取。每个字段单独拾取并作为一列提取，所有值按文本保存；缺失或出错显示“未采集”。'
            grid.append(note)
          }
          const paginationKind = document.createElement('select')
          for (const [value, label] of [['none', '不分页'], ['click', '点击下一页'], ['link', '链接分页']]) paginationKind.append(new Option(label, value))
          paginationKind.value = step.pagination?.kind || 'none'
          paginationKind.addEventListener('change', () => {
            if (paginationKind.value === 'none') delete step.pagination
            else step.pagination = { kind: paginationKind.value, selector: step.pagination?.selector || '' }
            renderOrchestrationSteps()
          })
          grid.append(orchestrationLabel('分页方式', paginationKind))
          if (step.pagination) {
            const pageSelector = orchestrationInput('text', step.pagination.selector || '', value => { step.pagination.selector = value.trim() }, { placeholder: 'a.next 或 button.next' })
            const pageLabel = orchestrationLabel('下一页选择器', pageSelector)
            const pickPage = document.createElement('button')
            pickPage.type = 'button'; pickPage.className = 'studio-button studio-button-secondary studio-button-small studio-pagination-pick'; pickPage.textContent = '拾取下一页'; pickPage.title = '在页面上拾取下一页控件'
            pickPage.addEventListener('click', async () => {
              if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
              pickerTarget = step; loopPickerMode = 'pagination'
              invoke('start-picker', { contextRef: selection.contextRef }).catch(error => { pickerTarget = null; loopPickerMode = null; setOrchestrationStatus(errors[error.message] || error.message, 'error') })
            })
            const pageRow = document.createElement('div'); pageRow.className = 'studio-pagination-row wide'
            pageRow.append(pageLabel, pickPage); grid.append(pageRow)
          }
        } else {
          if (typeof step.source !== 'string') step.source = ''
          if (!Array.isArray(step.fields)) step.fields = []
          if (typeof step.responseSelector !== 'string' || !step.responseSelector) step.responseSelector = '$.items'

          const captureButton = document.createElement('button')
          captureButton.type = 'button'
          captureButton.className = 'studio-orchestration-pick studio-button studio-button-secondary studio-button-small'
          captureButton.textContent = '捕获请求并分析生成 JS'
          captureButton.addEventListener('click', () => openCapturePanel(step))
          grid.append(captureButton)
          const captureNote = document.createElement('p')
          captureNote.className = 'studio-orchestration-capture-note'
          captureNote.textContent = '捕获 HTTP 请求后由 LLM 分析并生成一页请求 JS；接口循环不包含鉴权配置，鉴权请在页面手动登录或由前序步骤完成。'
          grid.append(captureNote)

          const sourceArea = orchestrationTextArea(step.source, value => { step.source = value }, '使用 ctx.loop.page 请求当前页并返回原始 JSON；不要写循环或鉴权逻辑')
          grid.append(orchestrationLabel('一页请求 JS', sourceArea, true))

          const responseSelector = orchestrationInput('text', step.responseSelector, value => { step.responseSelector = value.trim() }, { placeholder: '$.items' })
          responseSelector.addEventListener('change', () => renderOrchestrationSteps())
          grid.append(orchestrationLabel('响应列表路径', responseSelector, true))

          const testButton = document.createElement('button')
          testButton.type = 'button'
          testButton.className = 'studio-button studio-button-secondary studio-button-small'
          testButton.textContent = '测试请求'
          const testState = apiLoopTests.get(step.id)
          testButton.disabled = Boolean(testState?.loading) || !step.source.trim()
          testButton.addEventListener('click', async () => {
            if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
            if (!step.source.trim()) { setOrchestrationStatus('请填写一页请求 JS。', 'error'); return }
            apiLoopTests.set(step.id, { loading: true, source: step.source })
            renderOrchestrationSteps()
            try {
              const result = await invoke('test-api-request', { contextRef: selection.contextRef, source: step.source })
              const response = result?.response
              const candidates = apiListCandidates(response)
              let listPath = step.responseSelector
              let rows = apiReadJsonPath(response, listPath)
              if (!Array.isArray(rows)) {
                const best = candidates.slice().sort((left, right) => right.count - left.count)[0]
                if (best) { listPath = best.path; step.responseSelector = listPath; rows = best.rows }
                else listPath = step.responseSelector
              }
              apiLoopTests.set(step.id, { loading: false, source: step.source, response, listPath, error: '' })
              renderOrchestrationSteps()
              setOrchestrationStatus('测试请求成功，可查看响应并选择字段。', 'success')
            } catch (error) {
              const message = errors[error.message] || error.message
              apiLoopTests.set(step.id, { loading: false, source: step.source, response: null, error: message })
              renderOrchestrationSteps()
              setOrchestrationStatus(message, 'error')
            }
          })
          const testRow = document.createElement('div'); testRow.className = 'wide'; testRow.style.display = 'flex'; testRow.style.gap = '8px'; testRow.style.alignItems = 'center'
          testRow.append(testButton); grid.append(testRow)
          const apiState = apiLoopTests.get(step.id)
          if (apiState?.loading) {
            const loading = document.createElement('p'); loading.className = 'studio-orchestration-capture-note'
            loading.textContent = '正在测试请求…'; grid.append(loading)
          } else if (apiState?.error) {
            const errorBox = document.createElement('p'); errorBox.className = 'studio-orchestration-api-error wide'
            errorBox.textContent = apiState.error; grid.append(errorBox)
          } else if (apiState && Object.prototype.hasOwnProperty.call(apiState, 'response')) {
            const stale = apiState.source !== step.source
            const responseDetails = document.createElement('details'); responseDetails.className = 'wide studio-api-response'; responseDetails.open = true
            const responseSummary = document.createElement('summary'); responseSummary.textContent = '响应 JSON'
            const raw = document.createElement('pre'); raw.className = 'studio-api-response-json'
            let rawText = ''
            try { rawText = JSON.stringify(apiState.response, null, 2) } catch { rawText = String(apiState.response) }
            if (rawText.length > 60000) rawText = rawText.slice(0, 60000) + '\n...（响应过大，仅展示前 60000 字符）'
            raw.textContent = rawText
            responseDetails.append(responseSummary, raw); grid.append(responseDetails)
            if (stale) {
              const warning = document.createElement('p'); warning.className = 'studio-orchestration-capture-note wide'
              warning.textContent = '请求 JS 已修改，请重新点击“测试请求”后再选择字段。'; grid.append(warning)
            } else {
              const candidates = apiListCandidates(apiState.response)
              const rows = apiReadJsonPath(apiState.response, step.responseSelector)
              if (candidates.length > 1 && Array.isArray(rows)) {
                const candidateLabel = document.createElement('label'); candidateLabel.className = 'wide'
                candidateLabel.append(document.createTextNode('识别到的响应列表'))
                const candidateSelect = document.createElement('select')
                for (const candidate of candidates) candidateSelect.append(new Option(candidate.path + ' · ' + candidate.count + ' 条', candidate.path))
                if (candidates.some(candidate => candidate.path === step.responseSelector)) candidateSelect.value = step.responseSelector
                candidateSelect.addEventListener('change', () => { step.responseSelector = candidateSelect.value; renderOrchestrationSteps() })
                candidateLabel.append(candidateSelect); grid.append(candidateLabel)
              }
              if (!Array.isArray(rows)) {
                const noList = document.createElement('p'); noList.className = 'studio-orchestration-capture-note wide'
                noList.textContent = '当前响应列表路径不是数组；请修改“响应列表路径”或从识别结果中选择后再选字段。'; grid.append(noList)
              } else {
                const fieldCandidates = apiFieldCandidates(rows)
                const picker = document.createElement('div'); picker.className = 'wide studio-api-field-picker'
                const pickerTitle = document.createElement('strong'); pickerTitle.textContent = '从响应选择字段'
                const pickerNote = document.createElement('small')
                pickerNote.textContent = '已识别列表 ' + step.responseSelector + '，共 ' + rows.length + ' 行；勾选字段后保存到字段规则，运行时按字段路径泛化到整个列表。'
                picker.append(pickerTitle, pickerNote)
                if (!fieldCandidates.length) {
                  const none = document.createElement('p'); none.className = 'studio-orchestration-capture-note'
                  none.textContent = '响应列表中没有可选择的标量字段。'; picker.append(none)
                } else {
                  const options = document.createElement('div'); options.className = 'studio-api-field-options'
                  for (const candidate of fieldCandidates) {
                    const label = document.createElement('label'); label.className = 'studio-api-field-option'
                    const checkbox = document.createElement('input'); checkbox.type = 'checkbox'
                    checkbox.checked = step.fields.some(field => field.location === candidate.location)
                    checkbox.addEventListener('change', () => {
                      if (checkbox.checked) {
                        if (!step.fields.some(field => field.location === candidate.location)) {
                          step.fields.push({ name: apiUniqueFieldName(step.fields, candidate.name), location: candidate.location, type: 'string', required: false })
                        }
                      } else {
                        step.fields = step.fields.filter(field => field.location !== candidate.location)
                      }
                      renderOrchestrationSteps()
                    })
                    const text = document.createElement('span'); text.textContent = candidate.location; text.title = '字段名：' + candidate.name
                    label.append(checkbox, text); options.append(label)
                  }
                  picker.append(options)
                }
                grid.append(picker)
              }
            }
          }
          const fieldHint = '从测试响应选择或手动填写字段 JSONPath；所有值按文本保存，缺失/空值显示“未采集”。'
          grid.append(orchestrationFieldSection('字段规则（JSONPath，文本保存）', orchestrationFieldsEditor(step.fields, renderOrchestrationSteps, undefined, fieldHint, true), 'module:' + step.id + ':fields'))
        }
        if (step.driver === 'page') {
          if (!Array.isArray(step.fields)) step.fields = []
          if (step.source?.kind === 'table') {
            const pickLocation = (field, index) => {
              if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
              pickerTarget = step; loopPickerMode = 'table-field'; loopPickerFieldIndex = index
              invoke('start-picker', { contextRef: selection.contextRef }).catch(error => { pickerTarget = null; loopPickerMode = null; loopPickerFieldIndex = -1; setOrchestrationStatus(errors[error.message] || error.message, 'error') })
            }
            const tableHint = '表格字段：点击“拾取”后选择表格表头或该列数据单元格，自动填入表头文本；所有值按文本保存，缺失显示“未采集”。'
            grid.append(orchestrationFieldSection('字段规则', orchestrationFieldsEditor(step.fields, renderOrchestrationSteps, pickLocation, tableHint, true), 'module:' + step.id + ':fields'))
          } else {
            const pickLocation = (field, index) => {
              if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
              pickerTarget = step; loopPickerMode = 'field'; loopPickerFieldIndex = index
              invoke('start-picker', { contextRef: selection.contextRef }).catch(error => { pickerTarget = null; loopPickerMode = null; loopPickerFieldIndex = -1; setOrchestrationStatus(errors[error.message] || error.message, 'error') })
            }
            const fieldHint = '每个字段单独拾取并作为一列提取；所有值按文本保存；缺失或出错显示“未采集”。'
            grid.append(orchestrationFieldSection('字段规则', orchestrationFieldsEditor(step.fields, renderOrchestrationSteps, pickLocation, fieldHint, true), 'module:' + step.id + ':fields'))
          }
        }
        grid.append(orchestrationLabel('最大页数', orchestrationInput('number', step.maxPages ?? 1, value => { step.maxPages = Number(value) || 1 }, { min: 1, max: 500, step: 1 })))
        grid.append(orchestrationLabel('最大条数', orchestrationInput('number', step.maxRecords ?? 1, value => { step.maxRecords = Number(value) || 1 }, { min: 1, max: 10000, step: 1 })))
        grid.append(orchestrationLabel('最小间隔（ms）', orchestrationInput('number', step.intervalMs ?? 0, value => { const min = Number(value) || 0; step.intervalMs = min; if (step.intervalMaxMs !== undefined && step.intervalMaxMs <= min) delete step.intervalMaxMs }, { min: 0, max: 60000, step: 1 })))
        grid.append(orchestrationLabel('最大间隔（ms）', orchestrationInput('number', step.intervalMaxMs ?? step.intervalMs ?? 0, value => { const min = Number(step.intervalMs) || 0; const max = Number(value); if (Number.isFinite(max) && max > min) step.intervalMaxMs = max; else delete step.intervalMaxMs }, { min: 0, max: 60000, step: 1 })))
        grid.append(orchestrationLabel('去重字段（逗号分隔）', orchestrationInput('text', (step.dedupe || []).join(', '), value => { step.dedupe = value.split(',').map(item => item.trim()).filter(Boolean) }, { placeholder: '例如 orderNo' })))
        const advanced = document.createElement('details'); advanced.className = 'wide'
        const summary = document.createElement('summary'); summary.textContent = step.driver === 'api' ? '高级选项（重试、失败页占位字段）' : '高级选项（重试、401 重新鉴权、失败页占位字段）'
        advanced.append(summary, orchestrationRetryEditor(step, renderOrchestrationSteps)); grid.append(advanced)
        const previewButton = document.createElement('button')
        previewButton.type = 'button'; previewButton.className = 'studio-orchestration-pick studio-button studio-button-secondary studio-button-small'; previewButton.textContent = '测试预览'
        previewButton.addEventListener('click', async () => {
          if (!selection) { setOrchestrationStatus('请先绑定当前页面。', 'error'); return }
          const previewError = validateOrchestrationDraft()
          if (previewError) { setOrchestrationStatus(previewError, 'error'); return }
          try {
            const result = await invoke('preview-extraction', { contextRef: selection.contextRef, step: JSON.parse(JSON.stringify(step)) })
            showExtractionPreview(result)
          } catch (error) { setOrchestrationStatus(errors[error.message] || error.message, 'error') }
        })
        grid.append(previewButton)
      }
      item.append(head, name, grid)
      orchestrationSteps.append(item)
    })
  }

  function formatOrchestrationTime (value) {
    try {
      return new Date(value).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    } catch { return '' }
  }

  async function refreshOrchestrationList () {
    if (!selection) {
      orchestrationList.replaceChildren()
      const empty = document.createElement('div')
      empty.className = 'studio-orchestration-empty'
      empty.textContent = '请先绑定当前网页。'
      orchestrationList.append(empty)
      orchestrationNew.disabled = true
      return
    }
    const response = await invoke('list-orchestrations', { contextRef: selection.contextRef })
    orchestrationNew.disabled = false
    setOrchestrationListStatus('')
    orchestrationList.replaceChildren()
    if (!response.items.length) {
      const empty = document.createElement('div')
      empty.className = 'studio-orchestration-empty'
      empty.textContent = '还没有保存的编排。点击“新建编排”开始。'
      orchestrationList.append(empty)
      return
    }
    for (const item of response.items) {
      const card = document.createElement('div')
      card.className = 'studio-orchestration-card'
      card.tabIndex = 0
      card.addEventListener('click', () => openOrchestration(item.id).catch(error => setOrchestrationListStatus(errors[error.message] || error.message, 'error')))
      card.addEventListener('keydown', event => { if (event.key === 'Enter') card.click() })
      const head = document.createElement('div')
      head.className = 'studio-orchestration-card-head'
      const name = document.createElement('strong')
      name.textContent = item.name
      head.append(name)
      const meta = document.createElement('div')
      meta.className = 'studio-orchestration-card-meta'
      const host = (() => { try { return new URL(item.origin).host } catch { return item.origin } })()
      meta.textContent = '更新于 ' + formatOrchestrationTime(item.updatedAt) + ' · ' + host
      const actions = document.createElement('div')
      actions.className = 'studio-orchestration-card-actions'
      const run = document.createElement('button')
      run.type = 'button'
      run.className = 'studio-orchestration-card-run'
      run.textContent = '执行'
      run.title = '执行这组编排'
      run.addEventListener('click', event => {
        event.stopPropagation()
        runOrchestration(item).catch(error => setOrchestrationListStatus(errors[error.message] || error.message, 'error'))
      })
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'studio-orchestration-card-delete'
      remove.textContent = '删除'
      remove.title = '删除这组编排'
      remove.addEventListener('click', event => {
        event.stopPropagation()
        deleteOrchestrationById(item).catch(error => setOrchestrationListStatus(errors[error.message] || error.message, 'error'))
      })
      actions.append(run, remove)
      card.append(head, meta, actions)
      orchestrationList.append(card)
    }
  }

  async function dryRunOrchestration (item) {
    if (!selection || orchestrationRunning) return
    const id = item?.id || orchestration.id
    const status = orchestrationView === 'editor' ? setOrchestrationStatus : setOrchestrationListStatus
    if (!id) { status('请先保存这组编排。', 'error'); return }
    orchestrationRunning = true
    updateButtons()
    status('正在试运行…')
    try {
      const inputValues = {}
      for (const step of orchestration.steps || []) {
        if (step.kind !== 'request' || !Array.isArray(step.inputs)) continue
        const values = {}
        for (const input of step.inputs) {
          if (input.mode === 'ai') continue
          const value = input.defaultValue
          if (value !== undefined && value !== '') values[input.name] = value
        }
        if (Object.keys(values).length) inputValues[step.id] = values
      }
      const result = await invoke('execute-orchestration', { contextRef: selection.contextRef, id, authorized: true, inputValues, dryRun: true,
        ...(modelSelect.value && { modelId: modelSelect.value }) })
      const passed = result.steps.filter(step => step.status === 'OK').length
      const issues = result.steps.filter(step => step.status !== 'OK').map(step => `${step.index}. ${step.name}：${step.status === 'NEEDS_INPUT' ? '需要输入' : '有问题'}${step.code ? '（' + (errors[step.code] || step.code) + '）' : ''}`)
      status('试运行：' + passed + '/' + result.total + ' 步通过。' + (issues.length ? ' ' + issues.join('；') : ''), result.ok ? 'success' : 'error')
    } catch (error) {
      status(errors[error.message] || error.message, 'error')
    } finally {
      orchestrationRunning = false
      updateButtons()
    }
  }

  async function runOrchestration (item, retry = null) {
    if (!selection || orchestrationRunning) return
    const id = item?.id || orchestration.id
    const status = orchestrationView === 'editor' ? setOrchestrationStatus : setOrchestrationListStatus
    if (!id) { status('请先保存这组编排。', 'error'); return }
    orchestrationRunning = true
    updateButtons()
    status('正在执行…')
    try {
      const inputValues = retry?.inputValues ? JSON.parse(JSON.stringify(retry.inputValues)) : {}
      if (!retry) {
        for (const step of orchestration.steps || []) {
          if (step.kind !== 'request' || !Array.isArray(step.inputs)) continue
          const values = {}
          for (const input of step.inputs) {
            if (input.mode === 'ai') continue
            const value = input.defaultValue
            if (value !== undefined && value !== '') values[input.name] = value
          }
          if (Object.keys(values).length) inputValues[step.id] = values
        }
      }
      const result = await invoke('execute-orchestration', { contextRef: selection.contextRef, id, authorized: true, inputValues,
        ...(retry?.stepId && { retryFromStepId: retry.stepId }),
        ...(modelSelect.value && { modelId: modelSelect.value }) })
      if (result.status === 'SUCCEEDED') {
        clearOrchestrationFailure()
        const artifacts = Array.isArray(result.artifacts) ? result.artifacts : []
        const notes = artifacts.map(artifact => artifact.kind === 'documents'
          ? '文档任务 ' + artifact.jobId + '（' + (artifact.count || 0) + ' 篇 · ' + (artifact.status || '') + '）'
          : '数据集 ' + artifact.datasetId + '（' + (artifact.count || 0) + ' 行）')
        status('已执行 ' + result.completed + '/' + result.total + ' 步。' + (result.skipped ? '（已跳过 ' + result.skipped + ' 步）' : '') + (notes.length ? ' ' + notes.join('；') : ''), 'success')
      } else {
        lastOrchestrationFailure = { id, stepId: result.stepId, stepKind: result.stepKind, stepIndex: result.stepIndex,
          inputValues: JSON.parse(JSON.stringify(inputValues)) }
        orchestrationRetry.hidden = false
        orchestrationRetry.title = result.stepKind === 'request'
          ? '失败步骤是接口请求，可能已产生写操作或结果未知；确认页面状态后再重试。'
          : '从失败步骤重试：已成功步骤不会重复执行。'
        const position = result.stepIndex ? '第 ' + result.stepIndex + ' 步' : '步骤 ' + (result.stepId || '?')
        const label = result.stepName ? position + '「' + result.stepName + '」' : position
        const reason = errors[result.code] || result.message || result.code
        const input = result.input ? '（参数：' + result.input + '）' : ''
        status(label + '失败：' + reason + input, 'error')
      }
    } catch (error) {
      status(errors[error.message] || error.message, 'error')
    } finally {
      orchestrationRunning = false
      updateButtons()
    }
  }

  async function openOrchestration (id) {
    if (!selection || orchestrationBusy) return
    orchestrationBusy = true
    try {
      const data = await invoke('get-orchestration', { contextRef: selection.contextRef, id })
      clearOrchestrationFailure()
      orchestration = { id: data.id, name: data.name, version: data.version, steps: data.steps }
      loadUiState()
      if (data.lastFailure?.stepId) {
        lastOrchestrationFailure = { id: data.id, stepId: data.lastFailure.stepId, stepKind: data.lastFailure.stepKind,
          stepIndex: data.lastFailure.stepIndex, inputValues: {} }
        orchestrationRetry.hidden = false
        orchestrationRetry.title = '从上次中断的步骤重试：已成功步骤不会重复执行，输入使用当前编排默认值。'
      }
      showOrchestrationEditor()
      setOrchestrationStatus('已打开。', 'success')
    } finally {
      orchestrationBusy = false
      updateButtons()
    }
  }

  function newOrchestration () {
    resetOrchestration()
    orchestration.name = '新编排'
    orchestrationName.value = '新编排'
    showOrchestrationEditor()
    orchestrationName.focus()
    orchestrationName.select()
  }

  function validateDraftFields (fields, prefix) {
    if (!Array.isArray(fields) || !fields.length) return prefix + '至少需要一个字段规则。'
    const names = new Set()
    for (const field of fields) {
      if (!field || typeof field.name !== 'string' || !field.name.trim()) return prefix + '字段名不能为空。'
      if (!field.location || !field.location.trim()) return prefix + '字段“' + field.name + '”缺少位置/选择器。'
      if (names.has(field.name)) return prefix + '字段名“' + field.name + '”重复。'
      names.add(field.name)
    }
    return ''
  }
  function validateOrchestrationDraft () {
    for (let index = 0; index < orchestration.steps.length; index++) {
      const step = orchestration.steps[index]
      const prefix = '第 ' + (index + 1) + ' 步：'
      if (step.kind === 'loop') {
        if (step.driver === 'page') {
          const source = step.source || {}
          if (!['dom', 'table'].includes(source.kind)) return prefix + '请选择容器类型。'
          if (source.kind === 'table') {
            if (!source.selector || !source.selector.trim()) return prefix + '请填写表格选择器。'
            if (source.selector.length > 2048) return prefix + '表格选择器过长（最多 2048 字符）。'
          } else {
            if (source.rootSelector && source.rootSelector.length > 2048) return prefix + '采集区域 root 选择器过长（最多 2048 字符）。'
            if (source.rootSelector && step.pagination?.selector && source.rootSelector.trim() === step.pagination.selector.trim()) return prefix + '采集区域（root）不能与下一页选择器相同；请清除 root 或重新拾取包含结果的容器。'
          }
          const fieldError = validateDraftFields(step.fields, prefix); if (fieldError) return fieldError
          if (step.fields.some(field => field.location.length > 2048)) return prefix + '字段位置选择器过长（最多 2048 字符），请重新拾取。'
          if (step.pagination && !step.pagination.selector.trim()) return prefix + '请填写下一页选择器，或改为不分页。'
        } else {
          if (typeof step.source !== 'string' || !step.source.trim()) return prefix + '请填写或捕获一页请求 JS。'
          if (step.source.length > 50000) return prefix + '请求 JS 过长（最多 50000 字符）。'
          if (typeof step.responseSelector !== 'string' || !step.responseSelector.trim().startsWith('$')) return prefix + '请填写响应列表路径（JSONPath，例如 $.items）。'
          if (step.responseSelector.length > 2048) return prefix + '响应列表路径过长（最多 2048 字符）。'
          const fieldError = validateDraftFields(step.fields, prefix); if (fieldError) return fieldError
          if (step.fields.some(field => !String(field.location || '').trim().startsWith('$'))) return prefix + '字段位置需为 JSONPath（以 $ 开头）。'
          if (step.fields.some(field => String(field.location).length > 2048)) return prefix + '字段位置过长（最多 2048 字符）。'
        }
        if (!Number.isSafeInteger(Number(step.maxPages)) || Number(step.maxPages) < 1 || Number(step.maxPages) > 500) return prefix + '最大页数需为 1–500。'
        if (!Number.isSafeInteger(Number(step.maxRecords)) || Number(step.maxRecords) < 1 || Number(step.maxRecords) > 10000) return prefix + '最大条数需为 1–10000。'
        if (step.intervalMaxMs !== undefined && Number(step.intervalMaxMs) < Number(step.intervalMs || 0)) return prefix + '最大间隔不能小于最小间隔。'
        if (step.dedupe && step.dedupe.some(name => !Array.isArray(step.fields) || !step.fields.some(field => field.name === name))) {
          return prefix + '去重字段必须是当前字段规则中的字段名。'
        }
      }
    }
    return ''
  }
  async function saveOrchestration () {
    if (!selection || orchestrationBusy) return
    const name = orchestrationName.value.trim()
    if (!name) { setOrchestrationStatus('请先填写编排名称。', 'error'); orchestrationName.focus(); return }
    const draftError = validateOrchestrationDraft()
    if (draftError) { setOrchestrationStatus(draftError, 'error'); return }
    orchestrationBusy = true
    orchestrationSave.disabled = true
    try {
      const saved = await invoke('save-orchestration', { contextRef: selection.contextRef,
        ...(orchestration.id && { id: orchestration.id }), name, steps: orchestration.steps })
      orchestration.id = saved.id
      orchestration.name = saved.name
      orchestration.version = saved.version
      saveUiState()
      setOrchestrationStatus('已保存，共 ' + saved.steps.length + ' 步。', 'success')
      refreshOrchestrationList().catch(() => {})
    } catch (error) {
      setOrchestrationStatus(errors[error.message] || error.message, 'error')
    } finally {
      orchestrationBusy = false
      orchestrationSave.disabled = false
      updateButtons()
    }
  }

  async function deleteCurrentOrchestration () {
    if (!orchestration.id || orchestrationBusy) return
    if (!window.confirm('删除这组编排？')) return
    await deleteOrchestrationById({ id: orchestration.id, name: orchestration.name })
  }

  async function deleteOrchestrationById (item) {
    if (!selection || orchestrationBusy) return
    if (!item || !item.id) return
    if (!window.confirm('删除“' + (item.name || '编排') + '”？')) return
    orchestrationBusy = true
    try {
      await invoke('delete-orchestration', { contextRef: selection.contextRef, id: item.id })
      if (orchestration.id === item.id) resetOrchestration()
      await refreshOrchestrationList()
      showOrchestrationListView()
    } catch (error) {
      setOrchestrationListStatus(errors[error.message] || error.message, 'error')
    } finally {
      orchestrationBusy = false
      updateButtons()
    }
  }

  function addOrchestrationStep () {
    orchestration.steps.push(defaultOrchestrationStep('click'))
    renderOrchestrationSteps()
    const items = orchestrationSteps.querySelectorAll('.studio-orchestration-step')
    const last = items[items.length - 1]
    if (last) last.scrollIntoView({ block: 'nearest' })
  }

  function abandonCapture () {
    stopCapturePolling()
    if (capturePanel.hidden) return
    capturePanel.hidden = true
    if (captureAnalyzing && captureId) {
      captureAnalysisState = 'CANCELLED'
      invoke('control-orchestration-analysis', { captureId, command: 'cancel' }).catch(() => {})
    }
    if (captureActive && captureId) {
      invoke('stop-orchestration-capture', { captureId }).catch(() => {})
      captureActive = false
    }
    updateCaptureButtons()
  }

  function toggleCaptureDetail () {
    const collapsed = capturePanel.classList.toggle('details-collapsed')
    captureToggleDetail.textContent = collapsed ? '展开详情' : '收起详情'
  }

  function setCaptureStatus (message, kind = '') {
    captureStatus.textContent = message
    captureStatus.hidden = !message
    captureStatus.dataset.tone = kind
  }

  function updateCaptureButtons () {
    captureStart.disabled = captureBusy || captureActive || captureAnalyzing || !selection
    captureStop.disabled = captureBusy || !captureActive
    captureDiscard.disabled = captureBusy || captureActive || captureAnalyzing || !captureId
    captureStart.hidden = captureActive
    captureStop.hidden = !captureActive
    captureBack.disabled = captureBusy || captureAnalyzing
    captureSelectAll.disabled = captureBusy || captureActive || !captureItems.length
    captureSelectNone.disabled = captureBusy || captureActive || !captureItems.length
    captureAnalyze.disabled = captureBusy || captureAnalyzing || !captureId || !captureItems.length || !captureSelectedSet.size || !modelSelect.value
    captureAnalyze.textContent = captureAnalyzing ? (captureAnalysisState === 'PAUSED' ? '已暂停' : '分析中…') : '分析'
    captureApply.disabled = captureAnalyzing || !captureGenerated
    captureTestRun.disabled = captureAnalyzing || captureTestRunning || !captureGenerated
    captureTestStop.hidden = !captureTestRunning
    captureTestStop.disabled = !captureTestRunning || !captureId
    captureTestRepair.hidden = !captureTestError
    captureTestRepair.disabled = captureAnalyzing || captureTestRunning || !captureTestError
    captureQuestion.disabled = captureAnalyzing
    const limit = modelTurnLimit()
    const budget = contextBudget()
    captureModelLabel.textContent = modelSelect.value
      ? (modelSelect.selectedOptions[0]?.textContent || '当前模型') + ' · ' +
        (limit === -1 ? '轮次不限' : limit + ' 轮') + ' · ' + (budget === -1 ? '预算不限' : '预算 ' + budget)
      : '未选择模型'
    renderRunFooter()
  }

  const footerStatusLabels = { READY: '就绪', RUNNING: '运行中', WAITING_USER: '等待输入', PAUSED: '已暂停', SUCCEEDED: '已完成', FAILED: '运行失败', CANCELLED: '已取消', UNKNOWN: '结果未知' }
  const captureFooterLabels = { READY: '就绪', RUNNING: '分析中', PAUSED: '已暂停', SUCCEEDED: '已完成', FAILED: '分析失败', CANCELLED: '已取消' }

  function renderRunFooter () {
    if (!runStatus || !runStatusLabel) return
    const inCapture = !capturePanel.hidden
    let state = inCapture ? captureAnalysisState : (run?.status || 'READY')
    let label = inCapture ? (captureFooterLabels[state] || state) : (footerStatusLabels[state] || labels[state] || state)
    if (inCapture && captureActive) { state = 'RUNNING'; label = '捕获中' }
    runStatus.dataset.state = state
    runStatusLabel.textContent = label
    const pause = get('studio-agent-pause')
    const resume = get('studio-agent-resume')
    const cancel = get('studio-agent-cancel')
    let canPause = false
    let canResume = false
    let canCancel = false
    if (inCapture) {
      canPause = Boolean(captureId) && captureAnalyzing && captureAnalysisState === 'RUNNING'
      canResume = Boolean(captureId) && captureAnalyzing && captureAnalysisState === 'PAUSED'
      canCancel = Boolean(captureId) && captureAnalyzing && ['RUNNING', 'PAUSED'].includes(captureAnalysisState)
    } else {
      const stateName = run?.status
      canPause = !requestPending && Boolean(run) && !run.persisted && stateName === 'RUNNING'
      canResume = !requestPending && Boolean(run) && !run.persisted &&
        (stateName === 'PAUSED' || (stateName === 'WAITING_USER' && !run.waiting))
      canCancel = !requestPending && Boolean(run) && ['RUNNING', 'READY', 'PAUSED', 'WAITING_USER'].includes(stateName)
    }
    for (const [button, visible] of [[pause, canPause], [resume, canResume], [cancel, canCancel]]) {
      button.hidden = !visible
      button.disabled = !visible
    }
  }

  const captureChatMinHeight = 160
  function captureChatMaxHeight () {
    return Math.max(captureChatMinHeight + 80, Math.round(capturePanel.clientHeight - 56))
  }

  function applyCaptureChatHeight (height, persist = false) {
    if (!captureChat) return
    const value = Math.max(captureChatMinHeight, Math.min(captureChatMaxHeight(), Math.round(Number(height) || 0)))
    captureChatHeight = value
    captureChat.style.height = value + 'px'
    captureChatResize.setAttribute('aria-valuemin', String(captureChatMinHeight))
    captureChatResize.setAttribute('aria-valuemax', String(captureChatMaxHeight()))
    captureChatResize.setAttribute('aria-valuenow', String(value))
    if (persist) {
      try { localStorage.setItem('studio-capture-chat-height', String(value)) } catch { /* Preferences are optional. */ }
    }
  }

  function restoreCaptureChatHeight () {
    if (!captureChat || !captureChatResize) return
    let saved = null
    try { saved = Number(localStorage.getItem('studio-capture-chat-height')) } catch { /* Preferences are optional. */ }
    if (Number.isFinite(saved) && saved >= captureChatMinHeight) captureChatHeight = saved
    requestAnimationFrame(() => {
      if (capturePanel.hidden || !captureChat) return
      if (captureChatHeight !== null) applyCaptureChatHeight(captureChatHeight)
      else {
        captureChatResize.setAttribute('aria-valuemin', String(captureChatMinHeight))
        captureChatResize.setAttribute('aria-valuemax', String(captureChatMaxHeight()))
        captureChatResize.setAttribute('aria-valuenow', String(Math.round(captureChat.getBoundingClientRect().height)))
      }
    })
  }

  function syncCaptureChatHeight () {
    if (capturePanel.hidden || !captureChat || !captureChatResize) return
    if (captureChatHeight !== null) applyCaptureChatHeight(captureChat.getBoundingClientRect().height)
    else {
      captureChatResize.setAttribute('aria-valuemax', String(captureChatMaxHeight()))
      captureChatResize.setAttribute('aria-valuenow', String(Math.round(captureChat.getBoundingClientRect().height)))
    }
  }

  function capturePath (value) {
    try {
      const url = new URL(value)
      return url.pathname + url.search
    } catch { return value }
  }

  function captureBodyText (body) {
    if (!body) return ''
    if (typeof body === 'string') return body
    if (typeof body.text === 'string') {
      try { return JSON.stringify(JSON.parse(body.text), null, 2) } catch { return body.text }
    }
    return body.state || ''
  }

  function captureDetails (title, content) {
    const details = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = title
    const pre = document.createElement('pre')
    pre.textContent = content
    details.append(summary, pre)
    return details
  }

  function renderCaptureDetail (request) {
    captureDetail.replaceChildren()
    if (!request) {
      const empty = document.createElement('div')
      empty.className = 'studio-capture-empty'
      empty.textContent = '选择一个请求查看详情。'
      captureDetail.append(empty)
      return
    }
    const head = document.createElement('div')
    head.className = 'studio-capture-detail-head'
    const title = document.createElement('strong')
    title.textContent = request.method + ' ' + capturePath(request.url)
    const copy = document.createElement('button')
    copy.type = 'button'
    copy.className = 'studio-text-button'
    copy.textContent = '复制 curl'
    copy.addEventListener('click', () => {
      void navigator.clipboard.writeText(request.curl || '').then(() => setCaptureStatus('已复制 curl。', 'success'),
        () => setCaptureStatus('复制失败，请手动选择。', 'error'))
    })
    head.append(title, copy)
    if (captureActive && !request.curl) {
      const live = document.createElement('div')
      live.className = 'studio-capture-empty'
      live.textContent = '捕获中，停止后可查看请求详情和 curl。'
      captureDetail.append(live)
      return
    }
    const curl = document.createElement('pre')
    curl.className = 'studio-capture-curl'
    curl.textContent = request.curl || '没有生成 curl。'
    captureDetail.append(head, curl)
    if (request.requestHeaders) captureDetail.append(captureDetails('请求头', JSON.stringify(request.requestHeaders, null, 2)))
    if (request.requestBody) captureDetail.append(captureDetails('请求体', captureBodyText(request.requestBody)))
    if (request.responseHeaders || request.responseBody) {
      captureDetail.append(captureDetails('响应头', JSON.stringify(request.responseHeaders || {}, null, 2)))
      captureDetail.append(captureDetails('响应体', captureBodyText(request.responseBody)))
    }
  }

  function captureFilteredItems () {
    const query = captureSearch.value.trim().toLowerCase()
    const type = captureTypeFilter.value
    const status = captureStatusFilter.value
    return captureItems.slice(-50).filter(request => {
      if (query && ![request.method, request.url, request.status, request.resourceType].filter(Boolean).join(' ').toLowerCase().includes(query)) return false
      if (type && (type === 'Other' ? ['XHR', 'Fetch', 'Document'].includes(request.resourceType) : request.resourceType !== type)) return false
      if (status) {
        const code = Number(request.status)
        if (status === 'success' && !(code >= 200 && code < 300)) return false
        if (status === 'redirect' && !(code >= 300 && code < 400)) return false
        if (status === 'client' && !(code >= 400 && code < 500)) return false
        if (status === 'server' && !(code >= 500 && code < 600)) return false
        if (status === 'failed' && code >= 200 && code < 600) return false
      }
      return true
    })
  }

  function renderCaptureSelection () {
    const shown = Math.min(50, captureItems.length)
    const note = captureItems.length > shown ? '（列表显示最近 ' + shown + ' 条，分析可读取全部 ' + captureItems.length + ' 条）' : ''
    captureSelection.textContent = captureActive
      ? '捕获中，停止后勾选要交给 LLM 分析的请求。'
      : '已选 ' + captureSelectedSet.size + ' / ' + captureItems.length + ' 个请求用于 LLM 分析。' + note
  }

  function renderCaptureRequests () {
    captureAllCurl.hidden = !captureCurlAll
    captureAllCurlText.textContent = captureCurlAll || ''
    captureRequests.replaceChildren()
    const visible = captureFilteredItems()
    if (!captureItems.length) {
      const empty = document.createElement('div')
      empty.className = 'studio-capture-empty'
      empty.textContent = '还没有捕获请求。'
      captureRequests.append(empty)
      renderCaptureDetail(null)
      renderCaptureSelection()
      updateCaptureButtons()
      return
    }
    if (!visible.length) {
      const empty = document.createElement('div')
      empty.className = 'studio-capture-empty'
      empty.textContent = '没有匹配当前筛选条件的请求。'
      captureRequests.append(empty)
      renderCaptureDetail(null)
      renderCaptureSelection()
      updateCaptureButtons()
      return
    }
    if (!visible.some(item => item.id === captureSelected)) captureSelected = visible[0].id
    visible.forEach(request => {
      const row = document.createElement('div')
      row.className = 'studio-capture-request' + (request.id === captureSelected ? ' selected' : '')
      row.tabIndex = 0
      row.setAttribute('role', 'button')
      const checkbox = document.createElement('input')
      checkbox.type = 'checkbox'
      checkbox.disabled = captureActive
      checkbox.checked = captureSelectedSet.has(request.id)
      checkbox.title = '选中后交给 LLM 分析'
      checkbox.addEventListener('click', event => event.stopPropagation())
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) captureSelectedSet.add(request.id)
        else captureSelectedSet.delete(request.id)
        renderCaptureSelection()
        updateCaptureButtons()
      })
      const number = document.createElement('span')
      number.className = 'studio-capture-request-index'
      number.textContent = 'R' + (captureItems.indexOf(request) + 1)
      const method = document.createElement('span')
      method.className = 'studio-capture-request-method'
      method.textContent = request.method
      const path = document.createElement('span')
      path.className = 'studio-capture-request-path'
      path.textContent = capturePath(request.url)
      const meta = document.createElement('span')
      meta.className = 'studio-capture-request-meta'
      meta.textContent = [request.status, request.resourceType].filter(Boolean).join(' · ')
      row.append(checkbox, number, method, path, meta)
      const select = () => {
        captureSelected = request.id
        renderCaptureRequests()
      }
      row.addEventListener('click', select)
      row.addEventListener('keydown', event => { if (event.key === 'Enter') select() })
      captureRequests.append(row)
    })
    renderCaptureDetail(captureItems.find(item => item.id === captureSelected))
    renderCaptureSelection()
    updateCaptureButtons()
  }

  function stopCapturePolling () {
    if (capturePollTimer) clearInterval(capturePollTimer)
    capturePollTimer = null
    capturePollBusy = false
  }

  function startCapturePolling () {
    stopCapturePolling()
    const poll = async () => {
      if (!captureActive || !captureId || capturePollBusy) return
      capturePollBusy = true
      try {
        const snapshot = await invoke('orchestration-capture-snapshot', { captureId })
        if (!captureActive || !snapshot) return
        captureItems = snapshot.requests || []
        captureExcludedStatic = Number(snapshot.excludedStatic) || 0
        renderCaptureRequests()
        setCaptureStatus('捕获中 · ' + captureItems.length + ' 个请求' +
          (captureExcludedStatic ? '，过滤 ' + captureExcludedStatic + ' 个静态资源' : '') + '。')
      } catch { /* Keep the last snapshot while the page is changing. */ }
      finally { capturePollBusy = false }
    }
    capturePollTimer = setInterval(poll, 600)
    void poll()
  }

  async function loadOrchestrationCapture () {
    if (!selection || !captureStep || captureBusy) return
    captureBusy = true
    updateCaptureButtons()
    setCaptureStatus('正在读取已保存捕获…')
    try {
      const result = await invoke('latest-orchestration-capture', { contextRef: selection.contextRef, stepId: captureStep.id,
        ...(orchestration.id && { orchestrationId: orchestration.id }) })
      if (result) {
        captureId = result.captureId
        captureItems = result.requests || []
        captureSelected = captureItems[0]?.id || ''
        captureSelectedSet = new Set(captureItems.map(item => item.id))
        captureCurlAll = result.curlAll || ''
        captureExcludedStatic = Number(result.excludedStatic) || 0
        captureGeneratedAnalysis = null
        captureTestValues = {}
        captureTestError = ''
        captureAnalysisState = 'READY'
        setCaptureView('chat')
        setCaptureStatus('已保存捕获 · ' + captureItems.length + ' 个请求' +
          (captureExcludedStatic ? '，过滤 ' + captureExcludedStatic + ' 个静态资源' : '') + '。', 'success')
        renderCaptureRequests()
      } else {
        captureId = ''
        captureItems = []
        captureSelected = ''
        captureCurlAll = ''
        captureExcludedStatic = 0
        setCaptureStatus('还没有捕获。点击“开始捕获”。')
        renderCaptureRequests()
      }
    } catch (error) {
      setCaptureStatus(errors[error.message] || error.message, 'error')
    } finally {
      captureBusy = false
      updateCaptureButtons()
    }
  }

  function openCapturePanel (step) {
    if (!selection || !step) return
    captureStep = step
    captureId = ''
    captureActive = false
    stopCapturePolling()
    captureBusy = false
    captureItems = []
    captureSelected = ''
    captureSelectedSet = new Set()
    captureCurlAll = ''
    captureExcludedStatic = 0
    captureMessages = []
    captureGenerated = ''
    captureGeneratedInputs = []
    captureGeneratedAnalysis = null
    captureTestValues = {}
    captureTestError = ''
    captureAnalysisState = 'READY'
    setCaptureView('chat')
    renderCaptureInputs()
    captureQuestion.value = ''
    captureJs.value = ''
    captureJsBox.hidden = true
    renderCaptureThread()
    orchestrationPanel.hidden = true
    capturePanel.hidden = false
    restoreCaptureChatHeight()
    agentContent.classList.add('capture-active')
    capturePanel.classList.remove('details-collapsed')
    captureToggleDetail.textContent = '收起详情'
    capturePanel.scrollTop = 0
    renderCaptureRequests()
    setCaptureStatus('')
    updateCaptureButtons()
    loadOrchestrationCapture().catch(error => setCaptureStatus(errors[error.message] || error.message, 'error'))
  }

  async function closeCapturePanel () {
    if (captureAnalyzing) return
    if (captureActive && captureId) {
      try { await stopOrchestrationCapture(false) } catch { return }
    }
    capturePanel.hidden = true
    agentContent.classList.remove('capture-active')
    orchestrationPanel.hidden = false
    orchestrationPanel.scrollTop = 0
    renderOrchestrationSteps()
    updateCaptureButtons()
  }

  async function startOrchestrationCapture () {
    if (!selection || !captureStep || captureBusy || captureActive) return
    captureBusy = true
    updateCaptureButtons()
    setCaptureStatus('正在启动捕获…')
    try {
      const result = await invoke('start-orchestration-capture', { contextRef: selection.contextRef, stepId: captureStep.id,
        ...(orchestration.id && { orchestrationId: orchestration.id }) })
      captureId = result.captureId
      captureActive = true
      captureItems = []
      captureSelected = ''
      captureSelectedSet = new Set()
      captureCurlAll = ''
      captureExcludedStatic = 0
      captureGenerated = ''
      captureGeneratedInputs = []
      captureGeneratedAnalysis = null
      captureTestValues = {}
      captureTestError = ''
      captureAnalysisState = 'READY'
      setCaptureView('chat')
      renderCaptureInputs()
      captureJs.value = ''
      captureJsBox.hidden = true
      renderCaptureRequests()
      setCaptureStatus('捕获中：在页面完成操作，然后点击“停止捕获”。')
      startCapturePolling()
    } catch (error) {
      setCaptureStatus(errors[error.message] || error.message, 'error')
    } finally {
      captureBusy = false
      updateCaptureButtons()
    }
  }

  async function stopOrchestrationCapture (resetBusy = true) {
    if (!captureId || !captureActive) return
    stopCapturePolling()
    if (resetBusy) {
      captureBusy = true
      updateCaptureButtons()
    }
    setCaptureStatus('正在停止捕获…')
    try {
      const result = await invoke('stop-orchestration-capture', { captureId })
      captureActive = false
      captureItems = result.requests || []
      captureSelected = captureItems[0]?.id || ''
      captureSelectedSet = new Set(captureItems.map(item => item.id))
      captureCurlAll = result.curlAll || ''
      captureExcludedStatic = Number(result.excludedStatic) || 0
      setCaptureStatus(captureItems.length ? '已捕获 ' + captureItems.length + ' 个请求' +
        (captureExcludedStatic ? '，过滤 ' + captureExcludedStatic + ' 个静态资源' : '') + '。' : '没有捕获到请求。',
        captureItems.length ? 'success' : '')
      renderCaptureRequests()
    } catch (error) {
      setCaptureStatus(errors[error.message] || error.message, 'error')
      if (captureActive) startCapturePolling()
      throw error
    } finally {
      if (resetBusy) {
        captureBusy = false
        updateCaptureButtons()
      }
    }
  }

  async function discardOrchestrationCapture () {
    if (!captureId || captureBusy || captureActive) return
    stopCapturePolling()
    captureBusy = true
    updateCaptureButtons()
    try {
      await invoke('discard-orchestration-capture', { contextRef: selection.contextRef, captureId })
      captureId = ''
      captureItems = []
      captureSelected = ''
      captureSelectedSet = new Set()
      captureCurlAll = ''
      captureExcludedStatic = 0
      captureGenerated = ''
      captureGeneratedInputs = []
      captureGeneratedAnalysis = null
      captureTestValues = {}
      captureTestError = ''
      captureAnalysisState = 'READY'
      setCaptureView('chat')
      renderCaptureInputs()
      captureJs.value = ''
      captureJsBox.hidden = true
      renderCaptureRequests()
      setCaptureStatus('已丢弃捕获。')
    } catch (error) {
      setCaptureStatus(errors[error.message] || error.message, 'error')
    } finally {
      captureBusy = false
      updateCaptureButtons()
    }
  }

  function renderCaptureInputs () {
    renderCaptureAnalysis()
    renderCaptureTestInputs()
    renderCaptureResultState()
  }

  function setCaptureView (view) {
    captureView = view === 'result' ? 'result' : 'chat'
    const chat = captureView === 'chat'
    captureTabChat.setAttribute('aria-selected', String(chat))
    captureTabResult.setAttribute('aria-selected', String(!chat))
    captureViewChat.hidden = !chat
    captureViewResult.hidden = chat
  }

  function renderCaptureResultState () {
    const hasResult = Boolean(captureGenerated)
    const hasAnalysis = Boolean(captureGeneratedAnalysis)
    captureResultEmpty.hidden = hasResult && hasAnalysis
    captureResultEmpty.textContent = hasResult
      ? '分析完成，但没有可展示的结构化分析结果。'
      : '分析完成后在这里查看参数、测试执行和生成的 JS。'
  }

  function renderCaptureAnalysis () {
    captureAnalysisBody.replaceChildren()
    const analysis = captureGenerated && captureGeneratedAnalysis
    captureAnalysis.hidden = !analysis
    if (!analysis) return
    const summary = document.createElement('div')
    summary.className = 'studio-capture-analysis-summary'
    const target = document.createElement('code')
    target.className = 'studio-capture-analysis-target'
    target.textContent = analysis.targetRequest.method + ' ' + capturePath(analysis.targetRequest.url)
    summary.append(target)
    if (analysis.description) {
      const description = document.createElement('p')
      description.textContent = analysis.description
      summary.append(description)
    }
    captureAnalysisBody.append(summary)
    if (analysis.parameters.length) {
      const section = document.createElement('div')
      section.className = 'studio-capture-param-section'
      const heading = document.createElement('div')
      heading.className = 'studio-capture-section-title'
      heading.textContent = '参数来源与输入'
      section.append(heading)
      for (const parameter of analysis.parameters) {
        const input = captureGeneratedInputs.find(item => item.name === parameter.name)
        const item = document.createElement('div')
        item.className = 'studio-capture-param-row' + (input ? ' is-input' : '')
        const head = document.createElement('div')
        head.className = 'studio-capture-param-head'
        const name = document.createElement('strong')
        name.textContent = parameter.name
        const source = document.createElement('em')
        source.textContent = parameter.source
        head.append(name, source)
        if (input) {
          const need = document.createElement('span')
          need.className = 'studio-capture-param-badge'
          need.textContent = '需填写 · ' + input.type + (input.required ? ' · 必填' : ' · 可选') + (input.secret ? ' · 敏感' : '')
          head.append(need)
        }
        const detailText = parameter.description || (parameter.value !== undefined ? '值：' + String(parameter.value) : (input?.description || ''))
        if (detailText) {
          const detail = document.createElement('span')
          detail.className = 'studio-capture-param-detail'
          detail.textContent = detailText
          item.append(head, detail)
        } else item.append(head)
        section.append(item)
      }
      const hint = document.createElement('small')
      hint.className = 'studio-capture-analysis-hint'
      hint.textContent = '人工填写或执行时由 AI 填写的选择，在应用到步骤后逐项设置。'
      section.append(hint)
      captureAnalysisBody.append(section)
    } else {
      const empty = document.createElement('p')
      empty.textContent = '没有识别到请求参数。'
      captureAnalysisBody.append(empty)
    }
    if (analysis.dependencies.length) {
      const note = document.createElement('p')
      note.textContent = '依赖：' + analysis.dependencies.map(item => item.requestId + '.' + item.field).join('、')
      captureAnalysisBody.append(note)
    }
  }

  function renderCaptureTestInputs () {
    captureTest.hidden = !captureGenerated
    captureTestInputs.replaceChildren()
    if (!captureGenerated) return
    if (!captureGeneratedInputs.length) {
      const empty = document.createElement('p')
      empty.className = 'studio-capture-test-empty'
      empty.textContent = '无需输入参数，可直接测试执行。'
      captureTestInputs.append(empty)
      return
    }
    for (const input of captureGeneratedInputs) {
      const field = document.createElement('label')
      field.className = 'studio-capture-test-field'
      const label = document.createElement('span')
      label.textContent = input.name + (input.required ? ' *' : '') + (input.secret ? ' · 敏感' : '')
      let control
      let current = Object.prototype.hasOwnProperty.call(captureTestValues, input.name)
        ? captureTestValues[input.name]
        : (input.defaultValue !== undefined ? input.defaultValue : (input.type === 'boolean' ? 'false' : ''))
      if (input.type === 'boolean') {
        control = document.createElement('input')
        control.type = 'checkbox'
        control.checked = current === 'true' || current === '1'
        current = control.checked ? 'true' : 'false'
        control.addEventListener('change', () => { captureTestValues[input.name] = control.checked ? 'true' : 'false' })
      } else {
        control = document.createElement('input')
        control.type = input.type === 'number' ? 'number' : input.secret ? 'password' : 'text'
        if (input.type === 'number') { control.min = '0'; control.step = 'any' }
        control.value = current
        control.placeholder = input.secret ? '测试用敏感值，仅本次执行使用' : '输入测试值'
        control.addEventListener('input', () => { captureTestValues[input.name] = control.value })
      }
      captureTestValues[input.name] = current
      field.append(label, control)
      if (input.description) {
        const note = document.createElement('small')
        note.textContent = input.description
        field.append(note)
      }
      captureTestInputs.append(field)
    }
  }

  function showCaptureTestResult (text) {
    captureTestResult.textContent = text
    captureTestResult.hidden = !text
  }

  function formatCaptureTestResult (result) {
    const lines = ['执行状态：' + (result.status === 'SUCCEEDED' ? '成功' : result.status === 'NEEDS_CONFIRMATION' ? '需要确认' : '失败')]
    if (result.code) {
      const label = errors[result.code] || result.code
      lines.push('错误：' + label + (result.message && result.message !== result.code ? '（' + result.message + '）' : ''))
      if (result.input) lines.push('参数：' + result.input)
    } else if (result.message) lines.push(result.message)
    if (result.httpStatus) lines.push('HTTP 状态：' + result.httpStatus)
    if (Array.isArray(result.requests) && result.requests.length) {
      lines.push('请求：')
      for (const request of result.requests) {
        lines.push('  ' + request.method + ' ' + request.url + (request.status ? ' → ' + request.status : '') + (request.redirected ? ' (重定向)' : ''))
      }
    }
    if (result.result !== undefined) {
      let value = result.result
      if (typeof value !== 'string') { try { value = JSON.stringify(value, null, 2) } catch { value = String(value) } }
      lines.push('返回值：' + String(value).slice(0, 4000))
    }
    return lines.join('\n')
  }

  async function runCaptureTest () {
    if (!selection || !captureId || !captureGenerated || captureTestRunning || captureAnalyzing) return
    captureTestRunning = true
    captureTestError = ''
    updateCaptureButtons()
    try {
      const values = {}
      for (const input of captureGeneratedInputs) {
        const value = captureTestValues[input.name]
        if (value !== undefined) values[input.name] = value
      }
      const payload = { contextRef: selection.contextRef, captureId, js: captureGenerated, inputs: captureGeneratedInputs, values,
        ...(captureGeneratedAnalysis && { analysis: captureGeneratedAnalysis }),
        ...(captureStep?.kind === 'loop' && captureStep.driver === 'api' && { loopMode: true }) }
      let result = await invoke('test-orchestration-request', payload)
      const needsWrite = result?.status === 'NEEDS_CONFIRMATION' || (result?.status === 'FAILED' &&
        (result?.code === 'WRITE_CONFIRMATION_REQUIRED' || String(result?.message || '').includes('WRITE_CONFIRMATION_REQUIRED')))
      if (needsWrite) {
        if (!window.confirm((result.message || '测试执行会发送写请求，可能产生真实写入。') + '\n\n确认继续测试执行？')) {
          showCaptureTestResult('已取消测试执行。')
          return
        }
        result = await invoke('test-orchestration-request', { ...payload, confirmedWrite: true })
      }
      if (result?.code === 'CANCELLED' || String(result?.message || '').includes('CANCELLED')) {
        captureTestError = ''
        showCaptureTestResult('已取消测试执行。')
        return
      }
      showCaptureTestResult(formatCaptureTestResult(result || {}))
      if (result?.status === 'SUCCEEDED') {
        captureTestError = ''
      } else {
        captureTestError = [result?.code || 'ACTION_FAILED', result?.message || '', result?.input || ''].filter(Boolean).join(' · ')
      }
    } catch (error) {
      captureTestError = error.message || 'ACTION_FAILED'
      showCaptureTestResult('执行状态：失败\n错误：' + (errors[error.message] || error.message))
    } finally {
      captureTestRunning = false
      updateCaptureButtons()
    }
  }

  function repairCaptureTest () {
    if (captureAnalyzing || captureTestRunning || !captureTestError) return
    const question = '测试执行失败：' + captureTestError + '\n请修正请求 JS 和/或 analysis，并重新提交 request_js_submit。'
    runCaptureAnalysis(question).catch(error => {
      captureTestError = error.message || 'ACTION_FAILED'
      showCaptureTestResult('执行状态：失败\n错误：' + (errors[error.message] || error.message))
    })
  }

  function renderCaptureThread () {
    captureThread.replaceChildren()
    if (!captureMessages.length) {
      const empty = document.createElement('div')
      empty.className = 'studio-capture-empty'
      empty.textContent = '在下方提问开始分析；对话显示分析过程，完成后切换到“结果”查看参数、测试执行和 JS。'
      captureThread.append(empty)
      return
    }
    for (const message of captureMessages) {
      if (message.role === 'user') {
        const row = document.createElement('div')
        row.className = 'studio-message studio-message-user'
        const role = document.createElement('span')
        role.className = 'studio-message-role'
        role.textContent = '你'
        const bubble = document.createElement('div')
        bubble.className = 'studio-message-bubble'
        bubble.textContent = message.text
        row.append(role, bubble)
        captureThread.append(row)
        continue
      }
      const row = document.createElement('div')
      row.className = 'studio-message studio-message-agent'
      const avatar = document.createElement('span')
      avatar.className = 'studio-message-avatar'
      avatar.setAttribute('aria-hidden', 'true')
      const icon = document.createElement('i')
      icon.className = 'i carbon:bot'
      avatar.append(icon)
      const content = document.createElement('div')
      content.className = 'studio-message-content'
      const meta = document.createElement('div')
      meta.className = 'studio-message-meta'
      const name = document.createElement('span')
      name.textContent = 'Studio Agent'
      const state = document.createElement('span')
      state.className = 'studio-message-state'
      state.dataset.state = message.pending ? 'RUNNING' : message.state === 'failed' ? 'FAILED' : message.state === 'cancelled' ? 'CANCELLED' : 'SUCCEEDED'
      state.textContent = message.pending ? '分析中' : message.state === 'failed' ? '失败' : message.state === 'cancelled' ? '已取消' : '完成'
      meta.append(name, state)
      const bubble = document.createElement('div')
      bubble.className = 'studio-message-bubble'
      if (message.pending) {
        const typing = document.createElement('span')
        typing.className = 'studio-typing'
        typing.textContent = '正在分析'
        bubble.append(typing)
      } else if (message.role === 'assistant') {
        bubble.append(renderMarkdown(message.text))
      } else bubble.textContent = message.text
      content.append(meta, bubble)
      if (Array.isArray(message.tools) && message.tools.length) {
        const details = document.createElement('details')
        details.className = 'studio-capture-tool-trace'
        const summary = document.createElement('summary')
        summary.textContent = '工具调用 (' + message.tools.length + ')'
        const list = document.createElement('ol')
        for (const tool of message.tools) {
          const item = document.createElement('li')
          const label = document.createElement('code')
          label.textContent = tool.name
          const note = document.createElement('span')
          note.textContent = tool.summary || (tool.ok ? 'ok' : 'failed')
          item.append(label, note)
          item.title = JSON.stringify(tool.args || {})
          list.append(item)
        }
        details.append(summary, list)
        content.append(details)
      }
      row.append(avatar, content)
      captureThread.append(row)
    }
    captureThread.scrollTop = captureThread.scrollHeight
  }

  async function runCaptureAnalysis (questionOverride) {
    if (!selection || !captureId || !captureItems.length || captureAnalyzing) return
    if (!captureSelectedSet.size) { setCaptureStatus('请先勾选要分析的请求。', 'error'); return }
    if (!modelSelect.value) { setCaptureStatus('请先在设置或 Agent 工具栏选择模型。', 'error'); return }
    const apiLoopMode = Boolean(captureStep?.kind === 'loop' && captureStep.driver === 'api')
    const question = (typeof questionOverride === 'string' && questionOverride.trim()) || captureQuestion.value.trim() ||
      (apiLoopMode ? '分析从 R1 开始的请求链，生成用于接口循环的一页请求 JS。' : '分析从 R1 开始的请求链，生成可执行的请求 JS。')
    const history = captureMessages.slice(-10).map(message => ({ role: message.role, text: message.text }))
    captureMessages.push({ role: 'user', text: question })
    const pendingIndex = captureMessages.push({ role: 'assistant', text: '正在分析…', pending: true, tools: [] }) - 1
    capturePendingIndex = pendingIndex
    captureQuestion.value = ''
    captureAnalyzing = true
    captureAnalysisState = 'RUNNING'
    captureTestError = ''
    showCaptureTestResult('')
    setCaptureView('chat')
    setCaptureStatus('')
    updateCaptureButtons()
    renderCaptureThread()
    try {
      const result = await invoke('analyze-orchestration-capture', { contextRef: selection.contextRef, captureId,
        modelId: modelSelect.value, question, history, selectedRequestId: captureSelected,
        requestIds: [...captureSelectedSet], maxTurns: modelTurnLimit(), contextBudget: contextBudget(),
        evidenceThreshold: evidenceThreshold(), ...(apiLoopMode && { loopMode: true }) })
      if (result?.cancelled) {
        captureAnalysisState = 'CANCELLED'
        captureMessages[pendingIndex] = { role: 'assistant', text: result.text || '分析已取消。',
          tools: Array.isArray(result.tools) ? result.tools : [], state: 'cancelled' }
        renderCaptureThread()
      } else {
        captureMessages[pendingIndex] = { role: 'assistant', text: result.text || '分析完成。',
          tools: Array.isArray(result.tools) ? result.tools : [], state: 'completed' }
      }
      if (!result?.cancelled && typeof result.js === 'string' && result.js.trim()) {
        captureGenerated = result.js
        captureGeneratedInputs = Array.isArray(result.inputs) ? result.inputs.map(input => ({ ...input, mode: input.mode === 'ai' ? 'ai' : 'manual' })) : []
        captureGeneratedAnalysis = result.analysis && typeof result.analysis === 'object' ? result.analysis : null
        captureJs.value = result.js
        captureJsBox.hidden = false
        captureAnalysisState = 'SUCCEEDED'
        renderCaptureInputs()
        setCaptureView('result')
      } else if (!result?.cancelled) {
        captureGeneratedInputs = []
        captureGeneratedAnalysis = null
        captureAnalysisState = 'FAILED'
        renderCaptureInputs()
      }
      renderCaptureThread()
    } catch (error) {
      if (error.message === 'CANCELLED') captureAnalysisState = 'CANCELLED'
      else captureAnalysisState = 'FAILED'
      captureMessages[pendingIndex] = { role: 'assistant', text: '分析失败：' + (errors[error.message] || error.message),
        state: 'failed', tools: captureMessages[pendingIndex]?.tools || [] }
      renderCaptureThread()
    } finally {
      capturePendingIndex = -1
      captureAnalyzing = false
      if (captureAnalysisState === 'RUNNING') captureAnalysisState = 'FAILED'
      updateCaptureButtons()
    }
  }

  function applyCaptureJs () {
    if (!captureGenerated || !captureStep) return
    if (captureStep.kind === 'loop' && captureStep.driver === 'api') {
      captureStep.source = captureGenerated
      apiLoopTests.delete(captureStep.id)
      renderOrchestrationSteps()
      setCaptureStatus('已应用一页请求 JS；返回编排后可点击“测试请求”查看响应并选择字段。', 'success')
      return
    }
    captureStep.source = captureGenerated
    captureStep.inputs = captureGeneratedInputs.map(input => ({ ...input, mode: input.mode === 'ai' ? 'ai' : 'manual' }))
    if (captureGeneratedAnalysis) captureStep.analysis = JSON.parse(JSON.stringify(captureGeneratedAnalysis))
    else delete captureStep.analysis
    renderOrchestrationSteps()
    setCaptureStatus('已应用请求 JS 和输入参数；返回编排后填写参数并保存。', 'success')
  }

  function show (open) {
    const captureWasOpen = !capturePanel.hidden
    abandonCapture()
    if (open && !selection) ensureSelection().catch(() => {})
    if (captureWasOpen) {
      agentContent.classList.remove('capture-active')
      capturePanel.hidden = true
    }
    if (!orchestrationPanel.hidden) showOrchestration(false, false)
    if (!settings.hidden) showSettings(false, false)
    if (!pageContentPanel.hidden) closePageContent()
    if (main.hidden && orchestrationPanel.hidden && settings.hidden && pageContentPanel.hidden && capturePanel.hidden) {
      main.hidden = false
      settingsButton.hidden = false
    }
    panel.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    resizePanel()
    if (!open) agentContent.classList.remove('capture-active')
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

  function setContextError (text) {
    contextError.hidden = !text
    contextError.textContent = text || ''
  }

  function showContext (context) {
    setContextError('')
    contextLabel.replaceChildren()
    const title = document.createElement('strong')
    title.className = 'studio-context-title'
    title.textContent = context.title || context.origin
    const site = document.createElement('span')
    site.className = 'studio-context-origin'
    site.textContent = context.origin
    contextLabel.append(title, site)
    get('studio-context-note').textContent = '当前页面'
    get('studio-context-note').dataset.bound = 'true'
    if (context.selection) {
      const selection = document.createElement('blockquote')
      selection.textContent = context.selection
      contextLabel.append(selection)
    }
  }

  function updateButtons () {
    updateSkillButtons()
    updateCrawlButtons()
    get('studio-start-label').textContent = demoChat ? '追问录制' : modelSelect.value ? '开始任务' : '开始观察'
    goal.placeholder = demoChat ? '继续询问这次录制…' : '告诉 Agent 要观察或执行什么…'
    fullAccessInput.closest('label').hidden = demoChat
    get('studio-full-access-note').hidden = demoChat || !fullAccessEnabled()
    if (run?.status) toggle.dataset.state = run.status
    else delete toggle.dataset.state
    get('studio-schedule-preview').disabled = requestPending
    get('studio-schedule-save').disabled = requestPending || !selection || !selectedSkill() || !schedulePreview || schedulePreview.nextAt === null
    get('studio-schedule-refresh').disabled = requestPending || !selection
    get('studio-diagnostics-load').disabled = requestPending
    const activeRun = run && !finalStatuses.has(run.status)
    orchestrationOpen.disabled = requestPending || Boolean(activeRun) || Boolean(demo?.active) || !selection || orchestrationBusy
    if (pageContentOpen) pageContentOpen.disabled = requestPending || !selection
    orchestrationNew.disabled = requestPending || orchestrationBusy || !selection
    orchestrationToList.disabled = requestPending || orchestrationBusy
    orchestrationSave.disabled = requestPending || orchestrationBusy || orchestrationRunning || !selection || orchestrationView !== 'editor'
    orchestrationRun.disabled = requestPending || orchestrationBusy || orchestrationRunning || !selection || !orchestration.id || orchestrationView !== 'editor'
    orchestrationAdd.disabled = requestPending || orchestrationBusy || orchestrationRunning || !selection || orchestrationView !== 'editor'
    orchestrationDelete.disabled = requestPending || orchestrationBusy || !orchestration.id || orchestrationView !== 'editor'
    bind.disabled = requestPending || Boolean(activeRun) || Boolean(demo?.active)
    get('studio-request-send').disabled = requestPending || Boolean(demo?.active) || !selection || !draftClean
    requestAgent.disabled = !draftClean || !modelSelect.value
    get('studio-request-load-unknown').disabled = requestPending || !selection
    get('studio-request-check-unknown').disabled = requestPending || !selection || !draftClean || !unknownRequest.value
    for (const state of ['success', 'failure']) {
      get('studio-request-confirm-' + state).disabled = requestPending || !requestCheck || !selection || requestCheck.runId !== unknownRequest.value
    }
    get('studio-agent-check-model').disabled = requestPending || !modelSelect.value
    start.disabled = requestPending || Boolean(demo?.active) || Boolean(activeRun) || !goal.value.trim() ||
      (demoChat && !modelSelect.value)
    renderRunFooter()
  }

  function assistantSummary (snapshot) {
    const text = String(snapshot.result?.text || '').trim()
    if (text) return text.slice(0, 4000)
    if (snapshot.status === 'SUCCEEDED') return '运行完成。'
    return '运行未完成：' + (errors[snapshot.reason] || labels[snapshot.status] || snapshot.reason || '请查看运行日志。')
  }

  function commitFinishedRun () {
    if (!run || !finalStatuses.has(run.status) || run.runId === committedRunId) return
    committedRunId = run.runId
    const goal = String(run.goal || '').trim()
    if (goal) conversation.push({ role: 'user', text: goal })
    conversation.push({ role: 'assistant', text: assistantSummary(run) })
    if (conversation.length > 24) conversation.splice(0, conversation.length - 24)
  }

  function historyForRequest () {
    const history = []
    let total = 0
    const turns = conversation.filter(turn => !turn.recording)
    for (let index = turns.length - 1; index > 0 && history.length < 24; index--) {
      const user = turns[index - 1]
      const assistant = turns[index]
      if (user.role !== 'user' || assistant.role !== 'assistant') continue
      const question = user.text.slice(0, 4000)
      const answer = assistant.text.slice(0, 4000)
      if (total + question.length + answer.length > 24000) break
      history.unshift({ role: 'user', text: question }, { role: 'assistant', text: answer })
      total += question.length + answer.length
      index--
    }
    return history
  }

  function appendChatMessage (role, text, model, recording = false) {
    const message = document.createElement('div')
    message.className = 'studio-message studio-message-' + (role === 'assistant' ? 'agent' : 'user')
    if (role === 'assistant') {
      const avatar = document.createElement('span')
      avatar.className = 'studio-message-avatar'
      avatar.setAttribute('aria-hidden', 'true')
      const icon = document.createElement('i')
      icon.className = 'i carbon:bot'
      avatar.append(icon)
      message.append(avatar)
    }
    const label = document.createElement('span')
    label.className = role === 'assistant' ? 'studio-message-meta' : 'studio-message-role'
    const name = document.createElement('span')
    name.textContent = role === 'assistant' ? 'Studio Agent' : '你'
    label.append(name)
    if (role === 'assistant') {
      const state = document.createElement('span')
      state.className = 'studio-message-state'
      state.textContent = recording ? '录制' : '历史'
      label.append(state)
    }
    const bubble = document.createElement('div')
    bubble.className = 'studio-message-bubble'
    if (role === 'assistant' && model) bubble.append(renderMarkdown(text))
    else bubble.textContent = text
    if (role === 'assistant') {
      const content = document.createElement('div')
      content.className = 'studio-message-content'
      content.append(label, bubble)
      message.append(content)
    } else {
      message.append(label, bubble)
    }
    result.append(message)
    return bubble
  }

  function appendRecordingMessage (role, text, detail) {
    if (run && finalStatuses.has(run.status)) {
      commitFinishedRun()
      run = undefined
      sessionStorage.removeItem('studio-run-id')
    }
    conversation.push({ role, text, detail, recording: true })
    if (conversation.length > 24) conversation.shift()
    get('studio-chat-welcome').hidden = true
    const bubble = appendChatMessage(role, text, true, true)
    if (detail) bubble.append(detail)
    const thread = get('studio-chat-thread')
    thread.scrollTop = thread.scrollHeight
    return bubble
  }

  let autoResumeRunId = ''

  let pendingOrchestrationInput = null

  function showOrchestrationInput (event) {
    const needs = event?.needsInput
    if (!needs || !event.runId) return
    if (pendingOrchestrationInput?.id === needs.id) return
    pendingOrchestrationInput = { id: needs.id, runId: event.runId, stepId: needs.stepId }
    orchestrationInputQuestion.textContent = needs.question || 'AI 无法推断这个字段，请填写后继续。'
    orchestrationInputValue.type = /密码|password|token|secret/i.test(String(needs.question || '')) ? 'password' : 'text'
    orchestrationInputValue.value = ''
    orchestrationInputDialog.hidden = false
    orchestrationInputValue.focus()
  }

  function closeOrchestrationInput () {
    orchestrationInputDialog.hidden = true
    pendingOrchestrationInput = null
  }

  async function submitOrchestrationInput (cancel = false) {
    const pending = pendingOrchestrationInput
    if (!pending) return
    if (!cancel && !orchestrationInputValue.value.trim()) {
      orchestrationInputValue.focus()
      return
    }
    closeOrchestrationInput()
    try {
      await invoke('resume-orchestration', { runId: pending.runId, ...(cancel ? { cancel: true } : { value: orchestrationInputValue.value }) })
      if (run?.runId === pending.runId) refresh(pending.runId).catch(() => {})
    } catch (error) {
      status.textContent = errors[error.message] || error.message
    }
  }

  const toolGroupOpen = new Map()
  const orchestrationCardOpen = new Map()

  function renderToolGroup (bubble, steps, key, runId) {
    if (!steps.length) return
    const details = document.createElement('details')
    details.className = 'studio-tool-calls'
    const defaultOpen = steps.length <= 2
    details.open = toolGroupOpen.has(key) ? toolGroupOpen.get(key) : defaultOpen
    details.addEventListener('toggle', () => toolGroupOpen.set(key, details.open))
    const summary = document.createElement('summary')
    const label = document.createElement('span')
    label.textContent = '工具调用'
    const count = document.createElement('span')
    count.className = 'studio-tool-calls-count'
    count.textContent = String(steps.length)
    const running = steps.filter(step => step.status === 'RUNNING').length
    const failed = steps.filter(step => step.status === 'FAILED').length
    const state = document.createElement('span')
    state.className = 'studio-tool-calls-state'
    state.textContent = running ? '执行中' : failed ? failed + ' 个失败' : '完成'
    summary.append(label, count, state)
    const timeline = document.createElement('ol')
    timeline.className = 'studio-timeline'
    for (const step of steps) {
      const row = document.createElement('li')
      row.className = 'studio-agent-step'
      row.dataset.state = step.status
      row.dataset.action = step.action
      const marker = document.createElement('span')
      marker.className = 'studio-step-marker'
      marker.setAttribute('aria-hidden', 'true')
      const icon = document.createElement('i')
      icon.className = 'i ' + actionIcon(step.action)
      marker.append(icon)
      const body = document.createElement('div')
      body.className = 'studio-step-body'
      const name = document.createElement('span')
      name.className = 'studio-step-name'
      name.textContent = step.action
      const stepState = document.createElement('span')
      stepState.className = 'studio-step-state'
      stepState.textContent = stepLabels[step.status] || labels[step.status] || step.status
      const reason = step.result?.code
      if (reason) stepState.title = errors[reason] || reason
      body.append(name, stepState)
      row.append(marker, body)
      timeline.append(row)
    }
    details.append(summary, timeline)
    bubble.append(details)
  }

  function renderOrchestrationProgress (bubble, progress, runId) {
    const details = document.createElement('details')
    details.className = 'studio-orchestration-progress'
    const key = runId + ':' + progress.id
    details.open = orchestrationCardOpen.has(key) ? orchestrationCardOpen.get(key) : true
    details.addEventListener('toggle', () => orchestrationCardOpen.set(key, details.open))
    const summary = document.createElement('summary')
    const head = document.createElement('div')
    head.className = 'studio-orchestration-progress-head'
    const title = document.createElement('strong')
    title.textContent = '编排：' + progress.name
    const state = document.createElement('span')
    state.textContent = ({ RUNNING: '执行中', SUCCEEDED: '完成', FAILED: '失败', NEEDS_INPUT: '等待输入' })[progress.status] || progress.status
    head.append(title, state)
    summary.append(head)
    const list = document.createElement('ol')
    for (const step of progress.steps) {
      const row = document.createElement('li')
      row.dataset.state = step.status
      const marker = document.createElement('span')
      marker.className = 'studio-orchestration-progress-marker'
      marker.textContent = step.status === 'SUCCEEDED' ? '✓' : step.status === 'RUNNING' ? '▶' : step.status === 'FAILED' ? '×' : step.status === 'NEEDS_INPUT' ? '?' : '○'
      const label = document.createElement('span')
      label.textContent = step.index + '. ' + step.name
      const status = document.createElement('span')
      status.className = 'studio-orchestration-progress-state'
      status.textContent = step.status === 'SUCCEEDED' ? '完成' : step.status === 'RUNNING' ? '执行中' : step.status === 'FAILED' ? '失败' : step.status === 'NEEDS_INPUT' ? '等待输入' : '等待'
      if (step.artifact) {
        status.textContent += step.artifact.kind === 'documents'
          ? ' · 文档 ' + (step.artifact.count ?? 0) + ' 篇'
          : ' · 数据 ' + (step.artifact.count ?? 0) + ' 行'
      }
      row.append(marker, label, status)
      list.append(row)
    }
    details.append(summary, list)
    bubble.append(details)
  }

  function renderRunProgress (bubble, snapshot) {
    const steps = Array.isArray(snapshot.steps) ? snapshot.steps : []
    const orchestration = snapshot.orchestration
    if (!steps.length && !orchestration) return
    if (!orchestration) {
      renderToolGroup(bubble, steps, snapshot.runId + ':all', snapshot.runId)
      return
    }
    const after = Math.max(0, Math.min(Number.isSafeInteger(orchestration.afterSteps) ? orchestration.afterSteps : steps.length, steps.length))
    renderToolGroup(bubble, steps.slice(0, after), snapshot.runId + ':before:' + after, snapshot.runId)
    renderOrchestrationProgress(bubble, orchestration, snapshot.runId)
    renderToolGroup(bubble, steps.slice(after), snapshot.runId + ':after:' + after, snapshot.runId)
  }

  function render (snapshot) {
    if (snapshot.runId === run?.runId && snapshot.eventSeq < run.eventSeq) return
    run = snapshot
    if (snapshot.status !== 'WAITING_USER') autoResumeRunId = ''
    get('studio-network').hidden = !snapshot.networkEnabled
    status.dataset.state = snapshot.status
    panel.dataset.state = snapshot.status
    const needsResume = snapshot.status === 'WAITING_USER' && !snapshot.waiting
    if (needsResume && autoResumeRunId !== snapshot.runId) {
      autoResumeRunId = snapshot.runId
      setTimeout(() => {
        invoke('command-run', { runId: snapshot.runId, command: 'resume' })
          .then(next => { if (next) render(next) })
          .catch(error => { status.textContent = errors[error.message] || error.message })
      }, 0)
    }
    status.textContent = needsResume ? '正在跟随当前页面…' : (labels[snapshot.status] || snapshot.status)
    if (snapshot.skill) {
      status.textContent = snapshot.skill.id + ' · ' + snapshot.skill.version + ' · ' + (needsResume ? '等待继续' : (labels[snapshot.status] || snapshot.status))
      if (skillTrial?.runId === snapshot.runId && snapshot.status === 'SUCCEEDED') skillTrial.passed = true
    }
    if (errors[snapshot.reason]) status.textContent += ' · ' + errors[snapshot.reason]
    const note = get('studio-activity-note')
    const stepCount = snapshot.steps.length
    note.textContent = needsResume
      ? '等待继续'
      : snapshot.status === 'WAITING_USER'
        ? '等待确认'
        : snapshot.status === 'RUNNING'
          ? '处理中'
          : stepCount ? stepCount + ' 个步骤' : ''
    if (snapshot.context) {
      selection = snapshot.context
      showContext(selection)
    }
    get('studio-chat-welcome').hidden = true
    result.replaceChildren()
    const thread = get('studio-chat-thread')
    for (const turn of conversation) {
      const bubble = appendChatMessage(turn.role, turn.text, turn.recording || snapshot.model, turn.recording)
      if (turn.detail) bubble.append(turn.detail)
    }
    if (snapshot.goal) appendChatMessage('user', snapshot.goal, false)

    const agent = document.createElement('div')
    agent.className = 'studio-message studio-message-agent'
    const avatar = document.createElement('span')
    avatar.className = 'studio-message-avatar'
    avatar.setAttribute('aria-hidden', 'true')
    const avatarIcon = document.createElement('i')
    avatarIcon.className = 'i carbon:bot'
    avatar.append(avatarIcon)
    const messageContent = document.createElement('div')
    messageContent.className = 'studio-message-content'
    const meta = document.createElement('div')
    meta.className = 'studio-message-meta'
    const agentName = document.createElement('span')
    agentName.textContent = 'Studio Agent'
    const agentState = document.createElement('span')
    agentState.className = 'studio-message-state'
    agentState.dataset.state = snapshot.status
    agentState.textContent = needsResume ? '等待继续' : (labels[snapshot.status] || snapshot.status)
    meta.append(agentName, agentState)
    const bubble = document.createElement('div')
    bubble.className = 'studio-message-bubble'
    messageContent.append(meta, bubble)
    agent.append(avatar, messageContent)
    result.append(agent)

    const hasBody = Boolean(snapshot.plan?.length || stepCount || (snapshot.skill && snapshot.result) || snapshot.result?.text || snapshot.data)
    if (snapshot.status === 'FAILED' || snapshot.status === 'UNKNOWN' || snapshot.status === 'CANCELLED') {
      const error = document.createElement('div')
      error.className = 'studio-chat-error'
      const title = document.createElement('strong')
      title.textContent = labels[snapshot.status] || '运行未完成'
      const detail = document.createElement('p')
      detail.textContent = errors[snapshot.reason] ||
        (snapshot.status === 'CANCELLED' ? '这次运行已取消，可以修改目标后重新开始。' : '运行没有完成，请检查页面或模型设置后重试。')
      if (snapshot.reason === 'MODEL_BUDGET_EXCEEDED' && snapshot.maxTurns) {
        detail.textContent = '已达到本次任务的模型轮次上限（' + snapshot.maxTurns + ' 轮）。' +
          '请在设置 → 运行与网络把“单次任务模型轮次上限”设为 -1 后重试。'
      }
      error.append(title, detail)
      if (snapshot.reason === 'MODEL_BUDGET_EXCEEDED') {
        const settingsAction = document.createElement('button')
        settingsAction.className = 'studio-chat-error-action'
        settingsAction.textContent = '调整轮次上限'
        settingsAction.addEventListener('click', openRunSettings)
        error.append(settingsAction)
      } else if (snapshot.reason?.startsWith('MODEL_')) {
        const settingsAction = document.createElement('button')
        settingsAction.className = 'studio-chat-error-action'
        settingsAction.textContent = '打开模型设置'
        settingsAction.addEventListener('click', openModelSettings)
        error.append(settingsAction)
      } else if (snapshot.status === 'UNKNOWN' || snapshot.reason === 'RESULT_UNKNOWN' || snapshot.reason === 'ACTION_FAILED') {
        const logAction = document.createElement('button')
        logAction.className = 'studio-chat-error-action'
        logAction.textContent = '查看运行日志'
        logAction.addEventListener('click', () => {
          showSettings(true)
          logSettingsGroup.open = true
          logSettingsGroup.scrollIntoView({ block: 'start' })
          refreshLogInfo()
        })
        error.append(logAction)
      }
      bubble.append(error)
    } else if (snapshot.status === 'RUNNING' && !hasBody) {
      const typing = document.createElement('span')
      typing.className = 'studio-typing'
      typing.textContent = '正在处理'
      bubble.append(typing)
    } else if (snapshot.status === 'SUCCEEDED' && !hasBody) {
      const empty = document.createElement('p')
      empty.className = 'studio-chat-note'
      empty.textContent = '运行完成，但没有返回可显示的结果。'
      bubble.append(empty)
    }

    if (snapshot.plan?.length) {
      const plan = document.createElement('div')
      plan.className = 'studio-plan'
      const label = document.createElement('span')
      label.className = 'studio-plan-label'
      label.textContent = '下一步'
      const list = document.createElement('ol')
      list.className = 'studio-plan-list'
      for (const action of snapshot.plan) {
        const item = document.createElement('li')
        item.textContent = action
        list.append(item)
      }
      plan.append(label, list)
      bubble.append(plan)
    }
    if (snapshot.waiting) {
      const hint = document.createElement('p')
      hint.className = 'studio-chat-note'
      hint.textContent = '等待确认：' + snapshot.waiting.action + '，请在下方卡片确认。'
      bubble.append(hint)
    }
    renderRunProgress(bubble, snapshot)
    if (snapshot.skill && snapshot.result) {
      const output = document.createElement('pre')
      output.className = 'studio-code'
      output.textContent = JSON.stringify(snapshot.result, null, 2)
      bubble.append(output)
    } else if (snapshot.result?.text) {
      if (snapshot.model) {
        bubble.append(renderMarkdown(snapshot.result.text))
      } else {
        const text = document.createElement('p')
        text.className = 'studio-finding-text'
        text.textContent = snapshot.result.text
        bubble.append(text)
      }
    }
    const data = snapshot.data
    if (data) {
      const summary = document.createElement('p')
      summary.className = 'studio-data-summary'
      summary.textContent = [data.origin, data.source.kind, data.source.selector].filter(Boolean).join(' · ')
      bubble.append(summary)
      const wrap = document.createElement('div')
      wrap.className = 'studio-table-wrap'
      const table = document.createElement('table')
      table.className = 'studio-table'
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
      wrap.append(table)
      bubble.append(wrap)
      for (const issue of data.issues) {
        const detail = document.createElement('p')
        detail.className = 'studio-issue'
        detail.textContent = '第 ' + issue.row + ' 行 · ' + issue.field + ' · ' +
          (issue.code === 'REQUIRED' ? '缺少必填值' : '字段类型无效')
        bubble.append(detail)
      }
    }
    if (!bubble.childNodes.length) {
      const waitingNote = document.createElement('p')
      waitingNote.className = 'studio-chat-note'
      waitingNote.textContent = snapshot.waiting ? '等待你的确认。' : '正在等待运行结果。'
      bubble.append(waitingNote)
    }

    const waiting = get('studio-agent-waiting')
    const wasHidden = waiting.hidden
    waiting.replaceChildren()
    waiting.hidden = !snapshot.waiting
    if (snapshot.waiting) {
      const approval = snapshot.waiting
      waiting.dataset.kind = approval.kind || 'action'
      const head = document.createElement('div')
      head.className = 'studio-waiting-head'
      const icon = document.createElement('i')
      icon.className = 'i carbon:warning-alt'
      icon.setAttribute('aria-hidden', 'true')
      const eyebrow = document.createElement('span')
      eyebrow.className = 'studio-waiting-eyebrow'
      eyebrow.textContent = approval.kind === 'human' ? '需要你的输入' : '需要确认'
      head.append(icon, eyebrow)
      const detail = document.createElement('p')
      detail.textContent = approval.kind === 'human'
        ? approval.prompt
        : [approval.action, approval.origin, JSON.stringify(approval.summary || approval.args)].filter(Boolean).join(' · ')
      const actions = document.createElement('div')
      actions.className = 'studio-waiting-actions'
      const choices = approval.kind === 'human'
        ? [['accept-human', '继续'], ['reject-human', '拒绝']]
        : approval.kind === 'scheduled-action' ? [['takeover', '手动处理这个动作']] : [['confirm', '确认这个动作']]
      for (const [command, label] of choices) {
        const button = document.createElement('button')
        button.textContent = label
        button.addEventListener('click', () => request(async () => {
          render(await invoke('command-run', { runId: snapshot.runId, command, waitingRef: approval.id }))
        }))
        actions.append(button)
      }
      waiting.append(head, detail, actions)
      if (wasHidden) setTimeout(() => {
        if (!panel.hidden) waiting.scrollIntoView({ block: 'nearest' })
      }, 40)
    } else if (needsResume) {
      waiting.dataset.kind = 'resume'
      const head = document.createElement('div')
      head.className = 'studio-waiting-head'
      const icon = document.createElement('i')
      icon.className = 'i carbon:warning-alt'
      icon.setAttribute('aria-hidden', 'true')
      const eyebrow = document.createElement('span')
      eyebrow.className = 'studio-waiting-eyebrow'
      eyebrow.textContent = '需要继续'
      head.append(icon, eyebrow)
      const detail = document.createElement('p')
      detail.textContent = snapshot.reason === 'DOCUMENT_CHANGED'
        ? '页面已经变化。点击继续会重新检查任务页面。'
        : (errors[snapshot.reason] || '页面或会话已经变化。点击继续会重新检查任务页面。')
      const actions = document.createElement('div')
      actions.className = 'studio-waiting-actions'
      const button = document.createElement('button')
      button.textContent = '继续运行'
      button.addEventListener('click', () => request(async () => {
        render(await invoke('command-run', { runId: snapshot.runId, command: 'resume' }))
      }))
      actions.append(button)
      waiting.append(head, detail, actions)
      if (wasHidden) setTimeout(() => {
        if (!panel.hidden) waiting.scrollIntoView({ block: 'nearest' })
      }, 40)
    }
    updateButtons()
    if (!panel.hidden) {
      requestAnimationFrame(() => {
        thread.scrollTop = thread.scrollHeight
      })
    }
  }

  async function refresh (runId) {
    try {
      const snapshot = await ipc.invoke('workbench:get-run', { runId })
      if (snapshot.error || panel.hidden ||
        (run?.runId !== snapshot.runId && snapshot.runId !== sessionStorage.getItem('studio-run-id'))) return
      render(snapshot)
    } catch {
      status.textContent = '无法刷新这次运行。'
    }
  }

  async function request (work) {
    if (requestPending) return
    requestPending = true
    updateButtons()
    if (!settings.hidden) setSettingsStatus('')
    try {
      await work()
    } catch (error) {
      logUi('error', 'ui.request.failed', { code: error.message, settings: !settings.hidden })
      const message = errors[error.message] || 'Agent 无法完成这个请求。'
      status.textContent = message
      if (['INVALID_CONTEXT', 'CONTEXT_UNAVAILABLE', 'DOCUMENT_CHANGED'].includes(error.message)) setContextError(message)
      if (!settings.hidden) setSettingsStatus(message, 'error')
    } finally {
      requestPending = false
      updateButtons()
    }
  }

  async function invoke (name, payload) {
    const response = await ipc.invoke('workbench:' + name, payload)
    if (!response) return response
    if (response.error) throw new Error(response.error)
    return response
  }

  function recordingModelScope () {
    const model = modelSettings.get(modelSelect.value)
    return model && JSON.stringify([model.id, model.endpoint, model.protocol, model.model])
  }

  function showModelScope () {
    const model = modelSettings.get(modelSelect.value)
    if (demo?.analysisModel !== recordingModelScope()) demoChat = false
    get('studio-skill-share-run').checked = false
    get('studio-skill-model-consent').checked = false
    modelSelect.title = model ? model.endpoint : ''
    updateButtons()
  }

  function rememberModel (id) {
    preferredModel = id
    try { localStorage.setItem('studio-preferred-model', id) } catch { /* Preferences are optional. */ }
  }

  async function refreshModels (selectedId) {
    const models = await invoke('list-models', {})
    const previous = selectedId ?? preferredModel
    modelSettings.clear()
    modelSelect.replaceChildren(new Option('本地观察', ''))
    for (const model of models) {
      modelSettings.set(model.id, model)
      const option = new Option(model.model + ' · ' + (model.protocol === 'anthropic' ? 'Anthropic' : 'OpenAI 兼容'), model.id)
      option.disabled = !model.hasKey
      modelSelect.append(option)
    }
    modelSelect.value = previous === '' || modelSettings.get(previous)?.hasKey
      ? previous : models.findLast(model => model.hasKey)?.id ?? ''
    if (modelSelect.value) rememberModel(modelSelect.value)
    const list = get('studio-model-list')
    list.replaceChildren()
    if (!models.length) {
      const empty = document.createElement('p')
      empty.className = 'studio-model-empty'
      empty.textContent = '还没有保存的模型配置。'
      list.append(empty)
    } else {
      for (const model of models) {
        const item = document.createElement('div')
        item.className = 'studio-model-item'
        item.setAttribute('role', 'listitem')
        const copy = document.createElement('div')
        copy.className = 'studio-model-item-copy'
        const title = document.createElement('strong')
        title.textContent = model.model
        const meta = document.createElement('small')
        meta.textContent = [model.protocol === 'anthropic' ? 'Anthropic' : 'OpenAI 兼容', model.endpoint,
          model.hasKey ? '密钥已保存' : '未保存密钥'].join(' · ')
        copy.append(title, meta)
        const remove = document.createElement('button')
        remove.type = 'button'
        remove.className = 'studio-model-delete'
        remove.textContent = '删除'
        remove.addEventListener('click', () => request(async () => {
          if (!window.confirm('删除模型配置「' + model.model + '」？')) return
          const result = await invoke('delete-model', { id: model.id })
          await refreshModels()
          setSettingsStatus(result.deleted ? '模型配置已删除。' : '模型配置已不存在。', result.deleted ? 'success' : 'error')
        }))
        item.append(copy, remove)
        list.append(item)
      }
    }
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
    requestChoice.replaceChildren(new Option('新建草稿', ''))
    for (const draft of drafts) {
      requestDrafts.set(draft.id, draft)
      requestChoice.append(new Option(draft.title + ' · v' + draft.revision, draft.id))
    }
    requestChoice.value = requestDrafts.has(previous) ? previous : ''
    showDraft()
  }

  toggle.addEventListener('click', () => show(panel.hidden))
  get('studio-agent-close').addEventListener('click', () => show(false))
  settingsButton.addEventListener('click', () => showSettings(true))
  settingsBack.addEventListener('click', () => showSettings(false))
  promptsResetAll.addEventListener('click', () => {
    if (!window.confirm('把所有 LLM 提示词恢复默认？')) return
    promptsResetAll.disabled = true
    invoke('reset-all-prompts', {}).then(result => {
      renderPrompts(result.items || [])
      setSettingsStatus('已恢复全部默认提示词。', 'success')
    }).catch(error => setSettingsStatus(errors[error.message] || error.message, 'error'))
      .finally(() => { promptsResetAll.disabled = false })
  })
  orchestrationOpen.addEventListener('click', () => showOrchestration(true))
  orchestrationBack.addEventListener('click', () => showOrchestration(false))
  captureTabChat.addEventListener('click', () => setCaptureView('chat'))
  captureTabResult.addEventListener('click', () => setCaptureView('result'))
  captureBack.addEventListener('click', () => { closeCapturePanel().catch(error => setCaptureStatus(errors[error.message] || error.message, 'error')) })
  captureToggleDetail.addEventListener('click', toggleCaptureDetail)
  captureStart.addEventListener('click', () => { startOrchestrationCapture().catch(error => setCaptureStatus(errors[error.message] || error.message, 'error')) })
  captureStop.addEventListener('click', () => { stopOrchestrationCapture().catch(() => {}) })
  captureDiscard.addEventListener('click', () => { discardOrchestrationCapture().catch(error => setCaptureStatus(errors[error.message] || error.message, 'error')) })
  captureSearch.addEventListener('input', () => renderCaptureRequests())
  captureTypeFilter.addEventListener('change', () => renderCaptureRequests())
  captureStatusFilter.addEventListener('change', () => renderCaptureRequests())
  captureSelectAll.addEventListener('click', () => {
    for (const request of captureItems) captureSelectedSet.add(request.id)
    renderCaptureRequests()
  })
  captureSelectNone.addEventListener('click', () => {
    captureSelectedSet.clear()
    renderCaptureRequests()
  })
  captureAnalyze.addEventListener('click', () => { runCaptureAnalysis().catch(error => setCaptureStatus(errors[error.message] || error.message, 'error')) })
  captureTestRun.addEventListener('click', () => { runCaptureTest().catch(error => setCaptureStatus(errors[error.message] || error.message, 'error')) })
  captureTestStop.addEventListener('click', () => {
    if (!selection || !captureId || !captureTestRunning) return
    captureTestStop.disabled = true
    invoke('cancel-test-orchestration', { contextRef: selection.contextRef, captureId }).catch(error => {
      captureTestError = error.message || 'ACTION_FAILED'
      showCaptureTestResult('执行状态：失败\n错误：' + (errors[error.message] || error.message))
    })
  })
  captureTestRepair.addEventListener('click', () => repairCaptureTest())
  captureApply.addEventListener('click', applyCaptureJs)
  if (captureChat && captureChatResize) {
    captureChatResize.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return
      event.preventDefault()
      captureChatResize.focus()
      captureChatDrag = { pointerId: event.pointerId, startY: event.clientY, startHeight: captureChat.getBoundingClientRect().height }
      captureChatResize.setPointerCapture(event.pointerId)
    })
    captureChatResize.addEventListener('pointermove', event => {
      if (!captureChatDrag || !captureChatResize.hasPointerCapture(captureChatDrag.pointerId)) return
      applyCaptureChatHeight(captureChatDrag.startHeight + (captureChatDrag.startY - event.clientY))
    })
    const finishCaptureChatDrag = () => {
      if (!captureChatDrag) return
      captureChatDrag = null
      applyCaptureChatHeight(captureChat.getBoundingClientRect().height, true)
    }
    captureChatResize.addEventListener('pointerup', finishCaptureChatDrag)
    captureChatResize.addEventListener('pointercancel', finishCaptureChatDrag)
    captureChatResize.addEventListener('lostpointercapture', finishCaptureChatDrag)
    captureChatResize.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const current = captureChat.getBoundingClientRect().height
      if (event.key === 'ArrowUp') applyCaptureChatHeight(current + 24, true)
      else if (event.key === 'ArrowDown') applyCaptureChatHeight(current - 24, true)
      else if (event.key === 'Home') applyCaptureChatHeight(captureChatMinHeight, true)
      else applyCaptureChatHeight(captureChatMaxHeight(), true)
    })
  }
  orchestrationNew.addEventListener('click', () => newOrchestration())
  orchestrationToList.addEventListener('click', () => showOrchestrationListView())
  orchestrationAdd.addEventListener('click', addOrchestrationStep)
  orchestrationSave.addEventListener('click', () => request(saveOrchestration))
  orchestrationRun.addEventListener('click', () => runOrchestration())
  orchestrationDryRun.addEventListener('click', () => dryRunOrchestration(orchestration).catch(error => setOrchestrationStatus(errors[error.message] || error.message, 'error')))
  orchestrationRetry.addEventListener('click', () => {
    const failure = lastOrchestrationFailure
    if (!failure || orchestrationRunning) return
    const detail = failure.stepKind === 'request'
      ? '失败步骤是接口请求，可能已产生写操作或结果未知，确认页面状态后重试。'
      : '将只重新执行失败步骤及其后的步骤，已成功步骤不会重复。'
    if (!window.confirm('从失败步骤重试？' + detail)) return
    runOrchestration(orchestration, { stepId: failure.stepId, inputValues: failure.inputValues })
      .catch(error => setOrchestrationStatus(errors[error.message] || error.message, 'error'))
  })
  orchestrationInputConfirm.addEventListener('click', () => submitOrchestrationInput())
  orchestrationInputCancel.addEventListener('click', () => submitOrchestrationInput(true))
  orchestrationInputValue.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); submitOrchestrationInput() }
    else if (event.key === 'Escape') { event.preventDefault(); submitOrchestrationInput(true) }
  })
  orchestrationDelete.addEventListener('click', () => request(deleteCurrentOrchestration))
  orchestrationName.addEventListener('input', () => { orchestration.name = orchestrationName.value })
  modelSettingsButton.addEventListener('click', openModelSettings)
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      if (!orchestrationPanel.hidden) showOrchestration(false)
      else if (!settings.hidden) showSettings(false)
      else show(false)
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && settings.hidden && !start.disabled) {
      event.preventDefault()
      start.click()
    }
  })
  window.addEventListener('resize', resizePanel)
  window.addEventListener('resize', syncCaptureChatHeight)
  function updateGoalCount () {
    get('studio-goal-count').textContent = goal.value.length + ' / 2000'
  }
  goal.addEventListener('input', () => {
    updateGoalCount()
    updateButtons()
  })
  for (const input of [fullAccessInput, fullAccessSetting]) {
    input.addEventListener('change', () => setFullAccess(input.checked))
  }
  try { setFullAccess(localStorage.getItem('studio-full-access') === '1', false) } catch { setFullAccess(false, false) }
  try {
    const savedTurnLimit = localStorage.getItem('studio-model-turn-limit')
    if (savedTurnLimit !== null) setModelTurnLimit(savedTurnLimit, false)
  } catch { setModelTurnLimit(12, false) }
  turnLimitInput.addEventListener('change', () => setModelTurnLimit(turnLimitInput.value))
  try {
    const savedContextBudget = localStorage.getItem('studio-model-context-budget')
    if (savedContextBudget !== null) setContextBudget(savedContextBudget, false)
  } catch { setContextBudget(40000, false) }
  contextBudgetInput.addEventListener('change', () => setContextBudget(contextBudgetInput.value))
  try {
    const savedEvidenceThreshold = localStorage.getItem('studio-evidence-threshold')
    if (savedEvidenceThreshold !== null) setEvidenceThreshold(savedEvidenceThreshold, false)
  } catch { setEvidenceThreshold(512, false) }
  evidenceThresholdInput.addEventListener('change', () => setEvidenceThreshold(evidenceThresholdInput.value))
  const savedLogLevel = (() => { try { return localStorage.getItem('studio-log-level') } catch { return null } })()
  if (['debug', 'info', 'warn', 'error'].includes(savedLogLevel)) {
    get('studio-log-level').value = savedLogLevel
    ipc.invoke('workbench:set-log-level', { level: savedLogLevel }).catch(() => {})
  }
  logSettingsGroup.addEventListener('toggle', () => { if (logSettingsGroup.open) refreshLogInfo() })
  get('studio-refresh-log').addEventListener('click', () => request(refreshLogInfo))
  get('studio-open-log-directory').addEventListener('click', () => request(async () => {
    await invoke('open-log-directory', {})
    await refreshLogInfo()
  }))
  get('studio-log-level').addEventListener('change', () => request(async () => {
    const level = get('studio-log-level').value
    await invoke('set-log-level', { level })
    try { localStorage.setItem('studio-log-level', level) } catch { /* Local storage can be unavailable. */ }
    await refreshLogInfo()
  }))
  for (const suggestion of panel.querySelectorAll('[data-studio-goal]')) {
    suggestion.addEventListener('click', () => {
      goal.value = suggestion.dataset.studioGoal
      goal.dispatchEvent(new Event('input'))
      goal.focus()
    })
  }
  updateGoalCount()
  const protocolSelect = get('studio-agent-protocol')
  function updateEndpointPlaceholder () {
    get('studio-agent-endpoint').placeholder = protocolSelect.value === 'anthropic'
      ? 'https://api.deepseek.com/anthropic'
      : 'https://api.openai.com/v1'
  }
  protocolSelect.addEventListener('change', updateEndpointPlaceholder)
  updateEndpointPlaceholder()
  modelSelect.addEventListener('change', () => {
    rememberModel(modelSelect.value)
    showModelScope()
    updateCaptureButtons()
  })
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
    get('studio-request-result').textContent = '已保存修订 ' + saved.revision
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
    if (!records.length) get('studio-request-result').textContent = '此站点没有未决请求'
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
      get('studio-request-result').textContent = outcome === 'SUCCEEDED' ? '已记录成功' : '已记录失败'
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
    status.textContent = '模型已保存'
    setSettingsStatus('模型已保存。', 'success')
  }))
  get('studio-agent-check-model').addEventListener('click', () => request(async () => {
    await invoke('check-model', { id: modelSelect.value })
    status.textContent = '模型连接已验证'
    setSettingsStatus('模型连接已验证。', 'success')
  }))
  const demoStart = get('studio-demo-start')
  const demoStop = get('studio-demo-stop')
  const demoAnalyze = get('studio-demo-analyze')
  const demoReplay = get('studio-demo-replay')
  const demoReplayStop = get('studio-demo-replay-stop')
  const openWorkflow = get('studio-open-workflow')
  let replaying = false
  const demoChatExit = get('studio-demo-chat-exit')
  const demoIncludeStatic = get('studio-demo-include-static')
  const legacyRecordingToggle = get('studio-legacy-recording')
  let legacyRecordingEnabled = false
  try { legacyRecordingEnabled = localStorage.getItem('studio-legacy-recording') === 'true' } catch { /* Preferences are optional. */ }
  const applyLegacyRecordingEntry = () => {
    legacyRecordingToggle.checked = legacyRecordingEnabled
    for (const element of document.querySelectorAll('.studio-recording-controls, #studio-demo-settings')) element.hidden = !legacyRecordingEnabled
  }
  legacyRecordingToggle.addEventListener('change', () => {
    legacyRecordingEnabled = legacyRecordingToggle.checked
    try { localStorage.setItem('studio-legacy-recording', String(legacyRecordingEnabled)) } catch { /* Preferences are optional. */ }
    applyLegacyRecordingEntry()
  })
  applyLegacyRecordingEntry()
  get('studio-legacy-export').addEventListener('click', async () => {
    const status = get('studio-legacy-status')
    try {
      const data = await invoke('export-legacy-data', {})
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2))
      status.textContent = '已复制旧数据：' + data.drafts.length + ' 份草稿、' + data.published.length + ' 份已发布 Skill。'
    } catch (error) { status.textContent = errors[error.message] || error.message }
  })
  try { demoIncludeStatic.checked = localStorage.getItem('studio-demo-include-static') === 'true' } catch { /* Preferences are optional. */ }
  demoIncludeStatic.addEventListener('change', () => {
    try { localStorage.setItem('studio-demo-include-static', String(demoIncludeStatic.checked)) } catch { /* Preferences are optional. */ }
  })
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
    return at === null ? '没有下一次运行' : new Intl.DateTimeFormat([], { dateStyle: 'medium', timeStyle: 'medium', timeZone }).format(at) + ' · ' + timeZone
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
      summary.textContent = `${item.name} · ${item.skill.version} · ${item.active ? formatScheduleDate(item.nextAt, item.timeZone) : '已停用'}`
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
        itemView.textContent = formatScheduleDate(trigger.at, item.timeZone) + ' · ' + (trigger.runId ? '打开运行' : errors[trigger.reason] || trigger.reason)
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
    scheduleResult.textContent = '已保存调度 ' + saved.name + ' · ' + formatScheduleDate(saved.nextAt, saved.timeZone)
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
    skillPicker.replaceChildren(new Option('选择版本', ''))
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
    skillDraftPicker.replaceChildren(new Option('选择草稿', ''))
    for (const draft of drafts) skillDraftPicker.append(new Option(draft.name + ' · ' + draft.version, draft.id))
    if (drafts.some(draft => draft.id === current)) skillDraftPicker.value = current
    updateButtons()
  }
  function displaySkillRun (snapshot) {
    sessionStorage.setItem('studio-run-id', snapshot.runId)
    render(snapshot)
  }
  function updateSkillButtons () {
    const activeRun = run && !finalStatuses.has(run.status)
    demoStart.hidden = Boolean(demo?.active)
    demoStop.hidden = !demo?.active
    demoAnalyze.hidden = !demo || demo.active || demoChat
    demoReplay.hidden = !demo?.replayAvailable || Boolean(demo?.active)
    demoReplay.disabled = requestPending || Boolean(activeRun)
    demoReplayStop.hidden = !replaying
    openWorkflow.disabled = requestPending || Boolean(activeRun) || Boolean(demo?.active)
    demoChatExit.hidden = !demoChat
    demoStart.disabled = requestPending || !selection || Boolean(demo?.active) || Boolean(activeRun)
    demoStop.disabled = requestPending || !demo?.active
    demoIncludeStatic.disabled = requestPending || Boolean(demo?.active)
    demoAnalyze.disabled = requestPending || !demo || demo.active || Boolean(activeRun) || !modelSelect.value
    demoAnalyze.title = modelSelect.value ? '使用所选模型分析脱敏录制' : '请先配置可用模型'
    skillDraftButton.disabled = requestPending || !demo || demo.active || !modelSelect.value
    skillShareRun.disabled = requestPending || !selection || run?.status !== 'SUCCEEDED' || !modelSelect.value
    skillFromRun.disabled = skillShareRun.disabled || !skillShareRun.checked
    skillSave.disabled = requestPending || !skillText.value.trim()
    const ready = !requestPending && Boolean(selection) && !demo?.active
    skillPublish.disabled = !ready || !skillDraft
    skillLoad.disabled = requestPending || !skillDraftPicker.value
    skillExport.disabled = requestPending || !skillDraft
    graphButton.disabled = requestPending || !skillText.value.trim()
    skillPublish.textContent = skillTrial?.passed ? '发布已验证版本' : '运行只读测试并发布'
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
    skillResult.textContent = '草稿已保存，步骤尚未验证。'
  }
  const recordingActionLabels = {
    'browser.click': '点击',
    'browser.fill': '填充',
    'browser.submit': '提交',
    'browser.navigate': '导航'
  }

  function recordingStep (id, step) {
    const item = document.createElement('li')
    const details = document.createElement('details')
    details.className = 'studio-disclosure studio-recording-step'
    const summary = document.createElement('summary')
    const action = document.createElement('span')
    action.className = 'studio-recording-action'
    action.textContent = recordingActionLabels[step.action] || step.action
    const target = document.createElement('strong')
    target.textContent = step.action === 'browser.navigate' ? step.url : step.name || step.selector || '未识别控件'
    summary.append(action, target)
    const states = [step.inputState === 'local' && '值已保留', step.inputState === 'missing' && '缺少输入值',
      step.action !== 'browser.navigate' && !step.selector && '缺少定位', step.requests.length && `${step.requests.length} 条候选请求`].filter(Boolean)
    if (states.length) {
      const state = document.createElement('span')
      state.className = 'studio-recording-state'
      state.textContent = states.join(' · ')
      summary.append(state)
    }
    details.append(summary)

    const metadata = document.createElement('dl')
    const snapshots = [step.beforeId && '操作前', step.afterId && '操作后'].filter(Boolean)
    for (const [label, value] of [
      ['页面', step.url],
      ['回放路由', step.route],
      ['CSS 选择器', step.selector],
      ['备用选择器', step.alternateSelector],
      ['激活选择器', step.activationSelector],
      ['控件', [step.tag, step.inputType, step.role].filter(Boolean).join(' · ')],
      ['页面快照', snapshots.join('、')]
    ]) {
      if (!value) continue
      const key = document.createElement('dt')
      key.textContent = label
      const entry = document.createElement('dd')
      entry.textContent = value
      metadata.append(key, entry)
    }
    details.append(metadata)
    if (step.inputState === 'local') {
      const reveal = document.createElement('button')
      reveal.type = 'button'
      const value = document.createElement('pre')
      value.className = 'studio-code studio-recording-value'
      const hideInput = () => {
        value.hidden = true
        value.textContent = ''
        reveal.textContent = '查看本地输入'
        reveal.setAttribute('aria-expanded', 'false')
      }
      hideInput()
      details.addEventListener('toggle', () => { if (!details.open) hideInput() })
      reveal.addEventListener('click', async () => {
        if (!value.hidden) return hideInput()
        reveal.disabled = true
        try {
          const input = await invoke('read-recording-input', { id, actionId: step.id })
          if (!details.open) return
          value.textContent = input.value === '' ? '（空值）' : input.value
          value.hidden = false
          reveal.textContent = '收起输入值'
          reveal.setAttribute('aria-expanded', 'true')
        } catch {
          if (details.open) reveal.textContent = '本地输入已不可用'
        } finally {
          reveal.disabled = false
        }
      })
      details.append(reveal, value)
    }
    if (step.requests.length) {
      const heading = document.createElement('p')
      heading.textContent = '候选请求'
      const requests = document.createElement('ul')
      requests.className = 'studio-recording-requests'
      for (const request of step.requests) {
        const row = document.createElement('li')
        row.textContent = [request.method, request.status, request.url].filter(Boolean).join(' · ')
        requests.append(row)
      }
      details.append(heading, requests)
    }
    item.append(details)
    return item
  }

  function recordingCard (evidence) {
    const card = document.createElement('div')
    card.className = 'studio-recording-card'
    const heading = document.createElement('p')
    heading.className = 'studio-recording-heading'
    heading.textContent = '操作流程'
    card.append(heading)
    if (evidence.timeline.length) {
      const steps = document.createElement('ol')
      steps.className = 'studio-recording-steps'
      for (const step of evidence.timeline) steps.append(recordingStep(evidence.id, step))
      card.append(steps)
    } else {
      const empty = document.createElement('p')
      empty.className = 'studio-note'
      empty.textContent = '本次没有捕获可展示的操作步骤。'
      card.append(empty)
    }
    const details = document.createElement('details')
    details.className = 'studio-disclosure'
    const label = document.createElement('summary')
    label.textContent = '原始录制证据 · JSON'
    const metadata = document.createElement('pre')
    metadata.className = 'studio-code'
    get('studio-demo-evidence')?.removeAttribute('id')
    metadata.id = 'studio-demo-evidence'
    metadata.textContent = JSON.stringify(evidence, null, 2)
    details.append(label, metadata)
    card.append(details)
    const flow = evidence.flow
    if (!flow) return card
    const demoFlowDetails = document.createElement('details')
    demoFlowDetails.className = 'studio-disclosure'
    get('studio-demo-flow-details')?.removeAttribute('id')
    demoFlowDetails.id = 'studio-demo-flow-details'
    const flowLabel = document.createElement('summary')
    flowLabel.textContent = '请求流与 curl · ' + flow.steps.length + ' 步'
    const demoFlowCurl = document.createElement('pre')
    demoFlowCurl.className = 'studio-code'
    get('studio-demo-flow-curl')?.removeAttribute('id')
    demoFlowCurl.id = 'studio-demo-flow-curl'
    demoFlowCurl.textContent = flow.curl || ''
    const demoFlowParameters = document.createElement('div')
    demoFlowParameters.className = 'studio-flow-parameters'
    const source = { query: '查询参数', header: '请求头', body: '请求体' }
    const kind = { static: '静态', dynamic: '动态', session: '会话', secret: '敏感' }
    for (const parameter of flow.parameters) {
      const row = document.createElement('p')
      row.className = 'studio-flow-param'
      row.textContent = parameter.name + ' · ' + (source[parameter.source] || parameter.source) + ' · ' +
        (kind[parameter.kind] || parameter.kind) + ' · ' + parameter.type + (parameter.required ? ' · 必填' : '')
      demoFlowParameters.append(row)
    }
    if (!flow.parameters.length) {
      const empty = document.createElement('p')
      empty.className = 'studio-note'
      empty.textContent = '没有识别到需要外部提供的参数。'
      demoFlowParameters.append(empty)
    }
    demoFlowDetails.append(flowLabel, demoFlowCurl, demoFlowParameters)
    card.append(demoFlowDetails)
    return card
  }
  get('studio-demo-settings').addEventListener('click', () => {
    showSettings(true, false)
    const group = get('studio-settings-skill')
    group.open = true
    group.querySelector('summary').focus()
  })
  demoStart.addEventListener('click', () => request(async () => {
    if (!selection) return
    demo = await invoke('start-demo', { contextRef: selection.contextRef, authorized: true, includeStaticResources: demoIncludeStatic.checked })
    for (const details of document.querySelectorAll('.studio-recording-step:has(.studio-recording-value)')) details.open = false
    demoChat = false
    appendRecordingMessage('assistant', '正在录制 ' + demo.origin + '。操作完成后点击「停止录制」。')
    status.textContent = '正在录制'
  }))
  demoStop.addEventListener('click', () => request(async () => {
    if (!demo?.active) return
    const evidence = await invoke('stop-demo', { id: demo.id })
    demo = { id: demo.id, active: false, replayAvailable: evidence.replayAvailable, timeline: evidence.timeline }
    const { requestCount, actionCount, excludedStaticRequests } = evidence.evidence
    const filtered = excludedStaticRequests ? '已过滤 ' + excludedStaticRequests + ' 条静态资源请求。' : ''
    appendRecordingMessage('assistant', '录制已停止。已捕获 ' + requestCount + ' 条请求、' + actionCount + ' 个操作。' + filtered, recordingCard(evidence))
    status.textContent = '录制已停止'
  }))
  async function playRecording (command, payload) {
    replaying = true
    updateButtons()
    status.textContent = '正在回放'
    try {
      const outcome = await invoke(command, { ...payload, authorized: true })
      const done = outcome.status === 'SUCCEEDED'
      const reason = errors[outcome.code] || outcome.code || '请核对当前业务页面。'
      const failed = demo?.id === payload.id && demo.timeline?.find(step => step.id === outcome.stepId)
      const stepNumber = failed ? `第 ${demo.timeline.indexOf(failed) + 1} 步` : outcome.stepId
      const failedStep = failed ? `${stepNumber}「${recordingActionLabels[failed.action] || failed.action}${failed.name ? ' ' + failed.name : ''}」` : stepNumber
      const phase = { locate: '定位', confirm: '复核目标', dispatch: '执行操作', verify: '核验结果' }[outcome.phase]
      const message = done ? `回放完成，已执行 ${outcome.completed} 个步骤。`
        : `${failedStep ? `${failedStep}${phase ? `在${phase}时` : ''}失败。` : ''}${reason} 已完成 ${outcome.completed} 个步骤。`
      appendRecordingMessage('assistant', message)
      status.textContent = done ? '回放完成' : '回放已停止'
    } finally {
      replaying = false
    }
  }
  demoReplay.addEventListener('click', () => request(() => playRecording('replay-demo', { id: demo.id })))
  demoReplayStop.addEventListener('click', () => {
    invoke('cancel-replay', {}).catch(() => {})
  })
  function workflowCard (id, workflow, imported = false) {
    const container = document.createElement('div')
    const preview = document.createElement('details')
    const title = document.createElement('summary')
    title.textContent = '录制脚本 JS'
    const source = document.createElement('pre')
    source.className = 'studio-code'
    source.textContent = workflow.source
    preview.append(title, source)
    container.append(preview)
    for (const warning of workflow.warnings) {
      const note = document.createElement('p')
      note.className = 'studio-note'
      note.textContent = warning
      container.append(note)
    }
    const fields = new Map()
    for (const inputName of workflow.inputs) {
      const label = document.createElement('label')
      label.textContent = inputName
      const field = document.createElement('input')
      field.type = 'text'
      field.autocomplete = 'off'
      label.append(field)
      fields.set(inputName, field)
      container.append(label)
    }
    const controls = document.createElement('div')
    controls.className = 'studio-button-row'
    const execute = document.createElement('button')
    execute.type = 'button'
    execute.textContent = '运行 JS'
    execute.disabled = workflow.blocked
    execute.addEventListener('click', () => request(async () => {
      const values = Object.fromEntries([...fields].filter(([, field]) => field.value || imported)
        .map(([inputName, field]) => [inputName, field.value]))
      await playRecording('run-recording-js', { id, values })
    }))
    controls.append(execute)
    if (!imported) {
      const save = document.createElement('button')
      save.type = 'button'
      save.textContent = '保存 JS'
      save.addEventListener('click', () => request(async () => {
        if ((await invoke('save-recording-js', { id })).saved) status.textContent = 'JS 已保存'
      }))
      controls.append(save)
    }
    container.append(controls)
    return container
  }
  openWorkflow.addEventListener('click', () => request(async () => {
    const saved = await invoke('open-recording-js', {})
    if (saved.opened) appendRecordingMessage('assistant', '已打开录制脚本。', workflowCard(saved.id, saved.workflow, true))
  }))
  skillDraftButton.addEventListener('click', () => request(async () => {
    if (!demo || demo.active || !modelSelect.value) return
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
    graphButton.textContent = '打开图编辑器'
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
    graphButton.textContent = '关闭图编辑器'
  }))
  demoChatExit.addEventListener('click', () => {
    demoChat = false
    updateButtons()
    goal.focus()
  })
  async function askRecording (followUp) {
    if (!demo || demo.active || !modelSelect.value) return
    const question = goal.value.trim()
    if (followUp && !question) return
    appendRecordingMessage('user', question || '分析这次录制')
    const pending = appendChatMessage('assistant', '正在读取录制证据…', true, true).closest('.studio-message')
    status.textContent = '正在分析录制'
    const modelScope = recordingModelScope()
    try {
      const result = await invoke('analyze-demo', { id: demo.id, modelId: modelSelect.value, authorized: true,
        ...(question && { question }), ...(followUp && { followUp }) })
      demo.analysisModel = modelScope
      demoChat = Boolean(modelScope) && modelScope === recordingModelScope()
      if (goal.value.trim() === question) goal.value = ''
      updateGoalCount()
      const demoAnalysis = document.createElement('div')
      get('studio-demo-analysis')?.removeAttribute('id')
      demoAnalysis.id = 'studio-demo-analysis'
      demoAnalysis.className = 'studio-demo-analysis'
      const analysis = result.analysis
      const summary = document.createElement('p')
      summary.className = 'studio-note'
      const gap = {
        'no-network-evidence': '没有录到网络请求。',
        'network-details-missing': '模型未读取请求详情。',
        'report-missing': '没有通过校验的请求依赖草稿。'
      }[analysis.gap]
      summary.textContent = (gap ? '分析未完成。' + gap + ' ' : '') +
        '模型 ' + analysis.rounds + ' 轮，工具 ' + analysis.toolCalls + ' 次，已读取 ' + analysis.requestReads + ' 条请求的详情。'
      demoAnalysis.append(summary)
      if (result.report) {
        const details = document.createElement('details')
        details.className = 'studio-disclosure'
        const label = document.createElement('summary')
        label.textContent = '请求依赖草稿（待验证）'
        const graph = document.createElement('pre')
        graph.className = 'studio-code'
        graph.textContent = JSON.stringify(result.report, null, 2)
        details.append(label, graph)
        demoAnalysis.append(details)
      }
      if (result.workflow) demoAnalysis.append(workflowCard(demo.id, result.workflow))
      appendRecordingMessage('assistant', result.text, demoAnalysis)
      status.textContent = analysis.state === 'complete' ? '录制分析完成' : '录制分析未完成'
      if (!panel.hidden && settings.hidden) goal.focus()
    } catch (error) {
      appendRecordingMessage('assistant', '分析没有完成。' + (errors[error.message] || error.message))
      throw error
    } finally {
      pending.remove()
    }
  }
  demoAnalyze.addEventListener('click', () => request(() => askRecording(false)))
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
    skillResult.textContent = '已发布 ' + published.id + ' · ' + published.version + '\n' + JSON.stringify(published.testEvidence, null, 2)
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
    skillHistoryResult.textContent = history.length ? JSON.stringify(history, null, 2) : '此站点与配置下没有 Skill 运行记录。'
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
    const wrap = document.createElement('div')
    wrap.className = 'studio-table-wrap'
    const table = document.createElement('table')
    table.className = 'studio-table'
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
    wrap.append(table)
    crawlResult.append(wrap)
    for (const issue of issues.slice(0, 25)) {
      const item = document.createElement('p')
      item.className = 'studio-issue'
      item.textContent = [issue.page && '第 ' + issue.page + ' 页', '第 ' + issue.row + ' 行', issue.field, issue.code].filter(Boolean).join(' · ')
      crawlResult.append(item)
    }
  }
  function renderDatasetList (datasets) {
    const manager = get('studio-dataset-manager')
    manager.replaceChildren()
    if (!datasets.length) {
      const empty = document.createElement('div')
      empty.className = 'studio-dataset-empty'
      empty.textContent = '还没有数据集。执行一次采集后点击“刷新数据集”。'
      manager.append(empty)
      return
    }
    for (const item of datasets) {
      const card = document.createElement('div')
      card.className = 'studio-dataset-card' + (datasetPicker.value === item.id ? ' selected' : '')
      const info = document.createElement('div')
      info.className = 'studio-dataset-info'
      const title = document.createElement('div')
      title.className = 'studio-dataset-title'
      const fields = Array.isArray(item.rules?.fields) ? item.rules.fields.map(field => field.name).filter(Boolean) : []
      const baseName = item.name || '数据集'
      title.textContent = baseName + (fields.length ? ' · ' + fields.join('、') : '')
      const meta = document.createElement('div')
      meta.className = 'studio-dataset-meta'
      const status = item.active ? '采集中' : (datasetLabels[item.status] || item.status)
      meta.textContent = status + ' · ' + item.pages + ' 页 · ' + item.count + ' 行' +
        (item.duplicates ? ' · ' + item.duplicates + ' 个重复' : '') +
        (item.issueCount ? ' · ' + item.issueCount + ' 个问题' : '') +
        (item.createdAt ? ' · ' + formatOrchestrationTime(item.createdAt) : '') +
        ' · ID ' + item.id.slice(0, 8)
      info.append(title, meta)
      const actions = document.createElement('div')
      actions.className = 'studio-dataset-actions'
      const view = document.createElement('button')
      view.type = 'button'
      view.className = 'studio-button studio-button-secondary studio-button-small'
      view.textContent = datasetPicker.value === item.id ? '已查看' : '查看'
      view.disabled = datasetPicker.value === item.id
      view.addEventListener('click', () => request(async () => {
        datasetPicker.value = item.id
        datasetOffset = 0
        dataset = undefined
        await readDataset()
        await refreshDatasets(item.id)
      }))
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'studio-button studio-button-danger studio-button-small'
      remove.textContent = '删除'
      remove.disabled = item.active
      remove.title = item.active ? '采集中的数据集不能删除' : '删除这个数据集'
      remove.addEventListener('click', () => request(async () => {
        if (!selection) return
        if (!window.confirm('删除数据集 ' + item.id.slice(0, 8) + '（' + item.count + ' 行）？删除后无法恢复。')) return
        await invoke('delete-dataset', { contextRef: selection.contextRef, id: item.id })
        if (datasetPicker.value === item.id) {
          datasetPicker.value = ''
          dataset = undefined
          datasetOffset = 0
          clearTimeout(datasetTimer)
          crawlStatus.textContent = ''
          crawlResult.replaceChildren()
          exportJob = undefined
          exportStatus.textContent = ''
        }
        await refreshDatasets()
        updateButtons()
      }))
      actions.append(view, remove)
      card.append(info, actions)
      manager.append(card)
    }
  }
  async function refreshDatasets (selectedId) {
    const contextRef = selection?.contextRef
    if (!contextRef) return
    const datasets = await invoke('list-datasets', { contextRef })
    if (selection?.contextRef !== contextRef) return
    const previous = selectedId || datasetPicker.value
    datasetPicker.replaceChildren(new Option('选择数据集', ''))
    for (const item of datasets) datasetPicker.append(new Option(`${item.name || '未命名数据集'} · ${datasetLabels[item.status] || item.status} · ${item.count} 行 · ${item.id.slice(0, 8)}`, item.id))
    datasetPicker.value = datasets.some(item => item.id === previous) ? previous : ''
    renderDatasetList(datasets)
  }
  async function readDataset () {
    clearTimeout(datasetTimer)
    const contextRef = selection?.contextRef
    const id = datasetPicker.value
    if (!contextRef) return
    if (!id) {
      dataset = undefined
      datasetOffset = 0
      crawlStatus.textContent = ''
      crawlResult.replaceChildren()
      updateButtons()
      return
    }
    const result = await invoke('get-dataset', { contextRef, id, offset: datasetOffset })
    if (selection?.contextRef !== contextRef || datasetPicker.value !== id) return
    dataset = result.dataset
    crawlStatus.textContent = `${dataset.active ? '采集中' : (datasetLabels[dataset.status] || dataset.status)} · ${dataset.pages} 页 · ${dataset.count} 行 · ${dataset.duplicates} 个重复 · ${dataset.issueCount} 个问题` +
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
    get('studio-dataset-manager').replaceChildren()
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
    crawlStatus.textContent = sample.truncated ? errors.PAGE_ROWS_LIMIT : `预览 · ${sample.rows.length} 行 · ${sample.issues.length} 个字段问题`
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
  const crawlSettingsSection = get('studio-settings-crawl')
  if (crawlSettingsSection) crawlSettingsSection.addEventListener('toggle', () => { if (crawlSettingsSection.open && selection) refreshDatasets().catch(() => {}) })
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
    if (snapshot.status === 'SUCCEEDED') exportStatus.textContent = `${snapshot.rows} 行已保存到 ${snapshot.path}`
    else if (snapshot.status === 'FAILED') exportStatus.textContent = errors[snapshot.reason] || '导出失败。'
    else if (snapshot.status === 'CANCELLED') exportStatus.textContent = '导出已取消。'
    else {
      exportStatus.textContent = '正在写入导出…'
      exportTimer = setTimeout(async () => {
        try { showExport(await invoke('get-dataset-export', { id: snapshot.id })) } catch {
          exportJob = undefined
          exportStatus.textContent = '无法获取导出状态。'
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
    get('studio-cleanup-status').textContent = cleanup.cancelled ? '清理已取消。' :
      `${cleanup.runsDeleted} 条已完成运行已清理 · ${cleanup.bodiesEvicted} 个网络预览已移除 · ${cleanup.documentsDeleted || 0} 个过期采集任务已清理`
  }))
  async function showDiagnostics () {
    const scope = get('studio-diagnostics-scope')
    const history = get('studio-diagnostics-runs')
    const { scope: { origin, profileId }, history: runs } = await invoke('studio-diagnostics', selection ? { contextRef: selection.contextRef } : {})
    scope.textContent = `${origin} · 配置 ${profileId}`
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
    if (!history.childNodes.length) history.textContent = '此站点与配置下没有最近任务。'
  }
  get('studio-diagnostics-load').addEventListener('click', () => request(showDiagnostics))
  async function ensureSelection () {
    if (selection) return
    if (!bindingPromise) bindingPromise = bindActivePage({ reset: false }).finally(() => { bindingPromise = null })
    await bindingPromise
  }

  async function bindActivePage ({ reset = false } = {}) {
    const tabId = tabs.getSelected()
    const context = await invoke('bind-context', {
      tabId, includeSelection: get('studio-include-selection').checked
    })
    const changed = selection?.tabId !== context.tabId || selection?.origin !== context.origin
    selection = context
    showContext(context)
    updateButtons()
    if (!reset && !changed) return false
    conversation = []
    demoChat = false
    committedRunId = undefined
    run = undefined
    get('studio-chat-welcome').hidden = false
    result.replaceChildren()
    sessionStorage.removeItem('studio-run-id')
    requestCheck = undefined
    unknownRequest.replaceChildren()
    get('studio-storage-result').textContent = ''
    skillHistoryResult.textContent = ''
    resetCrawlContext()
    scheduleList.replaceChildren()
    schedulePreview = undefined
    get('studio-diagnostics-scope').textContent = ''
    get('studio-diagnostics-runs').replaceChildren()
    showModelScope()
    return true
  }
  bind.addEventListener('click', () => {
    setContextError('')
    status.textContent = '正在读取当前页面…'
    return request(async () => {
      await bindActivePage({ reset: true })
      await refreshSchedules()
      await refreshDatasets()
      status.textContent = '页面已绑定'
      status.dataset.state = 'READY'
      panel.dataset.state = 'READY'
      get('studio-activity-note').textContent = ''
    })
  })
  start.addEventListener('click', () => request(async () => {
    if (demoChat) return askRecording(true)
    await ensureSelection()
    const pageChanged = false
    if (run && finalStatuses.has(run.status)) {
      commitFinishedRun()
      run = undefined
      sessionStorage.removeItem('studio-run-id')
    }
    const history = historyForRequest()
    const draft = modelSelect.value && requestAgent.checked && draftClean && requestDrafts.get(requestChoice.value)
    const maxTurns = modelTurnLimit()
    logUi('info', 'run.start.requested', { model: modelSelect.value || 'local', fullAccess: fullAccessEnabled(), network: get('studio-agent-record-network').checked, historyTurns: history.length, maxTurns })
    const snapshot = await invoke('start-run', {
      contextRef: selection.contextRef, goal: goal.value, mode: modelSelect.value ? 'execute' : 'analyze',
      recordNetwork: get('studio-agent-record-network').checked, fullAccess: fullAccessEnabled(), history, maxTurns,
      evidenceThreshold: evidenceThreshold(),
      ...(draft && { requestDraft: { id: draft.id, revision: draft.revision } }),
      ...(modelSelect.value ? { modelId: modelSelect.value } : {})
    })
    goal.value = ''
    updateGoalCount()
    sessionStorage.setItem('studio-run-id', snapshot.runId)
    render(snapshot)
    if (pageChanged) await Promise.allSettled([refreshSchedules(), refreshDatasets()])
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
      if (!capturePanel.hidden) {
        if (!captureId || !captureAnalyzing) return
        const result = await invoke('control-orchestration-analysis', { captureId, command })
        if (result?.state === 'PAUSED') captureAnalysisState = 'PAUSED'
        else if (result?.state === 'RUNNING') captureAnalysisState = 'RUNNING'
        else if (result?.state === 'CANCELLED') captureAnalysisState = 'CANCELLED'
        updateCaptureButtons()
        return
      }
      if (run) render(await invoke('command-run', { runId: run.runId, command }))
    }))
  }
  ipc.on('studio-capture:analysis', (_event, event) => {
    if (!captureAnalyzing || !event || event.captureId !== captureId) return
    if (event.type === 'tool' && event.tool) {
      const message = captureMessages[capturePendingIndex]
      if (!message) return
      if (!Array.isArray(message.tools)) message.tools = []
      message.tools.push(event.tool)
      renderCaptureThread()
    }
  })

  ipc.on('studio-picker:selected', async (_event, payload) => {
    const step = pickerTarget
    const pickerMode = loopPickerMode
    const pickerFieldIndex = loopPickerFieldIndex
    pickerTarget = null; loopPickerMode = null; loopPickerFieldName = ''; loopPickerFieldIndex = -1
    if (!step || !selection || !orchestration.steps.includes(step) || !payload) return
    const rawCss = typeof payload.css === 'string' ? payload.css.slice(0, 4096) : ''
    const css = rawCss.slice(0, 640)
    const xpath = typeof payload.xpath === 'string' ? payload.xpath.slice(0, 640) : ''
    if (!rawCss && !xpath) {
      setOrchestrationStatus('没有取得可用的定位信息。', 'error')
      return
    }
    if (pickerMode && step.kind === 'loop') {
      if (step.driver === 'page') {
        if (pickerMode === 'root') {
          step.source = { ...(step.source || { kind: 'dom', mode: 'columns', selector: '' }), rootSelector: rawCss }
          renderOrchestrationSteps()
          setOrchestrationStatus('已拾取采集区域（root）。', 'success')
          return
        }
        if (pickerMode === 'table') {
          step.source = { kind: 'table', selector: rawCss }
          renderOrchestrationSteps()
          setOrchestrationStatus('已拾取表格。', 'success')
          return
        }
        if (pickerMode === 'pagination') {
          if (!step.pagination) step.pagination = { kind: 'click', selector: '' }
          step.pagination.selector = rawCss.slice(0, 2048).trim()
          renderOrchestrationSteps()
          setOrchestrationStatus('已拾取下一页选择器。', 'success')
          return
        }
        if (pickerMode === 'field' && Number.isSafeInteger(pickerFieldIndex) && step.fields?.[pickerFieldIndex]) {
          const generalized = rawCss.replace(/:(?:nth-of-type|nth-child)\(\d+\)/g, '') || rawCss
          step.fields[pickerFieldIndex].location = generalized
          renderOrchestrationSteps()
          setOrchestrationStatus('已拾取字段选择器。', 'success')
          return
        }
        if (pickerMode === 'table-field' && Number.isSafeInteger(pickerFieldIndex) && step.fields?.[pickerFieldIndex]) {
          const header = typeof payload.tableHeader === 'string' ? payload.tableHeader.trim() : ''
          if (!header) {
            setOrchestrationStatus('没有识别到表头，请选择表格表头或该列数据单元格。', 'error')
            return
          }
          step.fields[pickerFieldIndex].location = header
          renderOrchestrationSteps()
          setOrchestrationStatus('已拾取表格列：' + header, 'success')
          return
        }
      }
      renderOrchestrationSteps()
      setOrchestrationStatus('已拾取。', 'success')
      return
    }
    const framePath = Array.isArray(payload.framePath) ? payload.framePath.filter(index => Number.isSafeInteger(index) && index >= 0 && index < 100) : []
    step.locator = { css, ...(xpath && { xpath }), framePath }
    renderOrchestrationSteps()
    setOrchestrationStatus('已拾取 ' + (payload.tag || '控件') + '。', 'success')
  })

  ipc.on('studio-picker:cancelled', () => {
    if (!pickerTarget) return
    pickerTarget = null; loopPickerMode = null; loopPickerFieldName = ''; loopPickerFieldIndex = -1
    setOrchestrationStatus('已取消拾取。')
  })

  ipc.on('workbench:run-event', (_event, event) => {
    if (!panel.hidden && run?.runId === event.runId && event.eventSeq > run.eventSeq) refresh(run.runId)
  })

  ipc.on('studio-orchestration-progress', (_event, event) => {
    if (!panel.hidden && run?.runId === event?.runId) refresh(run.runId)
    if (!panel.hidden) showOrchestrationInput(event)
  })

  pageContentOpen.addEventListener('click', () => { openPageContent().catch(error => setOrchestrationStatus(errors[error.message] || error.message, 'error')) })
  pageContentBack.addEventListener('click', () => closePageContent())
  extractionPreviewClose.addEventListener('click', () => { extractionPreviewPanel.hidden = true })
  retrySave.addEventListener('click', () => { saveCollectionRetrySettings().catch(() => {}) })
  loadCollectionRetrySettings().catch(() => {})
  ensureSelection().catch(() => {})
}

const studioSubscribers = new Map()
const studioFinalStatuses = new Set(['SUCCEEDED', 'FAILED', 'CANCELLED', 'UNKNOWN'])
const studioCommandErrors = new Set([
  'INVALID_ARGS', 'INVALID_ARGUMENTS', 'INVALID_CONTEXT', 'CONTEXT_UNAVAILABLE', 'CONTEXT_IN_USE',
  'CONTEXT_CLOSED', 'DOCUMENT_CHANGED', 'ORIGIN_NOT_ALLOWED', 'RUN_NOT_FOUND', 'PERMISSION_DENIED',
  'RUN_BUSY', 'INVALID_COMMAND', 'WORKBENCH_UNAVAILABLE', 'MODEL_CONFIGURATION_REQUIRED',
  'MODEL_AUTHORIZATION_REQUIRED', 'MODEL_STORAGE_UNAVAILABLE', 'INVALID_MODEL_ENDPOINT', 'MODEL_ENDPOINT_BLOCKED',
  'MODEL_AUTH_FAILED', 'MODEL_UNAVAILABLE', 'INVALID_MODEL_RESPONSE', 'MODEL_ENDPOINT_NOT_FOUND', 'MODEL_REQUEST_REJECTED', 'MODEL_SERVICE_ERROR', 'RATE_LIMITED', 'TIMEOUT', 'SESSION_EXPIRED',
  'NETWORK_UNAVAILABLE', 'INVALID_STORAGE_QUERY', 'STORAGE_VALUE_TOO_LARGE', 'REQUEST_UNAVAILABLE',
  'INVALID_DRAFT', 'INVALID_HEADER', 'STALE_REVISION', 'MISSING_VARIABLE', 'REQUEST_SCOPE_DENIED', 'REQUEST_RECONCILIATION_REQUIRED',
  'SKILL_UNAVAILABLE', 'SKILL_VERIFICATION_FAILED', 'STALE_SKILL_DRAFT', 'SKILL_VERSION_EXISTS',
  'SKILL_NOT_FOUND', 'INVALID_SKILL_INPUTS', 'SKILL_TOOL_VERSION_CHANGED',
  'INVALID_OUTPUTS', 'MISSING_OUTPUT', 'INVALID_OUTPUT_TYPE',
  'INVALID_CRAWL_RULES', 'INVALID_CRAWL_SOURCE', 'CRAWL_UNAVAILABLE', 'CRAWL_SCOPE_DENIED',
  'CRAWL_READ_FAILED', 'CRAWL_NOT_FOUND', 'USER_PAUSED', 'USER_CANCELLED', 'INVALID_CURSOR', 'INVALID_PAGINATION', 'INVALID_TABLE', 'TABLE_HEADER_MISMATCH', 'EXPORT_UNAVAILABLE',
  'EXPORT_FAILED',
  'SCHEDULER_UNAVAILABLE', 'INVALID_SCHEDULE', 'INVALID_SCHEDULE_RULE', 'INVALID_TIME_ZONE', 'SCHEDULE_UNSUPPORTED_TOOL', 'TEMPORAL_UNAVAILABLE',
  'INVALID_LOG_LEVEL', 'LOG_UNAVAILABLE', 'REPLAY_INCOMPLETE', 'REPLAY_START_PAGE_MISMATCH', 'WORKFLOW_UNAVAILABLE', 'INVALID_WORKFLOW_SOURCE',
  'INVALID_ORCHESTRATION', 'ORCHESTRATION_NOT_FOUND', 'UNSUPPORTED_STEP', 'UNSUPPORTED_LOCATOR',
  'ENCRYPTION_UNAVAILABLE', 'ORCHESTRATION_DECRYPT_FAILED',
  'CAPTURE_BUSY', 'CAPTURE_NOT_FOUND', 'CAPTURE_TOO_LARGE', 'CAPTURE_DECRYPT_FAILED',
  'CANCELLED',
  'PROMPT_NOT_FOUND', 'INVALID_PROMPT'
])
let studioService
const pickerShells = new Map()

function studioGetService () {
  if (!studioService) {
    const entry = path.join(__dirname, 'dist/studio-packages/workbench/workbench-service.mts')
    if (!fs.existsSync(entry)) throw new Error('WORKBENCH_UNAVAILABLE')
    const { createWorkbenchService } = require(entry)
    const { ModelSettings } = require('./dist/studio-packages/agent-runtime/model-settings.mts')
    const { PromptSettings } = require('./dist/studio-packages/agent-runtime/prompts.mts')
    const { RequestDrafts } = require('./dist/studio-packages/request-engine/request-drafts.mts')
    const { SkillStore } = require('./dist/studio-packages/skills/skill-store.mts')
    const { DatasetStore } = require('./dist/studio-packages/crawler/dataset-store.mts')
    const yaml = require('yaml')
    const { endpointValidator } = require('./dist/studio-packages/agent-runtime/model-transport.mts')
    const fixture = process.env.BROWSER_STUDIO_MODEL_TEST_ENDPOINTS
    const validateEndpoint = endpointValidator(fixture === undefined ? undefined : JSON.parse(fixture))
    studioService = createWorkbenchService({
      filename: path.join(app.getPath('userData'), 'studio-runs.sqlite'),
      tabs: module.exports.studioBrowserTabs,
      models: new ModelSettings(app.getPath('userData'), electron.safeStorage, validateEndpoint),
      secrets: electron.safeStorage,
      prompts: new PromptSettings(app.getPath('userData')),
      notify: (owner, channel, payload) => {
        if (owner && typeof owner.send === 'function' && !owner.isDestroyed()) owner.send(channel, payload)
      },
      requests: new RequestDrafts(path.join(app.getPath('userData'), 'studio-requests.json')),
      skills: new SkillStore(path.join(app.getPath('userData'), 'studio-skills.sqlite')),
      datasets: new DatasetStore(path.join(app.getPath('userData'), 'studio-datasets.sqlite')),
      exports: {
        journal: path.join(app.getPath('userData'), 'studio-export-journal'),
        managedDirectory: path.join(app.getPath('userData'), 'studio-exports'),
        csvRow: columns => require('papaparse').unparse([columns], { escapeFormulae: /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/ }),
        createWorkbook: stream => new (require('exceljs').stream.xlsx.WorkbookWriter)({ stream })
      },
      chooseDatasetDestination: async (owner, { defaultPath, format }) => {
        const window = studioWindow(owner)
        if (!window) throw new Error('PERMISSION_DENIED')
        const choice = await dialog.showSaveDialog(window.win, { title: 'Export dataset', defaultPath, filters: [{ name: format.toUpperCase(), extensions: [format] }] })
        return choice.canceled ? undefined : choice.filePath
      },
      chooseDocumentDestination: async (owner, { defaultPath, format }) => {
        const window = studioWindow(owner)
        if (!window) throw new Error('PERMISSION_DENIED')
        const choice = await dialog.showSaveDialog(window.win, {
          title: format === 'jsonl' ? '导出文档 JSONL' : '导出文档 Markdown', defaultPath,
          filters: [{ name: format === 'jsonl' ? 'JSON Lines' : 'Markdown', extensions: [format === 'jsonl' ? 'jsonl' : 'md'] }]
        })
        return choice.canceled ? undefined : choice.filePath
      },
      saveWorkflowFile: async (owner, source) => {
        const window = studioWindow(owner)
        if (!window) throw new Error('PERMISSION_DENIED')
        const result = await dialog.showSaveDialog(window.win, {
          title: '保存录制脚本', defaultPath: 'recording.js', filters: [{ name: 'JavaScript', extensions: ['js'] }]
        })
        if (result.canceled || !result.filePath) return false
        await fs.promises.writeFile(result.filePath, source, 'utf8')
        return true
      },
      openWorkflowFile: async owner => {
        const window = studioWindow(owner)
        if (!window) throw new Error('PERMISSION_DENIED')
        const result = await dialog.showOpenDialog(window.win, {
          title: '打开录制脚本', properties: ['openFile'], filters: [{ name: 'JavaScript', extensions: ['js'] }]
        })
        const filename = result.filePaths[0]
        if (result.canceled || !filename) return undefined
        const source = await fs.promises.open(filename, 'r')
        try {
          const buffer = Buffer.alloc(1_000_001)
          const { bytesRead } = await source.read(buffer, 0, buffer.length, 0)
          if (bytesRead === buffer.length) throw new Error('INVALID_WORKFLOW_SOURCE')
          return buffer.toString('utf8', 0, bytesRead)
        } finally { await source.close() }
      },
      confirmDataCleanup: async owner => {
        const window = studioWindow(owner)
        if (!window) return false
        const choice = await dialog.showMessageBox(window.win, {
          title: 'Clean up local records', type: 'question', buttons: ['Cancel', 'Clean up'], defaultId: 0, cancelId: 0,
          message: 'Remove completed run records older than 30 days and evict excess network response previews?',
          detail: 'Waiting and unknown runs, saved datasets, published Skills and exported files are kept.'
        })
        return choice.response === 1
      },
      skillYaml: {
        parse: source => {
          const document = yaml.parseDocument(source, { version: '1.2', schema: 'core', merge: false,
            strict: true, uniqueKeys: true, stringKeys: true, prettyErrors: false })
          if (document.errors.length || document.warnings.length || document.directives.yaml.explicit) throw new Error('INVALID_SKILL_FORMAT')
          yaml.visit(document, (_key, node) => {
            if (yaml.isAlias(node) || (yaml.isNode(node) && (node.anchor || node.tag))) throw new Error('INVALID_SKILL_FORMAT')
          })
          return document.toJS({ maxAliasCount: 0 })
        },
        stringify: document => yaml.stringify(document, { aliasDuplicateObjects: false })
      },
      request: options => electron.net.request(options),
      schedulerOnline: () => electron.net.isOnline(),
      validateEndpoint,
      logger: studioLogger
    })
  }
  return studioService
}

function studioTrustedSender (event) {
  return Boolean(studioWindow(event.sender) && event.senderFrame === event.sender.mainFrame &&
    event.senderFrame.url === 'min://app/index.html')
}

function studioTrackRun (owner, snapshot) {
  if (!snapshot?.runId || !Number.isSafeInteger(snapshot.eventSeq) || studioFinalStatuses.has(snapshot.status)) return
  if (!studioSubscribers.has(snapshot.runId)) {
    studioSubscribers.set(snapshot.runId, { owner, eventSeq: snapshot.eventSeq, checking: false })
  }
}

async function studioSendRunEvents () {
  for (const [runId, subscriber] of studioSubscribers) {
    if (!studioWindow(subscriber.owner)) {
      studioSubscribers.delete(runId)
      continue
    }
    if (subscriber.checking) continue
    subscriber.checking = true
    try {
      const events = await studioService.eventsAfter(subscriber.owner, runId, subscriber.eventSeq)
      if (!studioWindow(subscriber.owner)) continue
      for (const event of events) {
        if (event.eventSeq <= subscriber.eventSeq) continue
        subscriber.owner.send('workbench:run-event', event)
        subscriber.eventSeq = event.eventSeq
        if (event.type === 'RUN_STATUS' && studioFinalStatuses.has(event.payload.status)) studioSubscribers.delete(runId)
      }
    } catch {
      studioSubscribers.delete(runId)
    } finally {
      subscriber.checking = false
    }
  }
}

const studioHandlers = {
  'workbench:bind-context': 'bindContext',
  'workbench:start-run': 'startRun',
  'workbench:get-run': 'getRun',
  'workbench:command-run': 'commandRun',
  'workbench:list-models': 'listModels',
  'workbench:save-model': 'saveModel',
  'workbench:delete-model': 'deleteModel',
  'workbench:check-model': 'checkModel',
  'workbench:list-network': 'listNetwork',
  'workbench:get-network': 'getNetwork',
  'workbench:read-site-storage': 'readSiteStorage',
  'workbench:list-requests': 'listRequests',
  'workbench:save-request': 'saveRequest',
  'workbench:send-request': 'sendRequest',
  'workbench:list-unknown-requests': 'listUnknownRequests',
  'workbench:check-unknown-request': 'checkUnknownRequest',
  'workbench:reconcile-unknown-request': 'reconcileUnknownRequest',
  'workbench:start-demo': 'startDemo',
  'workbench:stop-demo': 'stopDemo',
  'workbench:read-recording-input': 'readRecordingInput',
  'workbench:analyze-demo': 'analyzeDemo',
  'workbench:list-prompts': 'listPrompts',
  'workbench:save-prompt': 'savePrompt',
  'workbench:reset-prompt': 'resetPrompt',
  'workbench:reset-all-prompts': 'resetAllPrompts',
  'workbench:start-orchestration-capture': 'startOrchestrationCapture',
  'workbench:orchestration-capture-snapshot': 'orchestrationCaptureSnapshot',
  'workbench:stop-orchestration-capture': 'stopOrchestrationCapture',
  'workbench:latest-orchestration-capture': 'latestOrchestrationCapture',
  'workbench:discard-orchestration-capture': 'discardOrchestrationCapture',
  'workbench:analyze-orchestration-capture': 'analyzeOrchestrationCapture',
  'workbench:execute-orchestration': 'executeOrchestration',
  'workbench:test-orchestration-request': 'testOrchestrationRequest',
  'workbench:cancel-test-orchestration': 'cancelTestOrchestration',
  'workbench:control-orchestration-analysis': 'controlOrchestrationAnalysis',
  'workbench:start-site-crawl': 'startSiteCrawl',
  'workbench:pause-site-crawl': 'pauseSiteCrawl',
  'workbench:resume-site-crawl': 'resumeSiteCrawl',
  'workbench:cancel-site-crawl': 'cancelSiteCrawl',
  'workbench:delete-site-crawl': 'deleteSiteCrawl',
  'workbench:list-site-crawls': 'listSiteCrawls',
  'workbench:get-site-crawl': 'getSiteCrawl',
  'workbench:list-site-crawl-documents': 'listSiteCrawlDocuments',
  'workbench:read-site-crawl-document': 'readSiteCrawlDocument',
  'workbench:search-site-crawl-documents': 'searchSiteCrawlDocuments',
  'workbench:export-site-crawl-documents': 'exportSiteCrawlDocuments',
  'workbench:export-site-crawl-documents-file': 'exportSiteCrawlDocumentsToFile',
  'workbench:resume-orchestration': 'resumeOrchestration',
  'workbench:start-picker': 'startPicker',
  'workbench:cancel-picker': 'cancelPicker',
  'workbench:list-orchestrations': 'listOrchestrations',
  'workbench:save-orchestration': 'saveOrchestration',
  'workbench:get-orchestration': 'getOrchestration',
  'workbench:delete-orchestration': 'deleteOrchestration',
  'workbench:replay-demo': 'replayDemo',
  'workbench:run-recording-js': 'executeWorkflow',
  'workbench:save-recording-js': 'saveWorkflow',
  'workbench:open-recording-js': 'openWorkflow',
  'workbench:cancel-replay': 'cancelReplay',
  'workbench:draft-skill': 'draftSkill',
  'workbench:draft-skill-from-run': 'draftSkillFromRun',
  'workbench:save-skill-draft': 'saveSkillDraft',
  'workbench:export-skill-yaml': 'exportSkillYaml',
  'workbench:list-skill-drafts': 'listSkillDrafts',
  'workbench:export-legacy-data': 'exportLegacyData',
  'workbench:get-skill-draft': 'getSkillDraft',
  'workbench:publish-skill': 'publishSkill',
  'workbench:list-published-skills': 'listPublishedSkills',
  'workbench:start-skill': 'startSkill',
  'workbench:start-skill-test': 'startSkillTest',
  'workbench:list-skill-runs': 'listSkillRuns',
  'workbench:preview-crawl': 'previewCrawl',
  'workbench:start-crawl': 'startCrawl',
  'workbench:pause-crawl': 'pauseCrawl',
  'workbench:resume-crawl': 'resumeCrawl',
  'workbench:list-datasets': 'listDatasets',
  'workbench:get-dataset': 'getDataset',
  'workbench:start-dataset-export': 'startDatasetExport',
  'workbench:get-dataset-export': 'getDatasetExport',
  'workbench:cancel-dataset-export': 'cancelDatasetExport',
  'workbench:cleanup-studio-data': 'cleanupStudioData',
  'workbench:preview-schedule': 'previewSchedule',
  'workbench:save-schedule': 'saveSchedule',
  'workbench:list-schedules': 'listSchedules',
  'workbench:disable-schedule': 'disableSchedule',
  'workbench:open-scheduled-run': 'openScheduledRun',
  'workbench:studio-diagnostics': 'studioDiagnostics',
  'workbench:revoke-run-authorization': 'revokeRunAuthorization'
}

ipc.on('studio-demo:action', (event, payload) => {
  if (!studioService || event.senderFrame !== event.sender.mainFrame) return
  try { studioService.recordDemoAction(event.sender, payload) } catch { /* Ignore malformed page event metadata. */ }
})

ipc.on('studio-picker:selected', (event, raw) => {
  if (event.senderFrame !== event.sender.mainFrame || !raw || typeof raw !== 'object') return
  const entry = pickerShells.get(event.sender.id)
  if (!entry || entry.shell.isDestroyed() || raw.token !== entry.token) return
  pickerShells.delete(event.sender.id)
  const framePath = Array.isArray(raw.framePath) && raw.framePath.length <= 3 &&
    raw.framePath.every(index => Number.isSafeInteger(index) && index >= 0 && index < 100) ? raw.framePath : []
  entry.shell.send('studio-picker:selected', {
    token: entry.token,
    origin: typeof raw.origin === 'string' ? raw.origin.slice(0, 300) : '',
    css: typeof raw.css === 'string' ? raw.css.slice(0, 640) : '',
    xpath: typeof raw.xpath === 'string' ? raw.xpath.slice(0, 640) : '',
    framePath,
    tag: typeof raw.tag === 'string' ? raw.tag.slice(0, 40) : '',
    name: typeof raw.name === 'string' ? raw.name.slice(0, 160) : ''
  })
})

ipc.on('studio-picker:cancelled', (event, raw) => {
  if (event.senderFrame !== event.sender.mainFrame || !raw || typeof raw !== 'object') return
  const entry = pickerShells.get(event.sender.id)
  if (!entry || entry.shell.isDestroyed() || raw.token !== entry.token) return
  pickerShells.delete(event.sender.id)
  entry.shell.send('studio-picker:cancelled', { token: entry.token })
})

for (const [channel, method] of Object.entries(studioHandlers)) {
  ipc.handle(channel, async (event, args) => {
    if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
    const startedAt = Date.now()
    try {
      const result = await studioGetService()[method](event.sender, args)
      if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
      if (method === 'startPicker' && result && result.webContentsId) {
        pickerShells.set(result.webContentsId, { shell: event.sender, token: result.token })
      }
      if (method === 'cancelPicker' && result && result.webContentsId) pickerShells.delete(result.webContentsId)
      studioTrackRun(event.sender, result)
      studioLogger.debug('ipc.done', { channel, durationMs: Date.now() - startedAt })
      return result
    } catch (error) {
      const code = error?.code || error?.message
      const safe = studioCommandErrors.has(code) ? code : 'WORKBENCH_REQUEST_FAILED'
      studioLogger[safe === 'WORKBENCH_REQUEST_FAILED' ? 'error' : 'warn']('ipc.failed', { channel, method, code: safe, durationMs: Date.now() - startedAt, error })
      return { error: safe }
    }
  })
}

ipc.handle('workbench:get-log-info', event => {
  if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
  return studioLogger.infoSnapshot()
})

ipc.handle('workbench:set-log-level', (event, args) => {
  if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
  const level = args?.level
  if (!['debug', 'info', 'warn', 'error'].includes(level)) return { error: 'INVALID_LOG_LEVEL' }
  studioLogger.setLevel(level)
  studioLogger.info('log.level.changed', { level })
  return { level }
})

ipc.handle('workbench:open-log-directory', async event => {
  if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
  const failure = await shell.openPath(studioLogger.directory)
  if (failure) {
    studioLogger.error('log.open.failed', { directory: studioLogger.directory, failure })
    return { error: 'LOG_UNAVAILABLE' }
  }
  return { opened: true }
})

ipc.handle('workbench:renderer-log', (event, args) => {
  if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
  const level = args?.level
  const name = args?.event
  if (!['debug', 'info', 'warn', 'error'].includes(level) || typeof name !== 'string' || !/^[a-zA-Z0-9_.-]{1,80}$/.test(name)) {
    return { error: 'INVALID_ARGUMENTS' }
  }
  studioLogger[level]('renderer.' + name, { detail: args?.detail })
  return { ok: true }
})

const studioEventTimer = setInterval(studioSendRunEvents, 100)
studioEventTimer.unref()
let studioSchedulerTimer
app.whenReady().then(() => {
  const service = studioGetService()
  const tick = () => { Promise.resolve(service.schedulerTick()).catch(() => {}) }
  electron.powerMonitor.on('suspend', () => service.schedulerSuspend())
  electron.powerMonitor.on('resume', () => { service.schedulerResume(); tick() })
  studioSchedulerTimer = setInterval(tick, 1000)
  studioSchedulerTimer.unref()
  tick()
}).catch(() => {})
app.on('will-quit', () => {
  clearInterval(studioEventTimer)
  clearInterval(studioSchedulerTimer)
  studioService?.close().catch(() => {})
})

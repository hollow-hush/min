const studioSubscribers = new Map()
const studioFinalStatuses = new Set(['SUCCEEDED', 'FAILED', 'CANCELLED', 'UNKNOWN'])
const studioCommandErrors = new Set([
  'INVALID_ARGS', 'INVALID_ARGUMENTS', 'INVALID_CONTEXT', 'CONTEXT_UNAVAILABLE', 'CONTEXT_IN_USE',
  'CONTEXT_CLOSED', 'DOCUMENT_CHANGED', 'ORIGIN_NOT_ALLOWED', 'RUN_NOT_FOUND', 'PERMISSION_DENIED',
  'RUN_BUSY', 'INVALID_COMMAND', 'WORKBENCH_UNAVAILABLE'
])
let studioService

function studioGetService () {
  if (!studioService) {
    const entry = path.join(__dirname, 'dist/studio-packages/workbench/workbench-service.mts')
    if (!fs.existsSync(entry)) throw new Error('WORKBENCH_UNAVAILABLE')
    const { createWorkbenchService } = require(entry)
    studioService = createWorkbenchService({
      filename: path.join(app.getPath('userData'), 'studio-runs.sqlite'),
      tabs: module.exports.studioBrowserTabs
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
  const active = studioSubscribers.get(snapshot.runId)
  if (active) {
    active.eventSeq = Math.max(active.eventSeq, snapshot.eventSeq)
  } else {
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
  'workbench:command-run': 'commandRun'
}

for (const [channel, method] of Object.entries(studioHandlers)) {
  ipc.handle(channel, async (event, args) => {
    if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
    try {
      const result = await studioGetService()[method](event.sender, args)
      if (!studioTrustedSender(event)) return { error: 'PERMISSION_DENIED' }
      studioTrackRun(event.sender, result)
      return result
    } catch (error) {
      const code = error?.code || error?.message
      return { error: studioCommandErrors.has(code) ? code : 'WORKBENCH_REQUEST_FAILED' }
    }
  })
}

const studioEventTimer = setInterval(studioSendRunEvents, 100)
studioEventTimer.unref()
app.on('will-quit', () => {
  clearInterval(studioEventTimer)
  studioService?.close().catch(() => {})
})

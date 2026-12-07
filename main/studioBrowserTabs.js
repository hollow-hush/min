// Concatenated into Min's main process. The Studio adapter is only exported to
// the main process and uses Min's normal tab lifecycle.
const studioRequestedTabs = new Map()
const studioTabProfiles = new Map()
const studioWindowTabs = new WeakMap()
const studioDefaultPartition = 'persist:webcontent'

function studioWindow (contents) {
  if (!contents || contents.isDestroyed() || contents.getURL() !== 'min://app/index.html') return null
  const window = windows.windowFromContents(contents)
  return window && !window.closed ? window : null
}

function studioTrackSelectedTab (contents, tabId) {
  const profile = studioTabProfiles.get(tabId)
  if (!studioWindow(contents) || !profile) return
  let tabs = studioWindowTabs.get(contents)
  if (!tabs) {
    tabs = new Map()
    studioWindowTabs.set(contents, tabs)
  }
  const viewId = profile.webContents.id
  if (tabs.get(tabId) === viewId) return
  tabs.set(tabId, viewId)
  profile.webContents.once('destroyed', () => {
    if (tabs.get(tabId) === viewId) tabs.delete(tabId)
  })
}

function studioTrackCreatedTab (contents, tabId, page, requestedPartition, requestedProfile, pending) {
  if (!studioWindow(contents)) return
  const partition = requestedPartition || studioDefaultPartition
  const profileId = requestedProfile || (partition === studioDefaultPartition ? 'default' : `private:${tabId}`)
  const isPrivate = pending?.private ?? partition === tabId
  if (!requestedProfile && !isPrivate && partition !== studioDefaultPartition) return
  if (page.session !== session.fromPartition(partition)) {
    pending?.reject(new Error('PROFILE_SESSION_MISMATCH'))
    return
  }
  const profile = { profileId, partition, private: isPrivate, webContents: page, httpStatus: undefined }
  page.on('did-navigate', (_event, _url, status) => { profile.httpStatus = status })
  studioTabProfiles.set(tabId, profile)
  studioTrackSelectedTab(contents, tabId)
  page.once('destroyed', () => {
    if (studioTabProfiles.get(tabId) === profile) studioTabProfiles.delete(tabId)
  })
  if (!pending) return

  function allowInitialOrigin (event) {
    if (!event.isMainFrame || studioOrigin(event.url) === pending.origin) return
    event.preventDefault()
    pending.reject(new Error('PERMISSION_DENIED'))
  }
  function didLoadInitialPage () {
    if (studioOrigin(page.getURL()) !== pending.origin) return pending.reject(new Error('PERMISSION_DENIED'))
    pending.resolve({ ...studioTabTarget(contents, tabId), initialStatus })
  }
  let initialStatus
  function recordInitialStatus (_event, _url, status) { initialStatus = status }
  page.on('will-redirect', allowInitialOrigin)
  page.on('did-navigate', recordInitialStatus)
  page.once('did-finish-load', didLoadInitialPage)
  pending.cleanup = () => {
    page.removeListener('will-redirect', allowInitialOrigin)
    page.removeListener('did-navigate', recordInitialStatus)
    page.removeListener('did-finish-load', didLoadInitialPage)
  }
}

function studioTabTarget (contents, tabId) {
  const owner = studioWindow(contents)
  const profile = studioTabProfiles.get(tabId)
  if (!owner || !profile || profile.webContents.isDestroyed() || studioWindowTabs.get(contents)?.get(tabId) !== profile.webContents.id ||
    getView(tabId)?.webContents !== profile.webContents) throw new Error('INVALID_CONTEXT')
  return {
    ...profile,
    tabId,
    windowId: owner.id,
    captureClickWindow: handler => {
      studioClickWindows.set(profile.webContents, handler)
      return () => {
        if (studioClickWindows.get(profile.webContents) === handler) studioClickWindows.delete(profile.webContents)
      }
    },
    isAvailable: () => Boolean(studioWindow(contents) && studioTabProfiles.get(tabId) === profile &&
      getView(tabId)?.webContents === profile.webContents)
  }
}

function studioOrigin (value) {
  try {
    const url = new URL(value)
    if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password) return url.origin
  } catch { /* Invalid or unavailable web URL. */ }
  return null
}

async function studioOpenTab (contents, profile, url, { temporary = false } = {}) {
  const origin = studioOrigin(url)
  if (!studioWindow(contents) || !origin) throw new Error('INVALID_CONTEXT')
  const tabId = require('node:crypto').randomUUID()
  const pending = { ...profile, windowContentsId: contents.id, origin, temporary, ...Promise.withResolvers() }
  studioRequestedTabs.set(tabId, pending)
  const timedOut = setTimeout(() => pending.reject(new Error('TAB_NOT_READY')), 10000)
  const closed = () => pending.reject(new Error('CONTEXT_CLOSED'))
  const closeTemporaryTab = () => {
    if (temporary && studioWindow(contents)) contents.send('studio-close-task-tab', tabId)
  }
  contents.once('destroyed', closed)
  try {
    contents.send('studio-open-tab', {
      tabId,
      url: new URL(url).href,
      background: temporary,
      private: profile.private,
      profileId: !profile.private && profile.profileId !== 'default' ? profile.profileId : undefined
    })
    const tab = await pending.promise
    return temporary ? { ...tab, closeTemporaryTab } : tab
  } catch (error) {
    closeTemporaryTab()
    throw error
  } finally {
    contents.removeListener('destroyed', closed)
    studioRequestedTabs.delete(tabId)
    pending.cleanup?.()
    clearTimeout(timedOut)
  }
}

function studioValidProfileId (profileId) {
  return typeof profileId === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(profileId)
}

function studioProfilePartition (profileId) {
  return profileId === 'default' ? studioDefaultPartition : `persist:studio-profile-${profileId}`
}

module.exports.studioBrowserTabs = {
  target: studioTabTarget,
  current (contents) {
    const owner = studioWindow(contents)
    if (!owner) throw new Error('INVALID_CONTEXT')
    return studioTabTarget(contents, windows.getState(owner.win).selectedView)
  },
  forSchedule (profileId, origin) {
    for (const window of windows.getAll()) {
      const owner = getWindowWebContents(window)
      if (!studioWindow(owner)) continue
      for (const tabId of studioWindowTabs.get(owner)?.keys() || []) {
        try {
          const target = studioTabTarget(owner, tabId)
          if (!target.private && target.profileId === profileId && !target.webContents.isLoadingMainFrame() &&
            studioOrigin(target.webContents.getURL()) === origin) return { owner, target }
        } catch { /* The tab may have closed while checking its profile. */ }
      }
    }
    return undefined
  },
  async openProfileTab (contents, { profileId, url }) {
    if (!studioValidProfileId(profileId)) throw new Error('INVALID_PROFILE')
    const partition = studioProfilePartition(profileId)
    return studioOpenTab(contents, { profileId, partition, private: false }, url)
  },
  async openTaskTab (contents, { sourceTabId, url, authorized, temporary }) {
    const source = studioTabTarget(contents, sourceTabId)
    if (authorized !== true || !studioOrigin(url) || studioOrigin(url) !== studioOrigin(source.webContents.getURL())) {
      throw new Error('PERMISSION_DENIED')
    }
    const { profileId, partition } = source
    return studioOpenTab(contents, { profileId, partition, private: source.private }, url, { temporary })
  }
}

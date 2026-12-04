module.exports = function setupStudioSkillGraph (root, { onChange }) {
  let documentValue
  let issues = []
  let path = []
  let selectedId
  const types = ['action', 'condition', 'loop', 'human', 'agent_decision', 'output']
  const fieldTypes = ['string', 'number', 'boolean', 'object', 'array']
  const edges = ['next', 'onTrue', 'onFalse', 'onFailure']

  function element (tag, text) {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    return node
  }

  function button (text, action, id) {
    const control = element('button', text)
    control.type = 'button'
    if (id) control.dataset.graphAction = id
    control.addEventListener('click', action)
    return control
  }

  function select (items, value) {
    const control = element('select')
    for (const item of items) control.append(new Option(item || '—', item))
    control.value = value ?? ''
    return control
  }

  function field (parent, labelText, key, value, options) {
    const label = element('label')
    label.append(element('span', labelText))
    const control = options ? select(options, value) : element(typeof value === 'object' ? 'textarea' : 'input')
    control.dataset.graphField = key
    if (!options) {
      if (control.tagName === 'TEXTAREA') control.rows = 3
      control.value = typeof value === 'object' ? JSON.stringify(value, null, 2) : value ?? ''
    }
    label.append(control)
    parent.append(label)
    return control
  }

  function graphAtPath () {
    let graph = documentValue.workflow
    for (const id of path) graph = graph?.nodes?.find(node => node.id === id)?.body
    return graph
  }

  function change () {
    issues = []
    onChange(structuredClone(documentValue))
    render()
    if (selectedId) [...root.querySelectorAll('[data-graph-node]')].find(control => control.dataset.graphNode === selectedId)?.focus()
  }

  function form (parent, actionName, action, saveText) {
    const form = element('form')
    const feedback = element('p')
    feedback.setAttribute('role', 'status')
    const save = element('button', saveText)
    save.type = 'submit'
    save.dataset.graphAction = actionName
    form.addEventListener('submit', event => {
      event.preventDefault()
      try { action(); change() } catch { feedback.textContent = 'Check the field names, numbers and JSON values.' }
    })
    parent.append(form)
    return { form, finish: () => form.append(save, feedback) }
  }

  function fieldSet (parent, key, labelText) {
    const section = element('details')
    section.append(element('summary', labelText))
    const controls = []
    const { form: editor, finish } = form(section, 'save-' + key, () => {
      const fields = Object.create(null)
      for (const entry of controls) {
        const name = entry.name.value.trim()
        if (entry.remove.checked || !name) continue
        if (!/^[a-z][a-zA-Z0-9_-]{0,63}$/.test(name) || Object.hasOwn(fields, name)) throw new Error()
        fields[name] = { type: entry.type.value, required: entry.required.checked }
      }
      documentValue[key] = fields
    }, 'Apply ' + labelText.toLowerCase())
    for (const [name, descriptor] of [...Object.entries(documentValue[key] || {}), ['', { type: 'string', required: true }]]) {
      const group = element('fieldset')
      group.append(element('legend', name || 'Add field'))
      const keyValue = field(group, 'Name', key + '-name', name)
      const type = field(group, 'Type', key + '-type', descriptor?.type ?? 'string', fieldTypes)
      const required = element('input')
      required.type = 'checkbox'
      required.checked = descriptor?.required !== false
      const remove = element('input')
      remove.type = 'checkbox'
      const requiredLabel = element('label', 'Required')
      requiredLabel.prepend(required)
      const removeLabel = element('label', 'Remove')
      removeLabel.prepend(remove)
      group.append(requiredLabel, removeLabel)
      controls.push({ name: keyValue, type, required, remove })
      editor.append(group)
    }
    finish()
    parent.append(section)
  }

  function nodeEditor (parent, graph, node) {
    const { form: editor, finish } = form(parent, 'save-node', () => {
      const updated = { ...node }
      for (const [key, read] of readers) {
        const value = read()
        if (value === undefined) delete updated[key]
        else updated[key] = value
      }
      graph.nodes[graph.nodes.indexOf(node)] = updated
    }, 'Apply node changes')
    editor.setAttribute('aria-label', 'Edit ' + node.id)
    const keys = graph.nodes.map(item => item.id)
    const readers = new Map()
    function value (labelText, key, current, options, parse = input => input) {
      const input = field(editor, labelText, key, current, options)
      readers.set(key, () => parse(input.value))
      return input
    }
    function json (labelText, key, current) {
      const input = field(editor, labelText, key, current ?? {})
      if (typeof current !== 'object') input.value = JSON.stringify(current ?? null)
      readers.set(key, () => JSON.parse(input.value))
    }
    editor.append(element('h4', node.id + ' · ' + node.type))
    if (node.type === 'action') {
      value('Tool', 'tool', node.tool)
      json('Arguments (JSON)', 'args', node.args)
    }
    if (node.type === 'condition') {
      const operator = field(editor, 'Comparison', 'operator', node.condition?.operator, ['eq', 'exists', 'lt', 'gt'])
      const left = field(editor, 'Left operand (JSON)', 'left', {})
      const right = field(editor, 'Right operand (JSON)', 'right', {})
      left.value = JSON.stringify(node.condition?.left ?? null)
      right.value = JSON.stringify(node.condition?.right ?? null)
      readers.set('condition', () => ({ operator: operator.value, left: JSON.parse(left.value),
        ...(operator.value !== 'exists' && { right: JSON.parse(right.value) }) }))
    }
    if (node.type === 'loop') {
      json('Items (JSON)', 'items', node.items)
      value('Maximum iterations', 'maxIterations', node.maxIterations, undefined, Number)
      editor.append(button('Edit loop body', () => { path = [...path, node.id]; selectedId = undefined; render() }, 'loop-body'))
    }
    if (node.type === 'human') value('Prompt', 'prompt', node.prompt)
    if (node.type === 'agent_decision') {
      value('Goal', 'goal', node.goal)
      value('Allowed tools (comma-separated)', 'tools', (node.tools || []).join(', '), undefined, input => input.split(',').map(word => word.trim()).filter(Boolean))
      value('Maximum turns', 'maxTurns', node.maxTurns, undefined, Number)
      json('Result fields (JSON)', 'outputs', node.outputs)
    }
    if (node.type === 'output') json('Output values (JSON)', 'value', node.value)
    if (node.type === 'condition') {
      value('When true', 'onTrue', node.onTrue, keys)
      value('When false', 'onFalse', node.onFalse, keys)
    } else if (node.type !== 'output' && node.type !== 'iteration_end') value('Next node', 'next', node.next, keys)
    if (node.type === 'action' || node.type === 'human') value('On failure', 'onFailure', node.onFailure, ['', ...keys], input => input || undefined)
    if (graph.nodes.length > 1 && node.id !== graph.entry) editor.append(button('Remove selected node', () => {
      graph.nodes.splice(graph.nodes.indexOf(node), 1)
      selectedId = undefined
      change()
    }, 'remove-node'))
    finish()
  }

  function newNode (id, type, graph) {
    const end = graph.nodes.find(node => ['output', 'iteration_end'].includes(node.type))?.id || graph.entry
    if (type === 'condition') return { id, type, condition: { operator: 'exists', left: null }, onTrue: end, onFalse: end }
    if (type === 'loop') return { id, type, items: [], maxIterations: 1, next: end,
      body: { entry: id + '-end', nodes: [{ id: id + '-end', type: 'iteration_end' }] } }
    if (type === 'human') return { id, type, prompt: 'Review the result', next: end }
    if (type === 'agent_decision') return { id, type, goal: 'Review the result', tools: [], outputs: {}, maxTurns: 1, next: end }
    if (type === 'output') return { id, type, value: {} }
    if (type === 'iteration_end') return { id, type }
    return { id, type, tool: 'browser.observe', args: { scope: 'summary' }, next: end }
  }

  function render () {
    root.replaceChildren()
    const graph = graphAtPath()
    if (!Array.isArray(graph?.nodes) || !graph.nodes.every(node => node && typeof node.id === 'string' && typeof node.type === 'string')) {
      root.append(element('p', 'The graph requires a workflow entry and a list of named nodes.'))
      return
    }
    root.append(element('h4', path.length ? 'Loop body · ' + path.at(-1) : 'Skill workflow'))
    if (path.length) root.append(button('Back to parent graph', () => { path.pop(); selectedId = undefined; render() }, 'parent'))
    if (issues.length) {
      const errors = element('ul')
      errors.dataset.graphIssues = ''
      for (const issue of issues) errors.append(element('li', [issue.node, issue.field, issue.code].filter(Boolean).join(' · ')))
      root.append(errors)
    }
    const entry = field(root, 'Entry node', 'entry', graph.entry, graph.nodes.map(node => node.id))
    entry.addEventListener('change', () => { graph.entry = entry.value; change() })
    const flow = element('ol')
    flow.className = 'studio-skill-flow'
    for (const node of graph.nodes) {
      const card = element('li')
      const selectNode = button(node.id + ' · ' + node.type, () => { selectedId = node.id; render() })
      selectNode.dataset.graphNode = node.id
      selectNode.setAttribute('aria-pressed', String(node.id === selectedId))
      card.append(selectNode)
      const exits = edges.filter(edge => typeof node[edge] === 'string').map(edge => `${edge} → ${node[edge]}`)
      if (exits.length) card.append(element('small', exits.join(' · ')))
      const nodeIssues = issues.filter(issue => issue.node === node.id)
      if (nodeIssues.length) card.append(element('small', nodeIssues.map(issue => issue.field + ' · ' + issue.code).join(' · ')))
      flow.append(card)
    }
    root.append(flow)
    const active = graph.nodes.find(node => node.id === selectedId)
    if (active) nodeEditor(root, graph, active)
    const { form: addForm, finish } = form(root, 'add-node', () => {
      const id = identifier.value.trim()
      if (!/^[a-z][a-zA-Z0-9_-]{0,49}$/.test(id) || graph.nodes.some(node => node.id === id)) throw new Error()
      graph.nodes.push(newNode(id, type.value, graph))
      selectedId = id
    }, 'Add node')
    const identifier = field(addForm, 'New node ID', 'new-node-id', '')
    const type = field(addForm, 'New node type', 'new-node-type', 'action', path.length ? [...types.slice(0, -1), 'iteration_end'] : types)
    finish()
    if (!path.length) {
      const metadata = element('details')
      metadata.append(element('summary', 'Version and permissions'))
      const values = input => input.split(',').map(item => item.trim()).filter(Boolean)
      const { form: settings, finish } = form(metadata, 'save-settings', () => {
        documentValue.version = version.value.trim()
        documentValue.name = name.value.trim()
        documentValue.context = { tab: 'selected', origins: values(context.value) }
        documentValue.permissions = { origins: values(origin.value), tools: values(tools.value) }
      }, 'Apply version and permissions')
      const version = field(settings, 'Version', 'version', documentValue.version)
      const name = field(settings, 'Name', 'name', documentValue.name)
      const context = field(settings, 'Context origins', 'context-origins', (documentValue.context?.origins || []).join(', '))
      const origin = field(settings, 'Allowed origins', 'permission-origins', (documentValue.permissions?.origins || []).join(', '))
      const tools = field(settings, 'Allowed tools', 'permission-tools', (documentValue.permissions?.tools || []).join(', '))
      finish()
      root.append(metadata)
      fieldSet(root, 'inputs', 'Parameters')
      fieldSet(root, 'outputs', 'Result fields')
    }
  }

  return {
    show (value, validationIssues = []) {
      documentValue = structuredClone(value ?? {})
      issues = validationIssues
      if (!graphAtPath()) path = []
      render()
    }
  }
}

import assert from 'node:assert/strict'
import {test} from 'node:test'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import manifest from '../component/component.json' with {type: 'json'}
import page from '../component/views/shortcuts.json' with {type: 'json'}
import en from '../component/locales/en.json' with {type: 'json'}
import zh from '../component/locales/zh-Hans.json' with {type: 'json'}
import {project} from './tools.mjs'

const runtime = new URL('../component/', import.meta.url)
const flatten = nodes => nodes.flatMap(node => [node, ...flatten(node.children ?? [])])
const layout = flatten(page.layout)

test('Opening the View reads nothing and a single explicit button requests each operation', () => {
  assert.deepEqual(manifest.views, [{id: 'shortcuts', name: 'Shortcuts', entry: 'views/shortcuts.json', requires: ['connector:shortcuts']}])
  assert.equal(page.presentationVersion, 4)
  assert.deepEqual(page.chat, [{mode: 'entry'}])
  assert.deepEqual(page.dataSources, [])
  assert.equal(page.refresh, undefined)
  assert.deepEqual(page.state, {text: ''})
  assert.deepEqual(page.actions.map(({id, operation, input}) => [id, operation, input]),
    [['inspect', 'inspect', {}], ['run', 'run', {text: '$state.text'}]])
  assert.deepEqual(layout.filter(n => n.action).map(n => [n.type, n.action]), [
    ['button', 'inspect'], ['result', 'inspect'], ['button', 'run'], ['result', 'run']
  ])
  assert.equal(layout[0].type, 'binding')
  assert.equal(layout[0].id, undefined)
  assert.deepEqual(layout.filter(n => n.id).map(n => [n.type, n.id]), [['multiline', 'text']])
  const [inspect, run] = layout.filter(n => n.type === 'result')
  assert.deepEqual(inspect.fields, ['name', 'purpose', 'inputType', 'outputType', 'applicationVersion'])
  assert.deepEqual(run.fields, ['outputType', 'text'])
  assert.equal(run.columns.text.format, 'text')
  assert.ok(layout.every(n => !['code', 'markdown', 'file', 'navigation'].includes(n.type) && !n.documents && !n.reference))
})

test('A chat entry cannot read the binding, disclose output or request a run', t => {
  const {dir, run} = project(t, runtime)
  for (const card of [
    {mode: 'entry', action: 'run'},
    {mode: 'entry', operation: 'inspect'},
    {mode: 'entry', input: {text: 'Sample'}},
    {mode: 'summary', connector: 'shortcuts', operation: 'inspect', layout: 'text', fields: ['name']},
    {mode: 'temporary', connector: 'shortcuts', operation: 'run', layout: 'text', fields: ['text']}
  ]) {
    writeFileSync(join(dir, 'component/views/shortcuts.json'), JSON.stringify({...page, chat: [card]}))
    assert.match(run(['validate'], 1).field, /chat\/0/)
  }
})

test('Only the View without chat validates with the previous host minimum', t => {
  const {dir, run} = project(t, runtime)
  const {chat, ...legacy} = page
  writeFileSync(join(dir, 'component/component.json'), JSON.stringify({...manifest, minAidesVersion: '0.8.2'}))
  assert.equal(run(['validate'], 1).code, 'version')
  writeFileSync(join(dir, 'component/views/shortcuts.json'), JSON.stringify(legacy))
  const info = run(['inspect'])
  assert.equal(info.chatPages, undefined)
  assert.deepEqual(info.hostRequirements, {apple: 1})
})

test('Both languages explain the risks before approval and how to handle an unknown outcome', () => {
  const risk = layout.findIndex(n => n.text === '@l10n:shortcuts.risk')
  const intent = layout.findIndex(n => n.type === 'button' && n.action === 'run')
  assert.ok(risk >= 0 && risk < intent)
  assert.ok(layout.some(n => n.text === '@l10n:shortcuts.reselect'))
  assert.ok(layout.some(n => n.text === '@l10n:shortcuts.recovery'))
  assert.match(en['shortcuts.risk'], /send data elsewhere/)
  assert.match(zh['shortcuts.risk'], /对外发送数据/)
  assert.match(en['shortcuts.recovery'], /won’t retry/)
  assert.match(zh['shortcuts.recovery'], /不会自动重试/)
  assert.deepEqual([page.title, page.emptyState, page.errorState, page.accessibility],
    ['@l10n:view.shortcuts.name', '@l10n:shortcuts.empty', '@l10n:shortcuts.error', '@l10n:shortcuts.accessibility'])
  for (const field of [page.title, page.emptyState, page.errorState, page.accessibility]) {
    const key = field.slice('@l10n:'.length)
    assert.ok(en[key]?.trim() && zh[key]?.trim())
    assert.notEqual(en[key], zh[key])
  }
  assert.equal(en['component.name'], manifest.name)
  assert.equal(en['component.description'], manifest.description)
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort())
})

test('Only the connector, native page, manifest and two complete locales ship', t => {
  const {dir, run} = project(t, runtime)
  const {files, locales} = run(['validate'])
  assert.deepEqual(files.sort(), [
    'component.json', 'connector/shortcuts.json', 'locales/en.json', 'locales/zh-Hans.json', 'views/shortcuts.json'
  ])
  assert.deepEqual(locales.unused, [])
  for (const language of ['en', 'zh-Hans']) assert.deepEqual(locales.coverage[language].missing, [])
  const archive = join('dist', run(['package']).filename)
  assert.deepEqual(run(['verify', archive, archive + '.sha256']).locales, locales)
  writeFileSync(join(dir, 'component/locales/fr.json'), JSON.stringify({'view.shortcuts.name': 'Raccourcis'}))
  const {coverage} = run(['locales']).locales
  assert.equal(coverage.fr.translated, 1)
  assert.ok(coverage.fr.missing.includes('shortcuts.risk'))
})

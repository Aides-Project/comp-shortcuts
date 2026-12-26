import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {test} from 'node:test'
import {project} from './tools.mjs'
import connector from '../component/connector/shortcuts.json' with {type: 'json'}
import contracts from './fixtures/contracts.json' with {type: 'json'}

const runtime = new URL('../component/', import.meta.url)
const cases = new URL('./fixtures/contracts.json', import.meta.url)

test('The selected Mac owns one opaque resource and only the View can act', t => {
  const {run} = project(t, runtime)
  const info = run(['inspect'])
  assert.equal(info.manifest.id, 'shortcuts')
  assert.equal(info.manifest.minAidesVersion, '0.8.3')
  assert.deepEqual(info.chatPages, ['views/shortcuts.json'])
  assert.deepEqual(info.hostRequirements, {apple: 1, chatSummary: 1})
  assert.deepEqual(connector.resources, [{id: 'apple', type: 'resource'}])
  assert.deepEqual(connector.operations.map(op => op.id), ['inspect', 'run'])
  for (const op of connector.operations) {
    const read = op.id === 'inspect'
    assert.deepEqual(op.resources, ['apple'])
    assert.deepEqual(op.effects, read ? ['read'] : ['execute', 'outbound'])
    assert.deepEqual(op.availability, ['view'])
    assert.deepEqual(op.execution, {adapter: 'host', capability: 'apple', version: 1,
      profile: {id: 'apple.shortcuts'}, action: read ? 'read' : 'execute'})
    assert.deepEqual(op.input.properties, read ? {} : {text: {type: 'string', maxLength: 4096}})
    assert.equal(op.input.additionalProperties, false)
    assert.equal(op.output.additionalProperties, false)
    assert.deepEqual(op.output.properties.stepsVerified, {type: 'boolean', enum: [false]})
    assert.deepEqual(op.output.required.toSorted(), Object.keys(op.output.properties).sort())
  }
  assert.equal(run(['test', 'component', cases.pathname]).cases, contracts.length)
})

test('Only bounded text crosses the operation boundary', t => {
  const {dir, run} = project(t, runtime)
  const rows = []
  for (const [key, limit] of [['input', 4096], ['output', 32768]]) {
    for (const n of [limit, limit + 1]) {
      const item = structuredClone(contracts.find(c => c.operation === 'run' && c.output?.text === 'Sample'))
      item[key].text = 'a'.repeat(n)
      item.expect = n === limit ? 'accept' : 'deny'
      rows.push(item)
    }
  }
  writeFileSync(join(dir, 'bounds.json'), JSON.stringify(rows))
  assert.equal(run(['test', 'component', 'bounds.json']).cases, rows.length)
})

test('Packaging refuses a weaker action, broader caller or incompatible host', t => {
  const {dir, run} = project(t, runtime)
  const path = join(dir, 'component/connector/shortcuts.json')
  for (const change of [
    op => op.effects.pop(),
    op => op.availability.push('agent'),
    op => op.availability.push('automation'),
    op => op.execution.action = 'read',
    op => op.input.additionalProperties = true,
    op => op.input.properties.command = {type: 'string'},
    op => op.execution.profile.id = 'apple.unknown'
  ]) {
    const copy = structuredClone(connector)
    change(copy.operations[1])
    writeFileSync(path, JSON.stringify(copy))
    assert.match(run(['package'], 1).field, /^connector\/shortcuts\.json#\/operations\/1\//)
  }
  writeFileSync(path, JSON.stringify(connector))
  const manifest = join(dir, 'component/component.json')
  writeFileSync(manifest, JSON.stringify({...JSON.parse(readFileSync(manifest)), minAidesVersion: '0.8.0'}))
  assert.equal(run(['package'], 1).code, 'version')
})

import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'lc-doc-check.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-lc-doc-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: missing comparison dates', () => {
  it('records LC-003 and LC-004 as skipped when the expiry date has no value', async () => {
    const material = {
      rows: [{ 单据种类: '发票', 交单日期: '2026-01-01', 最迟装运日: '2026-01-01', 有效期: '' }],
    }
    const report = await run(material, { onlyRules: ['LC-003', 'LC-004'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'LC-003' || issue.ruleId === 'LC-004')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'LC-003')).toBe(true)
    expect(report.skipped.some((entry) => entry.rule === 'LC-004')).toBe(true)
  })

  it('LC-004 title names the dates that are actually compared', async () => {
    const pack = await loadPack()
    const rule = pack.rules.find((entry) => entry.id === 'LC-004')
    expect(rule?.title).toBe('最迟装运日应不晚于信用证有效期')
  })
})

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'

const dir = mkdtempSync(join(tmpdir(), 'anon-prefs-'))
vi.mock('electron', () => ({ app: { getPath: () => dir } }))
const { loadPreferences, savePreferences } = await import('../src/main/preferences')

afterAll(() => rmSync(dir, { recursive: true, force: true }))
const write = (o: unknown) => writeFileSync(join(dir, 'preferences.json'), JSON.stringify(o))

describe('preferences', () => {
  it('ticks "Logá, podpisy a pečiatky" for a selection saved by 0.1.4 (images were always removed then)', () => {
    write({ types: ['OSOBA', 'IBAN'], outDir: null })
    expect(loadPreferences()?.types).toEqual(['OSOBA', 'IBAN', 'OBRAZOK'])
  })

  it('keeps it unticked once the user unticked it', () => {
    savePreferences({ types: ['OSOBA'], outDir: '/tmp/x' })
    expect(JSON.parse(readFileSync(join(dir, 'preferences.json'), 'utf8')).known).toContain('OBRAZOK')
    expect(loadPreferences()).toEqual({ types: ['OSOBA'], outDir: '/tmp/x' })
  })
})

const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { test } = require('uvu')
const assert = require('uvu/assert')
const { markdownMagic, blockTransformer, processFile } = require('./')

test('Main API', () => {
  assert.equal(typeof markdownMagic, 'function')
  assert.equal(typeof blockTransformer, 'function')
  assert.equal(typeof processFile, 'function')
})

for (const option of ['dry', 'plan', 'dryRun']) {
  test(`${option} previews changes without writing source or output files`, async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'markdown-magic-dry-'))
    const source = path.join(dir, 'source.md')
    const output = path.join(dir, 'out')
    const original = '<!-- docs example -->\nold\n<!-- /docs -->\n'
    try {
      await fs.writeFile(source, original)
      const { filesChanged, results } = await markdownMagic(source, {
        [option]: true,
        silent: true,
        output: { directory: output },
        outputFlatten: true,
        transforms: { example: () => 'new' },
      })

      assert.equal(filesChanged, [])
      assert.is(results[0].isChanged, true)
      assert.is(results[0].updatedContents, original.replace('old', 'new'))
      assert.is(await fs.readFile(source, 'utf8'), original)
      assert.equal(await fs.readdir(dir), ['source.md'])
    } finally {
      await fs.rm(dir, { recursive: true, force: true })
    }
  })
}

test.run()

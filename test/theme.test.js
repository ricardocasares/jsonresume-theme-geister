const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const test = require('node:test')
const { render } = require('..')

test('the npm archive contains only the theme and renders without the source tree', t => {
  const dir = mkdtempSync(join(tmpdir(), 'geister-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const [archive] = JSON.parse(execFileSync('npm', [
    'pack', '--ignore-scripts', '--json', '--pack-destination', dir
  ], { cwd: join(__dirname, '..'), encoding: 'utf8' }))
  assert.deepEqual(archive.files.map(file => file.path).sort(), [
    'OFL.txt', 'README.md', 'index.js', 'lucide-license.txt', 'package.json', 'style.css'
  ])
  execFileSync('tar', ['-xzf', join(dir, archive.filename), '-C', dir])
  const theme = require(join(dir, 'package'))
  const html = theme.render({ basics: { name: 'Alex Example' } })
  assert.match(html, /<h1>Alex Example<\/h1>/)
  assert.match(html, /@font-face/)
  assert.doesNotMatch(html, /<aside>|<img /)
  assert.equal(theme.pdfRenderOptions.format, 'A4')
})

test('work and skills render in separate columns', () => {
  const html = render({
    work: [{ name: 'Example', position: 'Engineer', location: { city: 'Lima', countryCode: 'PE' }, startDate: '2024-05' }],
    skills: [{ name: 'Programming', keywords: ['JavaScript'] }]
  })
  assert.match(html, /<div class="experience">.*<h2>Experience<\/h2>.*Engineer.*May 2024 – Present.*Example · Lima, Peru/s)
  assert.match(html, /<aside>.*<h2>Skills<\/h2>.*Programming.*JavaScript/s)
})

test('names are escaped and unsafe photo URLs are omitted', () => {
  const html = render({ basics: { name: '<Alex> & Co', image: 'javascript:alert(1)' } })
  assert.match(html, /<h1>&lt;Alex&gt; &amp; Co<\/h1>/)
  assert.doesNotMatch(html, /<img |javascript:alert/)
})

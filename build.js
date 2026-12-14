const { readFileSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')

// Keep the notices with the CSS when a résumé is exported as standalone HTML.
const read = file => readFileSync(join(__dirname, file), 'utf8')
const notices = ['OFL.txt', 'lucide-license.txt'].map(read).join('\n')
const styles = `/* ${notices} */\n${read('style.css')}`
writeFileSync(join(__dirname, 'styles.js'), `module.exports = ${JSON.stringify(styles)}\n`)

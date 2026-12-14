const { readFileSync } = require('node:fs')
const { join } = require('node:path')

// Load static assets once, keeping render() synchronous and independent of the network.
const licenses = ['OFL.txt', 'lucide-license.txt']
  .map(file => readFileSync(join(__dirname, file), 'utf8'))
  .join('\n')
const css = readFileSync(join(__dirname, 'style.css'), 'utf8')
const countries = new Intl.DisplayNames('en', { type: 'region' })
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value = '') => String(value ?? '').replace(/[&<>"']/g, c => entities[c])
const webUrl = url => /^https?:\/\//i.test(url) ? escape(url) : ''
const compact = parts => parts.filter(Boolean).join(' · ')

function link(url, label) {
  const href = webUrl(url)
  return href && label ? `<a href="${href}">${escape(label)}</a>` : escape(label)
}

function location(place) {
  if (typeof place === 'string') return place
  const { city, region, countryCode } = place ?? {}
  const country = /^[a-z]{2}$/i.test(countryCode) ? countries.of(countryCode) : countryCode
  return [city || region, country].filter(Boolean).join(', ')
}

function date(value) {
  const match = /^(\d{4})-(0[1-9]|1[0-2])(?:-\d{2})?$/.exec(value)
  return match ? `${months[Number(match[2]) - 1]} ${match[1]}` : escape(value)
}

function period({ startDate, endDate }) {
  if (!startDate) return date(endDate)
  return `${date(startDate)} – ${endDate ? date(endDate) : 'Present'}`
}

function photo(source, name) {
  if (!source) return ''
  const src = /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(source) ? escape(source) : webUrl(source)
  return src ? `<img class="portrait" src="${src}" alt="${name ? 'Portrait of ' + escape(name) : ''}">` : ''
}

function profile(url, fallback) {
  const label = url?.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') || fallback
  return link(url, label)
}

const appearance = `<fieldset class="appearance" aria-label="Color scheme">
  <label title="Light">
    <input type="radio" name="appearance" value="light" aria-label="Light">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  </label>
  <label title="Dark">
    <input type="radio" name="appearance" value="dark" aria-label="Dark">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
    </svg>
  </label>
  <label title="Use system setting">
    <input type="radio" name="appearance" value="system" aria-label="Use system setting" checked>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  </label>
</fieldset>
<script>
  // The radios work without storage, including in restricted file previews.
  const appearance = document.querySelector('.appearance')
  const key = 'resume.appearance'
  try {
    const saved = localStorage.getItem(key)
    for (const input of appearance.elements) {
      if (input.value === saved) input.checked = true
    }
  } catch {}
  appearance.addEventListener('change', event => {
    try { localStorage.setItem(key, event.target.value) } catch {}
  })
</script>`

function header(b) {
  const contacts = [
    escape(location(b.location)),
    b.email && `<a href="mailto:${escape(b.email)}">${escape(b.email)}</a>`,
    b.phone && `<a href="tel:${escape(b.phone)}">${escape(b.phone)}</a>`,
    profile(b.url),
    ...(b.profiles ?? []).map(p => profile(p.url, compact([p.network, p.username])))
  ].filter(Boolean).map(item => `<li>${item}</li>`).join('')
  return `<header>
    <div class="identity">
      ${photo(b.image, b.name)}
      <div class="nameplate">
        <h1>${escape(b.name || 'Résumé')}</h1>
        ${b.label ? `<p class="label">${escape(b.label)}</p>` : ''}
      </div>
    </div>
    ${b.label ? `<script>
      document.fonts.ready.then(() => {
        const nameplate = document.querySelector('.nameplate')
        const label = nameplate.querySelector('.label')
        // Measure both lines at the same size. The em ratio also scales in print.
        const range = document.createRange()
        function width(element) {
          range.selectNodeContents(element)
          return range.getBoundingClientRect().width
        }
        nameplate.style.whiteSpace = 'nowrap'
        label.style.fontSize = '1em'
        const ratio = width(nameplate.querySelector('h1')) / width(label)
        label.style.fontSize = ratio + 'em'
        nameplate.style.whiteSpace = ''
      })
    </script>` : ''}
    ${b.summary || contacts ? `<div class="columns overview">
      ${b.summary ? `<p class="intro">${escape(b.summary)}</p>` : ''}
      ${contacts ? `<ul class="contacts">${contacts}</ul>` : ''}
    </div>` : ''}
  </header>`
}

function highlights(items) {
  if (!items?.length) return ''
  return `<ul class="highlights">${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`
}

function keywords(items) {
  return items?.length ? `<p>${escape(items.join(', '))}</p>` : ''
}

function section(heading, items, item) {
  if (!items?.length) return ''
  return `<section><h2>${heading}</h2>${items.map(entry => `<article>${item(entry)}</article>`).join('\n')}</section>`
}

function role(entry) {
  const title = entry.position || entry.name
  const company = entry.position ? link(entry.url, entry.name) : ''
  const subtitle = compact([company, escape(location(entry.location)), escape(entry.entity)])
  const summary = entry.summary || entry.description
  return `<div class="role">
    <h3>${entry.position ? escape(title) : link(entry.url, title)}</h3>
    <span class="date">${period(entry)}</span>
  </div>
  ${subtitle ? `<div class="company">${subtitle}</div>` : ''}
  ${summary ? `<p>${escape(summary)}</p>` : ''}
  ${highlights(entry.highlights)}
  ${keywords(entry.keywords)}`
}

function topic(entry) {
  return `<h3>${escape(compact([entry.name, entry.level]))}</h3>${keywords(entry.keywords)}`
}

function credential(entry) {
  const title = entry.area || entry.title || entry.name || entry.institution
  const org = entry.awarder || entry.issuer || entry.publisher || entry.institution
  const when = date(entry.date || entry.releaseDate) || period(entry)
  return `<h3>${link(entry.url, title)}</h3>
    ${org && org !== title ? `<p class="organization">${escape(org)}</p>` : ''}
    ${entry.studyType ? `<p>${escape(entry.studyType)}</p>` : ''}
    ${entry.summary ? `<p>${escape(entry.summary)}</p>` : ''}
    ${when ? `<div class="date">${when}</div>` : ''}
    ${highlights(entry.courses)}`
}

function render(resume = {}) {
  const b = resume.basics ?? {}
  const main = [
    section('Experience', resume.work, role),
    section('Projects', resume.projects, role),
    section('Volunteering', resume.volunteer, role),
    section('Publications', resume.publications, credential),
    section('References', resume.references, r => `<h3>${escape(r.name)}</h3><p>${escape(r.reference)}</p>`)
  ].join('')
  const side = [
    section('Skills', resume.skills, topic),
    section('Languages', resume.languages, entry =>
      `<div class="language"><strong>${escape(entry.language)}</strong> ${escape(entry.fluency)}</div>`),
    section('Awards', resume.awards, credential),
    section('Education', resume.education, credential),
    section('Certificates', resume.certificates, credential),
    section('Interests', resume.interests, topic)
  ].join('')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(b.name || 'Résumé')}</title>
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  <style>
/* ${licenses} */
${css}</style>
</head>
<body>
  ${header(b)}
  <main class="columns">
    ${main ? `<div class="experience">${main}</div>` : ''}
    ${side ? `<aside>${side}</aside>` : ''}
  </main>
  ${appearance}
</body>
</html>\n`
}

module.exports = {
  render,
  supportsStructuredLocations: true,
  pdfRenderOptions: { mediaType: 'print', format: 'A4' }
}

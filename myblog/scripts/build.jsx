import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as runtime from 'react/jsx-runtime'
import { evaluate } from '@mdx-js/mdx'
import matter from 'gray-matter'
import { Marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import Prism from 'prismjs'
import 'prismjs/components/prism-markdown.js'
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import Site, { origin, sections, siteTitle } from '../src/Site.jsx'

const markdown = new Marked(markedHighlight({
  highlight(code, language) {
    const grammar = Prism.languages[language]
    return grammar ? Prism.highlight(code, grammar, language) : code
  },
}))
const out = 'public'
async function write(file, value) {
  const destination = path.join(out, file)
  await mkdir(path.dirname(destination), { recursive: true })
  await writeFile(destination, value)
}

async function loadEntry(file) {
  const { data, content } = matter(await readFile(path.join('content', file), 'utf8'))
  const [section] = file.split('/')
  const slug = file.replace(/\.(mdx|md)$/, '').replace(/\/index$/, '')
  const route = '/' + (section === 'blog' ? slug.slice('blog/'.length) : slug) + '/'
  let body
  if (file.endsWith('.mdx')) {
    const { default: Content } = await evaluate(content, {
      ...runtime, baseUrl: pathToFileURL(path.resolve('content', file)),
    })
    body = <Content />
  } else {
    body = <div dangerouslySetInnerHTML={{ __html: markdown.parse(content) }} />
  }
  return { ...data, section, path: route, body, date: String(data.date),
    title: data.title || data.venue || data.role,
    summary: data.description || (section === 'blog' ? content.trim().split(/\n\s*\n/)[0] : '') }
}

const files = await readdir('content', { recursive: true, withFileTypes: true })
const entries = []
for (const item of files.filter(item => item.isFile())) {
  const source = path.join(item.parentPath ?? item.path, item.name)
  const file = path.relative('content', source)
  if (/\.mdx?$/.test(file)) entries.push(await loadEntry(file))
  else {
    const assetPath = file.replace(/^blog\//, '')
    await cp(source, path.join(out, assetPath), { recursive: true })
  }
}
entries.sort((a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path))

function page(props) {
  return '<!doctype html>' + renderToStaticMarkup(<Site {...props} />)
}
for (const section of Object.keys(sections)) {
  const group = entries.filter(entry => entry.section === section)
  const archive = page({ section, entries: group })
  await write(section + '/index.html', archive)
  for (const entry of group) {
    const article = page({ section, entries: group, entry })
    await write(entry.path + 'index.html', article)
    // The previous research index also linked directly to each basename.
    if (section === 'research') await write('research/' + path.basename(entry.path) + '/index.html', article)
  }
}
await write('index.html', page({ section: 'home', entries }))
await write('404.html', page({ missing: true }))
await write('.nojekyll', '')
await cp('static', out, { recursive: true })
await cp('src/images/myface.jpg', path.join(out, 'myface.jpg'))
await cp('src/style.css', path.join(out, 'style.css'))
await mkdir(path.join(out, 'fonts'), { recursive: true })
for (const [family, weight] of [['space-grotesk', 600], ['ibm-plex-mono', 400], ['ibm-plex-sans', 400], ['ibm-plex-sans', 600]]) {
  const file = family + '-latin-' + weight + '-normal.woff2'
  const directory = 'node_modules/@fontsource/' + family
  await cp(path.join(directory, 'files', file), path.join(out, 'fonts', file))
  await cp(path.join(directory, 'LICENSE'), path.join(out, 'fonts', family + '-LICENSE.txt'))
}

function xml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
const items = entries.filter(entry => entry.section === 'blog').map(entry => {
  const url = xml(origin + entry.path)
  return '<item><title>' + xml(entry.title) + '</title><link>' + url + '</link><guid>' + url +
    '</guid><pubDate>' + new Date(entry.date).toUTCString() + '</pubDate><description>' + xml(entry.summary) +
    '</description><content:encoded>' + xml(renderToStaticMarkup(entry.body)) + '</content:encoded></item>'
})
await write('rss.xml', '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>' +
  xml(siteTitle) + '</title><link>' + origin + '</link><description>Blog posts by Sergey Madaminov</description>' + items.join('') + '</channel></rss>')

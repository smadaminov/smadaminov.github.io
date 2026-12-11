import React from 'react'

export const siteTitle = 'Little {{ Nerd }} Adventure'
export const sections = { blog: 'Blog', research: 'Research', books: 'Books', mathclub: 'Math Club' }
export const origin = 'https://smadaminov.github.io'

function DateLabel({ date }) {
  const label = date.length === 4 ? date : new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(date))
  return <time dateTime={date}>{label}</time>
}

function Metadata({ entry }) {
  return <>
    {entry.authors && <p>{entry.authors}</p>}
    {entry.type === 'paper' && <p>{entry.venue}. {entry.misc}</p>}
    {entry.type === 'service' && <p>{entry.role}</p>}
    {entry.courses && <ul>{entry.courses.map(course => <li key={course}>{course}</li>)}</ul>}
  </>
}

function Bio() {
  return <>
    <p>Hey, I’m Sergey. I’m a Senior Software Engineer at Ditto. Over the years, I’ve worked at Amazon, Microsoft, Google, Meta, VMware, and Cisco, among others.</p>
    <p>I’m neurodiverse, into all things computers, and I contribute to open source. Above all, I’m doing my best to be a good dad to my two beautiful daughters and a baby boy.</p>
    <a href="https://x.com/SegFaultSavant">@SegFaultSavant</a>
  </>
}

function Announcements({ updates }) {
  const byYear = new Map()
  for (const update of updates) {
    const year = update.date.slice(0, 4)
    if (!byYear.has(year)) byYear.set(year, [])
    byYear.get(year).push(update)
  }
  return <aside className="announcements" aria-labelledby="announcements-heading">
    <h2 id="announcements-heading">Announcements</h2>
    {Array.from(byYear, ([year, items], index) => <details key={year} open={index === 0}>
      <summary>{year}</summary>
      <ol>{items.map(update => <li key={update.path}>
        {update.date !== year && <DateLabel date={update.date} />}
        <h3>{update.title}</h3>
        {update.body}
      </li>)}</ol>
    </details>)}
  </aside>
}

function Home({ entries }) {
  const updates = entries.filter(entry => entry.section === 'announcements')
  const posts = entries.filter(entry => entry.section === 'blog')
  const featured = posts.find(entry => entry.path === '/ovs-patch/') || posts[0]
  const papers = entries.filter(entry => entry.type === 'paper').slice(0, 2)
  return <div className="home-layout">
    <div>
      <section className="intro">
        <div><h1>Little <span>{'{{ Nerd }}'}</span> Adventure</h1>
          <Bio />
        </div>
        <img src="/myface.jpg" width="208" height="208" alt="Sergey Madaminov" />
      </section>
      <section className="home-section"><div className="section-head"><h2>Writing</h2><a href="/blog/">Blog archive →</a></div>
          {featured && <article className="feature"><DateLabel date={featured.date} />
            <h3><a href={featured.path}>{featured.title}</a></h3>
            <p>{featured.summary}</p>
          </article>}
          <ul className="short-list">{posts.filter(entry => entry !== featured).map(entry =>
            <li key={entry.path}><a href={entry.path}>{entry.title}</a><DateLabel date={entry.date} /></li>)}</ul>
      </section>
      <section className="home-section"><div className="section-head"><h2>Selected research</h2><a href="/research/">All research →</a></div>
        <ul className="papers">{papers.map(entry => <li key={entry.path}><h3><a href={entry.path}>{entry.title}</a></h3>
          <small>{entry.venue} · {entry.date.slice(0, 4)}</small></li>)}</ul>
      </section>
    </div>
    {updates.length > 0 && <Announcements updates={updates} />}
  </div>
}

function EntryList({ entries, heading }) {
  return <section>{heading && <h2>{heading}</h2>}
    <ul className="entries">{entries.map(entry => <li key={entry.path}>
      <DateLabel date={entry.date} />
      <div><h3><a href={entry.path}>{entry.title}</a></h3>
        {entry.summary && <p>{entry.summary}</p>}
        <Metadata entry={entry} />
      </div>
    </li>)}</ul>
  </section>
}

function Archive({ section, entries }) {
  const groups = { paper: 'Publications', service: 'Service', teaching: 'Teaching' }
  return <>
    <h1>{section === 'blog' ? 'Blog posts' : sections[section]}</h1>
    {section === 'research'
      ? Object.entries(groups).map(([type, label]) => <EntryList key={type} heading={label} entries={entries.filter(entry => entry.type === type)} />)
      : <EntryList entries={entries} />}
  </>
}

function Article({ entry, entries }) {
  const index = entries.indexOf(entry)
  return <article className="article">
    <a className="back" href={'/' + entry.section + '/'}>← {sections[entry.section]}</a>
    <h1>{entry.title}</h1><DateLabel date={entry.date} />
    <Metadata entry={entry} />
    <div className="prose">{entry.body}</div>
    {entry.section === 'blog' && <nav className="siblings" aria-label="Adjacent posts">
      {entries[index + 1] && <a rel="prev" href={entries[index + 1].path}>← {entries[index + 1].title}</a>}
      {entries[index - 1] && <a rel="next" href={entries[index - 1].path}>{entries[index - 1].title} →</a>}
    </nav>}
  </article>
}

export default function Site({ section, entries, entry, missing = false }) {
  const title = missing ? '404 · Segmentation fault' : entry?.title || sections[section] || siteTitle
  const description = entry?.summary || title + ' by Sergey Madaminov'
  return <html lang="en"><head>
    <meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{section === 'home' ? siteTitle : title + ' | ' + siteTitle}</title><meta name="description" content={description} />
    <meta property="og:title" content={title} /><meta property="og:description" content={description} />
    <link rel="stylesheet" href="/style.css" /><link rel="icon" href="/favicon.ico" />
    <link rel="alternate" type="application/rss+xml" href="/rss.xml" title={siteTitle} />
  </head><body>
    <a className="skip" href="#main">Skip to content</a>
    <header className="mast"><div className="wrap">
      <a className="brand" href="/">Sergey Madaminov</a>
      <nav aria-label="Site">{Object.entries(sections).map(([key, label]) =>
        <a key={key} aria-current={key === section ? (entry ? 'location' : 'page') : undefined} href={'/' + key + '/'}>{label}</a>)}
      </nav>
    </div></header>
    <main className="wrap" id="main">{missing ? <><h1>{title}</h1><p>You tried to read a page at an address this blog never allocated.</p><a href="/">Back to the homepage</a></>
      : section === 'home' ? <Home entries={entries} /> : entry ? <Article entry={entry} entries={entries} /> : <Archive section={section} entries={entries} />}</main>
    <footer className="wrap">© {new Date().getUTCFullYear()} Sergey Madaminov <nav aria-label="Footer"><a href="https://github.com/smadaminov">GitHub ↗</a><a href="/rss.xml">RSS</a></nav></footer>
  </body></html>
}

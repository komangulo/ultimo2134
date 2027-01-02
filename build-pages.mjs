import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const read = file => readFileSync(file, 'utf8');
const html = read('dist/index.html');
const editions = JSON.parse(read('src/editions.json'));
const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const deployment = process.env.VERCEL_URL || '';
const site = editions.find(e => production === `${e.host}.vercel.app`)
  ?? editions.find(e => e.project && (production === `${e.project}.vercel.app` || deployment.startsWith(`${e.project}-`)))
  ?? editions[0];
const origin = `https://${site.host}.vercel.app`;
const shared = new URL(html.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin;
const guide = `/blog/${site.slug}`;
const routes = [...read('src/App.tsx').matchAll(/<Route\s+path="(\/[a-z0-9/-]*)"/g)].map(m => m[1]);
for (const [, slug] of read('src/pages/BlogPost.tsx').matchAll(/^  ['"]([a-z0-9-]+)['"]: \{/gm)) routes.push(`/blog/${slug}`);
if (!routes.includes('/') || !routes.includes('/blog') || routes.includes(guide)) throw Error('Review public routes');
routes.push(guide);
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const links = [];
for (const path of routes) {
  const unique = ['/', '/blog', guide].includes(path);
  const url = (unique ? origin : shared) + path;
  if (url.startsWith(origin + '/')) links.push(`  <url><loc>${url}</loc></url>`);
  const output = path === '/' ? 'dist/index.html' : `dist${path}.html`;
  mkdirSync(dirname(output), { recursive: true });
  let page = html.replace('<html ', `<html data-edition="${site.host}" `)
    .replace(/(<(?:link rel="canonical" href|meta (?:property="og:url"|name="twitter:url") content)=")[^"]+"/g, `$1${url}"`);
  if (unique) {
    const title = path === guide ? site.article : path === '/' ? site.title : `Blog · ${site.title}`;
    const description = path === guide ? site.body[0] : path === '/' ? site.lead : site.article;
    const content = path === guide ? site.body : path === '/' ? [site.lead, ...site.paragraphs] : [site.body[0]];
    const schema = JSON.stringify({'@context':'https://schema.org','@type':path === guide ? 'Article' : path === '/' ? 'WebPage' : 'Blog',name:title,description,url,inLanguage:'es'}).replaceAll('<','\\u003c');
    page = page.replace(/<title>.*?<\/title>/is, `<title>${escape(title)}</title>`)
      .replace(/<meta (?:name|property)="(?:keywords|description|og:description|og:title|twitter:description|twitter:title)"[^>]*>/gi, '')
      .replace('</head>', `<meta name="description" content="${escape(description)}" />\n<meta property="og:title" content="${escape(title)}" />\n<meta property="og:description" content="${escape(description)}" />\n<script type="application/ld+json">${schema}</script>\n</head>`)
      .replace('<div id="root"></div>', `<div id="root"><main><h1>${escape(title)}</h1>${content.map(p => `<p>${escape(p)}</p>`).join('')}<a href="${path === guide ? '/blog' : guide}">${path === guide ? 'Blog' : escape(site.article)}</a></main></div>`);
  }
  if (!page.includes(`rel="canonical" href="${url}"`) || !page.includes('data-edition=')) throw Error(path);
  writeFileSync(output, page);
}
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${links.join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `${read('dist/robots.txt').trimEnd()}\n\nSitemap: ${origin}/sitemap.xml\n`);

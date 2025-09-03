const http = require('http');
const https = require('https');

function escapeHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeUrl(address) {
  try {
    let url = address.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = 'http://' + url;
    }
    return new URL(url).href;
  } catch (e) {
    return null;
  }
}

function renderHtml(pairs) {
  const items = pairs
    .map(p => {
      const addr = escapeHtml(p.address);
      if (p.title === 'NO RESPONSE') {
        return `<li>${addr} - NO RESPONSE</li>`;
      }
      return `<li>${addr} - "${escapeHtml(p.title)}"</li>`;
    })
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"></head><body><h1> Following are the titles of given websites: </h1><ul>${items}</ul></body></html>`;
}

function fetchTitleWithCallbacks(url, cb, redirectsLeft = 5) {
  let called = false;
  const lib = url.startsWith('https') ? https : http;
  const req = lib.get(url, res => {
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      if (redirectsLeft <= 0) {
        done('NO RESPONSE');
        return;
      }
      const nextUrl = new URL(res.headers.location, url).href;
      res.resume();
      fetchTitleWithCallbacks(nextUrl, cb, redirectsLeft - 1);
      return;
    }

    if (res.statusCode !== 200) {
      res.resume();
      return done('NO RESPONSE');
    }

    res.setEncoding('utf8');
    let data = '';
    let total = 0;
    res.on('data', chunk => {
      data += chunk;
      total += chunk.length;
      if (total > 1_000_000) {
        req.destroy();
        return done('NO RESPONSE');
      }
      const match = data.match(/<title[^>]*>([^<]*)<\/title>/i);
      if (match) {
        res.destroy();
        return done(match[1].trim());
      }
    });
    res.on('end', () => done('NO RESPONSE'));
  });

  req.setTimeout(8000, () => {
    req.destroy();
    done('NO RESPONSE');
  });

  req.on('error', () => done('NO RESPONSE'));

  function done(title) {
    if (called) return;
    called = true;
    cb(title);
  }
}

function fetchTitlePromise(url) {
  return new Promise(resolve => {
    fetchTitleWithCallbacks(url, title => resolve(title));
  });
}

function parseAddressesFromReq(req) {
  const { searchParams } = new URL(req.url, 'http://localhost');
  return searchParams.getAll('address');
}

function isTitlesRoute(req) {
  const { pathname } = new URL(req.url, 'http://localhost');
  return req.method === 'GET' && pathname === '/I/want/title';
}

function sendHtml(res, html) {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
}

function send404(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
}

module.exports = {
  escapeHtml,
  normalizeUrl,
  renderHtml,
  fetchTitleWithCallbacks,
  fetchTitlePromise,
  parseAddressesFromReq,
  isTitlesRoute,
  sendHtml,
  send404
};

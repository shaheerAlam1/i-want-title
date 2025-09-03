const http = require('http');
const asyncLib = require('async');
const {
  parseAddressesFromReq,
  isTitlesRoute,
  sendHtml,
  send404,
  normalizeUrl,
  renderHtml,
  fetchTitleWithCallbacks
} = require('./helpers');

const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  if (!isTitlesRoute(req)) {
    return send404(res);
  }
  const addresses = parseAddressesFromReq(req);
  asyncLib.mapLimit(addresses, 8, (address, cb) => {
    const url = normalizeUrl(address);
    if (!url) {
      return cb(null, { address, title: 'NO RESPONSE' });
    }
    fetchTitleWithCallbacks(url, title => cb(null, { address, title }));
  }, (err, results) => {
    sendHtml(res, renderHtml(results || []));
  });
}).listen(PORT, () => console.log(`Server listening on ${PORT}`));

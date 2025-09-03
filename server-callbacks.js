const http = require('http');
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
  if (addresses.length === 0) {
    return sendHtml(res, renderHtml([]));
  }
  const results = Array(addresses.length);
  let pending = addresses.length;

  addresses.forEach((address, idx) => {
    const url = normalizeUrl(address);
    if (!url) {
      results[idx] = { address, title: 'NO RESPONSE' };
      if (--pending === 0) finish();
      return;
    }
    fetchTitleWithCallbacks(url, title => {
      results[idx] = { address, title };
      if (--pending === 0) finish();
    });
  });

  function finish() {
    sendHtml(res, renderHtml(results));
  }
}).listen(PORT, () => console.log(`Server listening on ${PORT}`));

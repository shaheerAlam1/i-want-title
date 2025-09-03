const http = require('http');
const {
  parseAddressesFromReq,
  isTitlesRoute,
  sendHtml,
  send404,
  normalizeUrl,
  renderHtml,
  fetchTitlePromise
} = require('./helpers');

const PORT = process.env.PORT || 3000;

http.createServer(async (req, res) => {
  if (!isTitlesRoute(req)) {
    return send404(res);
  }
  const addresses = parseAddressesFromReq(req);
  const promises = addresses.map(address => {
    const url = normalizeUrl(address);
    if (!url) {
      return Promise.resolve({ address, title: 'NO RESPONSE' });
    }
    return fetchTitlePromise(url).then(title => ({ address, title }));
  });
  const results = await Promise.all(promises);
  sendHtml(res, renderHtml(results));
}).listen(PORT, () => console.log(`Server listening on ${PORT}`));

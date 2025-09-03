const http = require('http');
const { from, of } = require('rxjs');
const { mergeMap, map, toArray } = require('rxjs/operators');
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

http.createServer((req, res) => {
  if (!isTitlesRoute(req)) {
    return send404(res);
  }
  const addresses = parseAddressesFromReq(req);
  from(addresses)
    .pipe(
      mergeMap(address => {
        const url = normalizeUrl(address);
        if (!url) {
          return of({ address, title: 'NO RESPONSE' });
        }
        return from(fetchTitlePromise(url)).pipe(map(title => ({ address, title })));
      }, { concurrency: 8 }),
      toArray()
    )
    .subscribe(results => {
      sendHtml(res, renderHtml(results));
    });
}).listen(PORT, () => console.log(`Server listening on ${PORT}`));

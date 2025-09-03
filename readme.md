# Node Title Fetcher — Test Guide

This project serves one route that fetches page titles for provided addresses, implemented in five control‑flow styles. All servers listen on `PORT=3000` by default.

## Install

```
npm install
```

## How to Run

Use a separate terminal for each variant. Stop with Ctrl+C.

```
npm run callbacks
npm run asyncjs
npm run promises
npm run await
npm run rxjs
```

## How to Test (per variant)

Open a second terminal and run the commands below while a server is running.

### 1) Callbacks (`npm run callbacks`)
- Success (multiple addresses):
  - `curl "http://localhost:3000/I/want/title?address=google.com&address=http://bing.com&address=www.dawn.com/events/"`
- Error handling (invalid host → NO RESPONSE):
  - `curl "http://localhost:3000/I/want/title?address=asdasdasd"`
- 404 check (non-matching route):
  - `curl -i "http://localhost:3000/anything-else" | head -n 1`  (expect `404`)

### 2) async.js (`npm run asyncjs`)
- Success (mixed schemes):
  - `curl "http://localhost:3000/I/want/title?address=google.com&address=http://bing.com&address=www.dawn.com/events/"`
- Error handling:
  - `curl "http://localhost:3000/I/want/title?address=bad-hostname-123"`
- 404 check:
  - `curl -i "http://localhost:3000/not-found" | head -n 1`

### 3) Promises (`npm run promises`)
- Success:
  - `curl "http://localhost:3000/I/want/title?address=example.com&address=https://www.wikipedia.org"`
- Error handling:
  - `curl "http://localhost:3000/I/want/title?address=::::"`
- 404 check:
  - `curl -i "http://localhost:3000/foo" | head -n 1`

### 4) Async/Await (`npm run await`)
- Success:
  - `curl "http://localhost:3000/I/want/title?address=google.com&address=www.github.com"`
- Error handling:
  - `curl "http://localhost:3000/I/want/title?address=does-not-exist.tld"`
- 404 check:
  - `curl -i "http://localhost:3000/unknown" | head -n 1`

### 5) RxJS (`npm run rxjs`)
- Success (concurrent fetching):
  - `curl "http://localhost:3000/I/want/title?address=google.com&address=http://bing.com&address=https://npmjs.com"`
- Error handling:
  - `curl "http://localhost:3000/I/want/title?address=invalid-host"`
- 404 check:
  - `curl -i "http://localhost:3000/health" | head -n 1`

## Expected Behavior
- The response is HTML with:
  - `<!doctype html>` and `<h1> Following are the titles of given websites: </h1>`
  - One `<li>` per input `address`, preserving order.
  - On success: `<li>{address} - \"{title}\"</li>`
  - On failure: `<li>{address} - NO RESPONSE</li>`
- Any non-`GET /I/want/title` route returns HTTP 404.

## Notes
- The server adds `http://` if scheme is missing, follows up to 5 redirects, times out in ~8s, and caps body at 1 MB. Title parsing stops early once `<title>` is found.

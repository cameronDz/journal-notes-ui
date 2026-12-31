// react-router uses TextEncoder and TextDecoder, which jsdom doesn't provide.
const { TextDecoder, TextEncoder } = require("node:util");

Object.assign(globalThis, { TextDecoder, TextEncoder });

// react-router's data router creates a Request for each navigation, and jsdom
// has none. No route has a loader or an action, so only these fields are read.
globalThis.Request ??= class Request {
  constructor(url, { method = "GET", signal } = {}) {
    this.method = method;
    this.signal = signal;
    this.url = String(url);
  }
};

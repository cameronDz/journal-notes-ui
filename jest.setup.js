// react-router uses TextEncoder and TextDecoder, which jsdom doesn't provide.
const { TextDecoder, TextEncoder } = require("node:util");

Object.assign(globalThis, { TextDecoder, TextEncoder });

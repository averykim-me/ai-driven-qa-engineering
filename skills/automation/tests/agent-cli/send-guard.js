// Injected into every page by Playwright MCP (--init-script).
// Blocks data-sending requests to the Toolshop API (contact messages, orders, payments, sign-up)
// so an agent can click Send / Confirm without leaving data on the public server.
(() => {
  const BLOCK = /practicesoftwaretesting\.com\/(messages|invoices|payment|users\/register|carts\/[^/]+\/checkout)/i;
  const isWrite = m => m && !/^(GET|HEAD|OPTIONS)$/i.test(m);
  const note = (m, u) => {
    try { (window.__blockedWrites = window.__blockedWrites || []).push(`${m} ${u}`); } catch (e) {}
    console.warn(`[send-guard] blocked ${m} ${u}`);
  };
  const open = XMLHttpRequest.prototype.open;
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u, ...rest) { this.__m = m; this.__u = String(u); return open.call(this, m, u, ...rest); };
  XMLHttpRequest.prototype.send = function (body) {
    if (isWrite(this.__m) && BLOCK.test(this.__u)) {
      note(this.__m, this.__u);
      setTimeout(() => { try { this.dispatchEvent(new Event('error')); this.dispatchEvent(new Event('loadend')); } catch (e) {} }, 0);
      return;
    }
    return send.call(this, body);
  };
  const f = window.fetch;
  window.fetch = function (input, init) {
    const u = typeof input === 'string' ? input : (input && input.url) || '';
    const m = (init && init.method) || (input && input.method) || 'GET';
    if (isWrite(m) && BLOCK.test(u)) { note(m, u); return Promise.reject(new TypeError('blocked by send-guard')); }
    return f.apply(this, arguments);
  };
})();

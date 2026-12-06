(function () {
  const MIN_RECONNECT_MS = 500;
  const MAX_RECONNECT_MS = 30_000;
  const TOMBSTONE_AFTER_MS = 15_000; // show the "paused" overlay after this long disconnected

  // Pure: next backoff delay (doubles, capped). Exported for unit tests.
  function nextReconnectDelay(current, max) {
    return Math.min(current * 2, max);
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { nextReconnectDelay, MIN_RECONNECT_MS, MAX_RECONNECT_MS, TOMBSTONE_AFTER_MS };
  }

  // Everything below is browser-only; bail out when loaded in Node (tests).
  if (typeof window === 'undefined') return;

  let ws = null;
  let eventQueue = [];
  let reconnectDelay = MIN_RECONNECT_MS;
  let reconnectTimer = null;
  let disconnectedSince = null;
  let isEverConnected = false;
  let isTombstoneShown = false;

  function sessionKey() {
    try {
      return globalThis.sessionStorage && sessionStorage.getItem('brainstorm-session-key');
    } catch {}
    return null;
  }

  function websocketUrl() {
    const key = sessionKey();
    return 'ws://' + location.host + (key ? '/?key=' + encodeURIComponent(key) : '');
  }

  function reloadAfterRecovery() {
    const key = sessionKey();
    if (key) {
      location.replace('/?key=' + encodeURIComponent(key));
    } else {
      location.reload();
    }
  }

  // Reflect connection state in the frame's status pill (absent on full-doc screens).
  function setStatus(state) {
    const element = document.querySelector('.status');
    if (!element) return;
    const map = {
      connecting: ['Connecting…', 'var(--text-tertiary)'],
      connected: ['Connected', 'var(--success)'],
      reconnecting: ['Reconnecting…', 'var(--warning)'],
      disconnected: ['Disconnected', 'var(--error)']
    };
    const [text, color] = map[state] || map.disconnected;
    element.textContent = text;
    element.style.setProperty('--status-color', color);
  }

  // Self-styled so it works on framed and full-document screens alike.
  function showTombstone() {
    if (isTombstoneShown) return;
    isTombstoneShown = true;
    const element = document.createElement('div');
    element.id = 'bs-tombstone';
    element.style.cssText =
      'position:fixed;inset:0;z-index:99999;display:flex;' +
      'align-items:center;justify-content:center;padding:2rem;text-align:center;' +
      'background:rgba(20,20,22,0.92);color:#f5f5f7;font-family:system-ui,sans-serif';
    element.innerHTML =
      '<div style="max-width:480px">' +
      '<h2 style="margin:0 0 .5rem;font-weight:600">Companion paused</h2>' +
      '<p style="margin:0;opacity:.85">This brainstorm companion has stopped. ' +
      'Ask your coding agent to bring it back — this page reconnects automatically.</p></div>';
    if (document.body) document.body.append(element);
  }

  function connect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    setStatus(isEverConnected ? 'reconnecting' : 'connecting');
    ws = new WebSocket(websocketUrl());

    ws.addEventListener('open', () => {
      const recovered = isTombstoneShown;
      isEverConnected = true;
      disconnectedSince = null;
      reconnectDelay = MIN_RECONNECT_MS;
      isTombstoneShown = false;
      setStatus('connected');
      eventQueue.forEach((e) => ws.send(JSON.stringify(e)));
      eventQueue = [];
      // Recovered from a tombstoned outage (e.g. the server restarted on the same
      // port) — reload through the keyed bootstrap when possible so the cookie is
      // refreshed before the visible URL returns to bare /.
      if (recovered) reloadAfterRecovery();
    });

    ws.onmessage = (message) => {
      let data;
      try {
        data = JSON.parse(message.data);
      } catch {
        return;
      }
      if (data.type === 'reload') location.reload();
    };

    ws.addEventListener('close', () => {
      ws = null;
      if (disconnectedSince === null) disconnectedSince = Date.now();
      if (Date.now() - disconnectedSince >= TOMBSTONE_AFTER_MS) {
        setStatus('disconnected');
        showTombstone();
      } else {
        setStatus('reconnecting');
      }
      reconnectTimer = setTimeout(connect, reconnectDelay);
      reconnectDelay = nextReconnectDelay(reconnectDelay, MAX_RECONNECT_MS);
    });

    // Let onclose own reconnection so we don't schedule it twice.
    ws.onerror = () => {
      try {
        ws.close();
      } catch {}
    };
  }

  function sendEvent(event) {
    event.timestamp = Date.now();
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(event));
    } else {
      eventQueue.push(event);
    }
  }

  // Capture clicks on choice elements
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-choice]');
    if (!target) return;

    sendEvent({
      type: 'click',
      text: target.textContent.trim(),
      choice: target.dataset.choice,
      id: target.id || null
    });
  });

  // Frame UI: selection tracking
  globalThis.selectedChoice = null;

  globalThis.toggleSelect = function (element) {
    const container = element.closest('.options') || element.closest('.cards');
    const multi = container && container.dataset.multiselect !== undefined;
    if (container && !multi) {
      container.querySelectorAll('.option, .card').forEach((o) => o.classList.remove('selected'));
    }
    if (multi) {
      element.classList.toggle('selected');
    } else {
      element.classList.add('selected');
    }
    globalThis.selectedChoice = element.dataset.choice;
  };

  // Expose API for explicit use
  globalThis.brainstorm = {
    send: sendEvent,
    choice: (value, metadata = {}) => sendEvent({ type: 'choice', value, ...metadata })
  };

  connect();
})();

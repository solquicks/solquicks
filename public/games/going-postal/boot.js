
(() => {
  const boot = document.getElementById('boot');
  const stage = document.getElementById('stage');
  const hint = document.getElementById('hint');
  const retry = document.getElementById('retry');
  retry.onclick = () => location.reload();
  function fail(error) {
    if (!boot.isConnected || boot.dataset.failed) return;
    boot.dataset.failed = "true";
    const message = String(error?.message || error || '');
    if (/webgl|graphics context/i.test(message)) {
      stage.textContent = 'This window couldn’t start 3D graphics (WebGL 2).';
      hint.textContent = 'Open the game in desktop Chrome. In Settings → System, turn on graphics acceleration if available, then relaunch Chrome and reopen the game.';
    } else {
      stage.textContent = 'The game stopped while ' + stage.textContent.toLowerCase().replace(/…$/, '') + '.';
      hint.textContent = 'Open this page in desktop Chrome. If this happens again, send a screenshot of this window. ' + message.slice(0,140);
    }
    retry.hidden = false;
  }
  addEventListener('error', e => fail(e.error || e.message));
  addEventListener('unhandledrejection', e => fail(e.reason));
  setTimeout(() => {
    if (boot.isConnected && retry.hidden) {
      hint.textContent = 'Taking longer than expected. If the menu doesn’t appear, open this page in desktop Chrome or try again.';
      retry.hidden = false;
    }
  }, 45000);
})();

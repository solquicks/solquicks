// Shows the emoji placeholder when a game thumbnail does not load.
// This used to be an inline onerror attribute, which the games policy blocks:
// script-src has no 'unsafe-hashes', so inline handlers never run. Chrome 153
// let it through quietly; Chrome 159 enforces it, so the fallback stopped
// working for real visitors on current Chrome.
(function () {
  function fallback(img) {
    var alt = img.nextElementSibling;
    if (!alt) return;
    img.style.display = 'none';
    alt.style.display = 'flex';
  }

  var imgs = document.querySelectorAll('.game-thumb img');
  for (var i = 0; i < imgs.length; i++) {
    var img = imgs[i];
    // The script is deferred, so an image may have failed before this runs:
    // a finished load with no pixels is a failed load.
    if (img.complete && img.naturalWidth === 0) {
      fallback(img);
      continue;
    }
    img.addEventListener('error', function () {
      fallback(this);
    });
  }
})();

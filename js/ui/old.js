/* Older browsers. Safari 15, the last one an iPad Air 2 can have, can't draw rounded boxes on a canvas. Loads before any drawing. */
(function () {
  [window.CanvasRenderingContext2D, window.Path2D].forEach(function (C) { if (C && !C.prototype.roundRect) C.prototype.roundRect = box; });
  function box (x, y, w, h, r) { // one radius, or four starting at the top left
    var a = Array.isArray(r) ? r : [r || 0], most = Math.min(Math.abs(w), Math.abs(h)) / 2, k = function (i) { return Math.min(most, a[i % a.length] || 0); };
    var tl = k(0), tr = k(1), br = k(2), bl = a.length === 3 ? k(1) : k(3);
    this.moveTo(x + tl, y); this.arcTo(x + w, y, x + w, y + h, tr); this.arcTo(x + w, y + h, x, y + h, br); this.arcTo(x, y + h, x, y, bl); this.arcTo(x, y, x + w, y, tl); this.closePath();
  }
})();

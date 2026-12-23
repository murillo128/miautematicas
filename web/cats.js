/* Miautemáticas plush kitten characters.
   The original six characters use 3 x 2 atlases; four new friends use 2 x 2
   atlases. SVG cropping keeps the original artwork intact and fully local. */
(function () {
  'use strict';
  var variants = ['ginger', 'tuxedo', 'gray', 'cream', 'calico', 'brown', 'black', 'white', 'siamese', 'tabby', 'ponyo', 'shamsa'];
  var moods = ['idle', 'think', 'happy', 'sleep', 'wave'];
  var serial = 0;
  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character];
    });
  }
  function render(options) {
    var opts = options || {};
    var index = variants.indexOf(opts.variant);
    if (index < 0) index = 0;
    var variant = variants[index];
    var mood = moods.indexOf(opts.mood) >= 0 ? opts.mood : 'idle';
    var id = 'miau-plush-' + (++serial);
    // Twelve viewBox units of transparent breathing room prevent clipped ears
    // during the very small whole-body tilts and the happy bounce.
    var extra = index >= 6;
    var duo = index >= 10;
    var cellIndex = duo ? index - 10 : extra ? index - 6 : index;
    var columns = extra ? 2 : 3;
    var atlasPrefix = extra ? 'cats-extra-' : 'cats-';
    var x = 12 - (cellIndex % columns) * 296;
    var y = 12 - Math.floor(cellIndex / columns) * 296;
    var leftEye = duo ? (cellIndex ? 109 : 130) : extra ? 119 : 104;
    var rightEye = duo ? (cellIndex ? 176 : 200) : extra ? 209 : 205;
    var eyeBox = duo ? 'cy="' + (cellIndex ? 144 : 136) + '" rx="33" ry="30"' : 'cy="124" rx="45" ry="42"';
    function frame(name, attributes) {
      // Ponyo and Shamsa share one sheet with a row per expression.
      if (duo) {
        var row = ['idle', 'blink', 'happy'].indexOf(name);
        return '<image class="cat-raster" href="art/cats-duo.png" x="' + x + '" y="' + (12 - row * 296) + '" width="592" height="888" preserveAspectRatio="none"/>';
      }
      return '<image class="cat-raster" href="art/' + atlasPrefix + name + '.png" x="' + x + '" y="' + y + '" width="' + (columns * 296) + '" height="592" preserveAspectRatio="none"' + (attributes || '') + '/>';
    }
    var size = Number(opts.size);
    var sizeAttribute = isFinite(size) && size > 0 ? ' style="width:' + Math.min(size, 2000) + 'px;max-width:100%"' : '';
    var neutral = '<g class="cat-neutral">' + frame('idle') +
      '<g class="cat-eyelids' + (mood === 'sleep' ? ' cat-eyelids--asleep' : '') + '" mask="url(#' + id + '-eyes)">' + frame('blink') + '</g></g>';
    // Only the eyelid region changes during a blink. The fur, body and outer
    // silhouette remain the idle frame, avoiding a whole-character flash.
    var character = mood === 'happy' ? frame('happy') : neutral;
    if (mood === 'wave') character += '<g class="cat-greeting">' + frame('happy') + '</g>';
    var accent = mood === 'think' ? '<g class="cat-thought" aria-hidden="true"><circle cx="264" cy="42" r="3" fill="#A0BCA7"/><circle cx="276" cy="28" r="4.3" fill="#C3D7BA"/><circle cx="290" cy="16" r="5.4" fill="#E6CD7B"/></g>' :
      mood === 'sleep' ? '<g class="cat-snooze" fill="none" stroke="#839F9A" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M261 64 H271 L261 75 H271 M277 35 H292 L278 51 H293"/></g>' : '';
    return '<svg class="cat-art cat-art--' + variant + ' cat-art--' + mood + '" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + escapeText(opts.label || 'Un gatito de peluche simpático') + '" focusable="false"' + sizeAttribute + '>' +
      '<defs><clipPath id="' + id + '-cell"><rect x="12" y="12" width="296" height="296"/></clipPath>' +
      '<radialGradient id="' + id + '-feather"><stop offset="78%" stop-color="white"/><stop offset="100%" stop-color="black"/></radialGradient>' +
      '<mask id="' + id + '-eyes" x="0" y="0" width="320" height="320" maskUnits="userSpaceOnUse"><ellipse cx="' + leftEye + '" ' + eyeBox + ' fill="url(#' + id + '-feather)"/><ellipse cx="' + rightEye + '" ' + eyeBox + ' fill="url(#' + id + '-feather)"/></mask></defs>' +
      '<g class="cat-whole"><g class="cat-pose"><g clip-path="url(#' + id + '-cell)">' + character + '</g></g></g>' + accent + '</svg>';
  }
  window.CatArt = Object.freeze({render: render, variants: Object.freeze(variants)});
}());

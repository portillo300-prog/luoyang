/* Small ink-and-watercolor style objects drawn as SVG, placed beside the story text.
   Placeholders until the Canva cut-outs are brought in. */
(function () {
  var ink = 'stroke="#3a332c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  function wrap(inner, label) {
    return '<svg viewBox="0 0 120 100" role="img" aria-label="' + label + '"><defs><filter id="wc"><feTurbulence baseFrequency="0.9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></defs><g filter="url(#wc)">' + inner + '</g></svg>';
  }
  window.ART = {
    cup: wrap('<ellipse cx="60" cy="40" rx="34" ry="9" fill="#cfe3d3" ' + ink + '/><path d="M26 40 Q30 82 60 84 Q90 82 94 40" fill="#bcd8c4" ' + ink + '/><path d="M40 37 q6 -3 12 0" stroke="#c0445a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M78 36 l4 6 l-3 4" fill="none" ' + ink + '/>', 'teacup'),
    key: wrap('<circle cx="34" cy="50" r="16" fill="#e3c27a" ' + ink + '/><circle cx="34" cy="50" r="6" fill="#f4ecdd" ' + ink + '/><path d="M50 50 H100 M88 50 v10 M96 50 v8" fill="none" ' + ink + '/>', 'key'),
    note: wrap('<path d="M24 18 H92 L98 26 V84 H24 Z" fill="#f7f1e3" ' + ink + '/><path d="M34 36 H86 M34 48 H80 M34 60 H84 M34 72 H62" stroke="#8a7f70" stroke-width="2" stroke-linecap="round"/>', 'note'),
    box: wrap('<path d="M14 44 L60 30 L106 44 L60 58 Z" fill="#a06a4a" ' + ink + '/><path d="M14 44 V72 L60 88 V58 M106 44 V72 L60 88" fill="#8a5a3c" ' + ink + '/><ellipse cx="44" cy="44" rx="11" ry="5" fill="#b5523b" ' + ink + '/><ellipse cx="76" cy="44" rx="11" ry="5" fill="#b5523b" ' + ink + '/>', 'box'),
    teapot: wrap('<ellipse cx="58" cy="58" rx="32" ry="24" fill="#b07a5a" ' + ink + '/><path d="M90 52 Q108 40 104 30" fill="none" ' + ink + '/><path d="M26 50 Q8 56 18 70 Q24 74 30 66" fill="none" ' + ink + '/><ellipse cx="58" cy="34" rx="14" ry="5" fill="#9a6a4c" ' + ink + '/><circle cx="58" cy="27" r="4" fill="#9a6a4c" ' + ink + '/>', 'teapot'),
    tea: wrap('<rect x="36" y="22" width="48" height="62" rx="6" fill="#7d9c86" ' + ink + '/><rect x="36" y="16" width="48" height="10" rx="3" fill="#5e7a66" ' + ink + '/><text x="60" y="62" font-size="20" text-anchor="middle" fill="#f4ecdd" font-family="serif">乌龙</text>', 'oolong tea tin'),
    breakfast: wrap('<path d="M20 52 H70 Q68 84 45 84 Q22 84 20 52 Z" fill="#f1e6cc" ' + ink + '/><ellipse cx="45" cy="52" rx="25" ry="6" fill="#efe2c2" ' + ink + '/><path d="M74 30 Q84 26 92 32 L104 76 Q96 82 86 78 Z" fill="#d9a85a" ' + ink + '/><path d="M80 40 L94 74" stroke="#b9853e" stroke-width="2"/>', 'soy milk and fried dough stick'),
    radio: wrap('<rect x="16" y="30" width="88" height="54" rx="8" fill="#c99a6a" ' + ink + '/><circle cx="42" cy="57" r="16" fill="#8a6a4c" ' + ink + '/><path d="M66 46 H94 M66 54 H94 M66 62 H94" stroke="#3a332c" stroke-width="2"/><path d="M80 30 L96 12" ' + ink + '/>', 'old radio')
  };
})();

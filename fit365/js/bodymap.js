/* Stylised front/back muscle map. BODYMAP.svg(view, highlight, selected) returns markup;
   muscle shapes carry data-m="<muscle id>" so the app can make them clickable. */
(function () {
  const mirror = (pts) => pts.map(([x, y]) => [100 - x, y]);
  const poly = (pts) => pts.map((p) => p.join(',')).join(' ');

  // Silhouette (drawn under the muscles)
  function base() {
    const limb = (x1, y1, x2, y2, w) =>
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}" class="bm-sil" stroke-linecap="round"/>` +
      `<line x1="${100 - x1}" y1="${y1}" x2="${100 - x2}" y2="${y2}" stroke-width="${w}" class="bm-sil" stroke-linecap="round"/>`;
    return (
      `<circle cx="50" cy="14" r="9.5" class="bm-silf"/>` +
      `<line x1="50" y1="22" x2="50" y2="31" stroke-width="9" class="bm-sil"/>` +
      `<path d="M32,32 Q50,27 68,32 L66,58 Q63,78 62,96 L38,96 Q37,78 34,58 Z" class="bm-silf"/>` +
      limb(31, 36, 26, 64, 11) + limb(26, 64, 21, 94, 8.5) + `<circle cx="20" cy="99" r="4" class="bm-silf"/><circle cx="80" cy="99" r="4" class="bm-silf"/>` +
      limb(42, 98, 41, 146, 16) + limb(41, 146, 41, 184, 10.5) + limb(41, 186, 36, 189, 5)
    );
  }

  // Each entry: [muscleId, shapeMarkup]. Shapes for the left side are mirrored.
  function sym(id, pts) { return [[id, `<polygon points="${poly(pts)}"/>`], [id, `<polygon points="${poly(mirror(pts))}"/>`]]; }
  function symE(id, cx, cy, rx, ry, rot = 0) {
    return [
      [id, `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"/>`],
      [id, `<ellipse cx="${100 - cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${-rot} ${100 - cx} ${cy})"/>`],
    ];
  }

  const FRONT = [
    ...sym('traps', [[44, 26], [47, 25], [47, 31], [38, 31]]),
    ...symE('front_delts', 31.5, 38, 5.5, 7, 15),
    ...symE('side_delts', 27.5, 37, 2.6, 6, 18),
    ...sym('chest', [[49, 34], [37, 34], [34, 43], [37, 50], [44, 53], [49, 51]]),
    ...symE('biceps', 27, 54, 4.2, 9, 9),
    ...symE('forearms', 23.5, 79, 3.8, 11, 10),
    ['abs', `<rect x="43.5" y="55" width="13" height="35" rx="4"/>`],
    ...sym('obliques', [[37, 55], [42.5, 57], [42.5, 89], [39, 90], [36, 72]]),
    ...symE('quads', 40.5, 122, 6.8, 21, 2),
    ...sym('adductors', [[46.5, 100], [49.5, 102], [48, 130], [45.5, 120]]),
    ...symE('calves', 40, 165, 3.8, 13, 0),
  ];
  const BACK = [
    ['traps', `<polygon points="50,24 37,33 44,44 50,60 56,44 63,33"/>`],
    ...symE('rear_delts', 31.5, 38, 5.5, 7, 15),
    ...symE('triceps', 27, 54, 4.3, 9.5, 9),
    ...sym('lats', [[44, 45], [36, 44], [35, 58], [40, 76], [47, 70]]),
    ...symE('forearms', 23.5, 79, 3.8, 11, 10),
    ...sym('lower_back', [[45, 70], [49, 64], [49, 92], [43, 92]]),
    ...symE('glutes', 42.5, 103, 8, 9, 0),
    ...symE('hamstrings', 41, 130, 6.6, 17, 2),
    ...symE('calves', 40.5, 162, 5.2, 12, 0),
  ];

  function svg(view, hl, selected) {
    const parts = view === 'back' ? BACK : FRONT;
    const p1 = new Set((hl && hl.primary) || []), p2 = new Set((hl && hl.secondary) || []);
    let s = base();
    for (const [id, shape] of parts) {
      const cls = ['bm-m', p1.has(id) ? 'm1' : p2.has(id) ? 'm2' : '', selected === id ? 'sel' : ''].join(' ');
      s += shape.replace(/^<(\w+)/, `<$1 class="${cls}" data-m="${id}"`);
    }
    return `<svg class="bodymap" viewBox="10 2 80 192" role="img" aria-label="${view} muscle map">${s}</svg>`;
  }

  window.BODYMAP = { svg };
})();

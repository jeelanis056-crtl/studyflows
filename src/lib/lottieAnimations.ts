/**
 * Lightweight, self-contained valid Lottie JSON animations for StudyAI.
 * No external CDN requests required — works smoothly offline and in production.
 */

export const mascotOrbLottie = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 90,
  w: 160,
  h: 160,
  nm: 'StudyAI Orbit',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'Outer Ring',
      sr: 1,
      ks: {
        o: { a: 0, k: 72 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0], e: [360] },
            { t: 90, s: [360] },
          ],
        },
        p: { a: 0, k: [80, 80, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'gr',
          it: [
            { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [132, 132] }, nm: 'Ellipse' },
            {
              ty: 'st',
              c: { a: 0, k: [0.388, 0.4, 0.945, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 4 },
              d: [
                { n: 'd', nm: 'dash', v: { a: 0, k: 22 } },
                { n: 'g', nm: 'gap', v: { a: 0, k: 14 } },
              ],
              lc: 2,
              nm: 'Stroke',
            },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
          nm: 'Ring Group',
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'Inner Pulse Ring',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [45], e: [95] },
            { t: 45, s: [95], e: [45] },
            { t: 90, s: [45] },
          ],
        },
        r: {
          a: 1,
          k: [
            { t: 0, s: [360], e: [0] },
            { t: 90, s: [0] },
          ],
        },
        p: { a: 0, k: [80, 80, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [94, 94, 100], e: [106, 106, 100] },
            { t: 45, s: [106, 106, 100], e: [94, 94, 100] },
            { t: 90, s: [94, 94, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: 'gr',
          it: [
            { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [102, 102] }, nm: 'Ellipse' },
            {
              ty: 'st',
              c: { a: 0, k: [0.133, 0.827, 0.933, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 3 },
              d: [
                { n: 'd', nm: 'dash', v: { a: 0, k: 40 } },
                { n: 'g', nm: 'gap', v: { a: 0, k: 18 } },
              ],
              lc: 2,
              nm: 'Stroke',
            },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
          nm: 'Inner Group',
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
};

export const sparklePulseLottie = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 60,
  w: 64,
  h: 64,
  nm: 'Sparkle',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'Star',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [60], e: [100] },
            { t: 30, s: [100], e: [60] },
            { t: 60, s: [60] },
          ],
        },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0], e: [90] },
            { t: 60, s: [90] },
          ],
        },
        p: { a: 0, k: [32, 32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [82, 82, 100], e: [108, 108, 100] },
            { t: 30, s: [108, 108, 100], e: [82, 82, 100] },
            { t: 60, s: [82, 82, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: 'gr',
          it: [
            {
              ty: 'sr',
              sy: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 7 },
              or: { a: 0, k: 22 },
              is: { a: 0, k: 0 },
              os: { a: 0, k: 0 },
              nm: 'Sparkle Star',
            },
            { ty: 'fl', c: { a: 0, k: [0.659, 0.333, 0.969, 1] }, o: { a: 0, k: 100 }, nm: 'Fill' },
            { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
          nm: 'Star Group',
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
    },
  ],
};

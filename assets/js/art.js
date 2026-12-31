/* ============================================================
   art.js — petit moteur de dessin SVG
   Tout est dessiné à la main en SVG : décors, personnages,
   accessoires et bulles de BD. Aucune image externe.
   ============================================================ */
(function (global) {
  'use strict';

  var INK = '#3a2a22';
  var VW = 800, VH = 560;
  var uid = 0;

  /* ---------- utilitaires couleur ---------- */
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function f(v) {
      var x = amt < 0 ? v * (1 + amt) : v + (255 - v) * amt;
      return Math.max(0, Math.min(255, Math.round(x)));
    }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }

  /* ---------- silhouette unifiée ----------
     On dessine deux fois les mêmes formes : d'abord épaissies
     en couleur d'encre (le contour), puis remplies par-dessus.
     Résultat : un contour unique autour de l'union des formes. */
  function U(parts, fill, w) {
    w = w || 9;
    var under = '', over = '', i;
    for (i = 0; i < parts.length; i++) {
      under += parts[i].replace(/%F%/g, INK).replace(/%S%/g,
        'stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round"');
      over += parts[i].replace(/%F%/g, fill).replace(/%S%/g, '');
    }
    return under + over;
  }

  /* ---------- membre (bras / jambe) ---------- */
  function limb(d, color, w) {
    return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 7) +
      '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w +
      '" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function line(d, color, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + (color || INK) + '" stroke-width="' + (w || 4) +
      '" stroke-linecap="round" stroke-linejoin="round" ' + (extra || '') + '/>';
  }

  function g(tf, inner) { return '<g transform="' + tf + '">' + inner + '</g>'; }

  /* ============================================================
     PERSONNAGES
     Repère local : les pieds sont en (0,0), le personnage
     se dessine vers le haut (y négatif). Hauteur ≈ 230.
     ============================================================ */

  var SHOE = '#4a3a2e';

  function pigLegs(pose, skin) {
    if (pose === 'jump') {
      return limb('M -14,-64 C -26,-44 -40,-34 -50,-30', skin, 15) +
        limb('M 14,-64 C 26,-44 40,-36 50,-32', skin, 15) +
        '<ellipse cx="-54" cy="-28" rx="15" ry="10" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4" transform="rotate(-25 -54 -28)"/>' +
        '<ellipse cx="54" cy="-30" rx="15" ry="10" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4" transform="rotate(25 54 -30)"/>';
    }
    if (pose === 'run') {
      return limb('M -12,-62 C -24,-46 -34,-26 -36,-12', skin, 15) +
        limb('M 12,-62 C 22,-48 26,-30 24,-12', skin, 15) +
        '<ellipse cx="-40" cy="-9" rx="16" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="28" cy="-9" rx="16" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
    }
    if (pose === 'sit') {
      return limb('M -6,-24 C 22,-24 42,-22 48,-6 C 51,4 52,16 52,26', skin, 15) +
        limb('M 6,-16 C 34,-16 56,-14 62,2 C 65,12 66,22 66,32', skin, 15) +
        '<ellipse cx="56" cy="30" rx="15" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="70" cy="36" rx="15" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
    }
    if (pose === 'swim') return '';
    return limb('M -15,-62 L -15,-16', skin, 15) + limb('M 15,-62 L 15,-16', skin, 15) +
      '<ellipse cx="-17" cy="-11" rx="16" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="17" cy="-11" rx="16" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
  }

  function hand(x, y, skin, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 11) + '" fill="' + skin +
      '" stroke="' + INK + '" stroke-width="4"/>';
  }

  function pigArms(pose, skin) {
    if (pose === 'wave') {
      return limb('M -28,-126 C -52,-118 -64,-106 -66,-92', skin, 13) +
        limb('M 28,-128 C 62,-140 90,-160 96,-186', skin, 13) +
        hand(-68, -88, skin) + hand(100, -192, skin, 12);
    }
    if (pose === 'armsup' || pose === 'jump') {
      return limb('M -28,-126 C -60,-140 -86,-162 -92,-186', skin, 13) +
        limb('M 28,-126 C 60,-140 86,-162 92,-186', skin, 13) +
        hand(-96, -192, skin) + hand(96, -192, skin);
    }
    if (pose === 'point') {
      return limb('M -28,-126 C -52,-116 -64,-102 -66,-90', skin, 13) +
        limb('M 28,-128 C 58,-134 84,-142 104,-150', skin, 13) +
        hand(-68, -86, skin) + hand(108, -152, skin);
    }
    if (pose === 'hold') {
      return limb('M -28,-126 C -50,-122 -62,-114 -62,-102', skin, 13) +
        limb('M 28,-126 C 50,-122 62,-114 62,-102', skin, 13) +
        hand(-64, -98, skin) + hand(64, -98, skin);
    }
    if (pose === 'swim') {
      return limb('M -28,-126 C -52,-136 -68,-134 -80,-128', skin, 13) +
        limb('M 28,-126 C 52,-136 68,-134 80,-128', skin, 13) +
        hand(-84, -126, skin) + hand(84, -126, skin);
    }
    if (pose === 'shrug') {
      return limb('M -28,-128 C -54,-134 -70,-128 -76,-118', skin, 13) +
        limb('M 28,-128 C 54,-134 70,-128 76,-118', skin, 13) +
        hand(-80, -116, skin) + hand(80, -116, skin);
    }
    return limb('M -28,-126 C -52,-118 -64,-106 -66,-92', skin, 13) +
      limb('M 28,-126 C 52,-118 64,-106 66,-92', skin, 13) +
      hand(-68, -88, skin) + hand(68, -88, skin);
  }

  function pigHead(o) {
    var skin = o.skin, mood = o.mood || 'happy';
    var parts = [
      '<path d="M -22,-76 C -36,-96 -24,-118 -6,-110 C -2,-100 -8,-86 -6,-76 Z" fill="%F%" %S%/>',
      '<path d="M 10,-80 C 4,-104 22,-118 32,-104 C 30,-94 20,-88 18,-78 Z" fill="%F%" %S%/>',
      '<ellipse cx="0" cy="-46" rx="45" ry="43" fill="%F%" %S%/>',
      /* le groin sort du milieu du visage, sous les yeux */
      '<ellipse cx="58" cy="-38" rx="23" ry="14" transform="rotate(-12 58 -38)" fill="%F%" %S%/>'
    ];
    var s = U(parts, skin, 9);
    // narines
    s += '<ellipse cx="66" cy="-44" rx="4.4" ry="5.6" fill="' + shade(skin, -0.42) + '"/>' +
      '<ellipse cx="72" cy="-35" rx="4.4" ry="5.6" fill="' + shade(skin, -0.42) + '"/>';
    // yeux, posés au-dessus du groin
    var ey = -63;
    s += '<circle cx="15" cy="' + ey + '" r="12.5" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<circle cx="40" cy="' + (ey + 4) + '" r="12.5" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>';
    if (mood === 'sleep') {
      s += line('M 7,' + ey + ' q 8,7 16,0', INK, 4) + line('M 32,' + (ey + 4) + ' q 8,7 16,0', INK, 4);
    } else if (mood === 'wow') {
      s += '<circle cx="17" cy="' + ey + '" r="6" fill="' + INK + '"/><circle cx="42" cy="' + (ey + 4) + '" r="6" fill="' + INK + '"/>';
    } else {
      s += '<circle cx="19" cy="' + (ey + 1) + '" r="5.4" fill="' + INK + '"/><circle cx="44" cy="' + (ey + 5) + '" r="5.4" fill="' + INK + '"/>';
    }
    // joue
    s += '<circle cx="-8" cy="-30" r="10" fill="' + shade(skin, -0.16) + '" opacity=".85"/>';
    // bouche, sous le groin
    if (mood === 'wow') s += '<ellipse cx="24" cy="-22" rx="8.5" ry="10" fill="#b8355c" stroke="' + INK + '" stroke-width="3.5"/>';
    else if (mood === 'sad') s += line('M 10,-16 q 14,-10 26,-8', INK, 5);
    else s += line('M 8,-24 q 16,15 30,-4', INK, 5);
    return s;
  }

  function pig(o) {
    o = o || {};
    var skin = o.skin || '#f7a8c4';
    var cloth = o.cloth || '#e8436e';
    var pose = o.pose || 'stand';
    var sit = pose === 'sit';
    var s = '';
    if (pose !== 'swim') s += pigLegs(pose, skin);
    // queue en tire-bouchon
    var t = line('M -44,-96 c -16,-4 -20,10 -8,12 c 12,2 12,-14 -4,-14', shade(skin, -0.25), 5);
    t += pigArms(pose, skin);
    // corps
    if (o.top) {
      t += U(['<path d="M -30,-142 C -36,-120 -40,-96 -42,-76 L 42,-76 C 40,-96 36,-120 30,-142 Z" fill="%F%" %S%/>'], cloth, 9);
      t += U(['<path d="M -42,-78 L 42,-78 L 40,-56 L -40,-56 Z" fill="%F%" %S%/>'], shade(cloth, -0.28), 9);
    } else {
      t += U(['<path d="M -30,-142 C -38,-116 -50,-82 -54,-58 L 54,-58 C 50,-82 38,-116 30,-142 Z" fill="%F%" %S%/>'], cloth, 9);
      t += line('M -50,-70 L 50,-70', shade(cloth, -0.25), 4);
    }
    t += g('translate(0,-134)', pigHead({ skin: skin, mood: o.mood }));
    if (o.glasses) {
      t += g('translate(0,-134)', '<circle cx="15" cy="-63" r="16" fill="none" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<circle cx="40" cy="-59" r="16" fill="none" stroke="' + INK + '" stroke-width="3.5"/>' +
        line('M 30,-63 l 9,2', INK, 3.5));
    }
    if (o.hat) t += g('translate(0,-134)', hatCap(o.hat));
    return s + (sit ? g('translate(-6,44)', t) : t);
  }

  function hatCap(color) {
    return U([
      '<path d="M -46,-84 C -46,-116 -20,-130 4,-126 C 28,-122 44,-106 44,-84 Z" fill="%F%" %S%/>',
      '<path d="M -54,-82 L 62,-82 L 62,-74 L -54,-74 Z" fill="%F%" %S%/>'
    ], color, 8);
  }

  /* ---------- petite fille / princesse ---------- */
  function girlHair(style, hair) {
    var d = shade(hair, -0.2);
    var cap = '<path d="M -46,-44 C -48,-88 -26,-104 0,-104 C 26,-104 48,-88 46,-44 C 40,-62 26,-72 8,-74 C -10,-84 -32,-72 -40,-52 Z" fill="%F%" %S%/>';
    if (style === 'braid') {
      return {
        back: U([cap,
          '<path d="M 38,-64 C 62,-56 66,-20 56,10 C 50,26 36,26 32,10 C 24,-18 24,-52 38,-64 Z" fill="%F%" %S%/>'], hair, 8),
        front: line('M 40,-40 q 12,10 6,22 M 42,-14 q 12,10 6,22', d, 3.5)
      };
    }
    if (style === 'twobraids') {
      return {
        back: U([cap,
          '<path d="M -42,-58 C -66,-46 -68,-6 -58,16 C -52,28 -40,26 -38,12 C -32,-16 -32,-48 -42,-58 Z" fill="%F%" %S%/>',
          '<path d="M 42,-58 C 66,-46 68,-6 58,16 C 52,28 40,26 38,12 C 32,-16 32,-48 42,-58 Z" fill="%F%" %S%/>'], hair, 8),
        front: ''
      };
    }
    if (style === 'long') {
      return {
        back: U([cap,
          '<path d="M -46,-56 C -62,-20 -60,16 -52,34 L 52,34 C 60,16 62,-20 46,-56 Z" fill="%F%" %S%/>'], hair, 8),
        front: ''
      };
    }
    /* boucles en bataille : une masse de boucles + quelques mèches rebelles */
    if (style === 'curly') {
      return {
        back: U([
          '<circle cx="0" cy="-62" r="35" fill="%F%" %S%/>',
          '<circle cx="-45" cy="-52" r="25" fill="%F%" %S%/>',
          '<circle cx="-27" cy="-83" r="26" fill="%F%" %S%/>',
          '<circle cx="5" cy="-93" r="27" fill="%F%" %S%/>',
          '<circle cx="35" cy="-79" r="25" fill="%F%" %S%/>',
          '<circle cx="49" cy="-49" r="24" fill="%F%" %S%/>',
          '<circle cx="-41" cy="-21" r="20" fill="%F%" %S%/>',
          '<circle cx="45" cy="-19" r="20" fill="%F%" %S%/>',
          '<circle cx="-70" cy="-80" r="12" fill="%F%" %S%/>',
          '<circle cx="-25" cy="-121" r="11" fill="%F%" %S%/>',
          '<circle cx="16" cy="-118" r="9" fill="%F%" %S%/>',
          '<circle cx="42" cy="-113" r="13" fill="%F%" %S%/>',
          '<circle cx="70" cy="-84" r="11" fill="%F%" %S%/>',
          '<circle cx="-66" cy="-30" r="11" fill="%F%" %S%/>',
          '<circle cx="66" cy="-26" r="10" fill="%F%" %S%/>',
          '<circle cx="-56" cy="-104" r="10" fill="%F%" %S%/>'
        ], hair, 8),
        fringe: U([
          '<circle cx="-40" cy="-58" r="15" fill="%F%" %S%/>',
          '<circle cx="-30" cy="-76" r="18" fill="%F%" %S%/>',
          '<circle cx="-4" cy="-85" r="19" fill="%F%" %S%/>',
          '<circle cx="22" cy="-79" r="18" fill="%F%" %S%/>',
          '<circle cx="40" cy="-62" r="15" fill="%F%" %S%/>'
        ], hair, 8) +
          line('M -34,-88 q 10,-9 19,-2 M 2,-96 q 11,-8 19,1 M -52,-70 q 7,-11 16,-7', d, 3.5) +
          line('M -56,-30 q -11,-9 -6,-20 M 58,-32 q 11,-9 6,-20', d, 3.5),
        front: ''
      };
    }
    /* cheveux lisses coupés au carré : une masse nette qui encadre le visage */
    if (style === 'carre') {
      return {
        back: U(['<path d="M -52,-46 C -52,-98 -28,-110 0,-110 C 28,-110 52,-98 52,-46 L 52,-4 L -52,-4 Z" fill="%F%" %S%/>'], hair, 8),
        fringe: U(['<path d="M -45,-62 C -47,-98 -25,-108 0,-108 C 25,-108 47,-98 45,-62 Z" fill="%F%" %S%/>'], hair, 8) +
          line('M -36,-76 q 36,-11 72,0', d, 3),
        front: ''
      };
    }
    /* la même queue de cheval, mais ébouriffée : quelques mèches s'échappent */
    if (style === 'queuebataille') {
      return {
        back: U([cap,
          '<path d="M 46,-78 C 86,-78 100,-34 84,-4 C 76,12 58,10 56,-6 C 52,-38 38,-64 46,-78 Z" fill="%F%" %S%/>',
          '<circle cx="72" cy="-52" r="15" fill="%F%" %S%/>',
          '<circle cx="86" cy="-24" r="12" fill="%F%" %S%/>',
          '<circle cx="-44" cy="-88" r="11" fill="%F%" %S%/>',
          '<circle cx="18" cy="-108" r="10" fill="%F%" %S%/>'], hair, 8) +
          '<circle cx="50" cy="-66" r="8.5" fill="' + d + '" stroke="' + INK + '" stroke-width="3.5"/>',
        front: line('M -30,-92 q 12,-10 24,-3 M 6,-100 q 12,-8 22,2', d, 3.5)
      };
    }
    /* cheveux lisses tirés en arrière, noués en queue de cheval */
    if (style === 'queue' || style === 'queuehaute') {
      var haute = style === 'queuehaute';
      var ax = haute ? 28 : 50, ay = haute ? -102 : -66;
      var tresse = haute
        ? '<path d="M 26,-104 C 60,-124 90,-106 88,-72 C 87,-52 71,-47 65,-61 C 57,-81 40,-95 26,-104 Z" fill="%F%" %S%/>'
        : '<path d="M 46,-78 C 84,-76 96,-34 82,-6 C 74,10 58,8 56,-6 C 52,-38 38,-64 46,-78 Z" fill="%F%" %S%/>';
      return {
        back: U([cap, tresse], hair, 8) +
          '<circle cx="' + ax + '" cy="' + ay + '" r="8.5" fill="' + d +
          '" stroke="' + INK + '" stroke-width="3.5"/>',
        front: ''
      };
    }
    // couettes (pigtails)
    return {
      back: U([cap,
        '<circle cx="-54" cy="-42" r="19" fill="%F%" %S%/>',
        '<circle cx="54" cy="-42" r="19" fill="%F%" %S%/>'], hair, 8),
      front: ''
    };
  }

  function girlHead(o) {
    var skin = o.skin, hair = o.hair, mood = o.mood || 'happy';
    var H = girlHair(o.hairstyle || 'pigtails', hair);
    var s = H.back;
    s += U(['<ellipse cx="0" cy="-46" rx="42" ry="44" fill="%F%" %S%/>'], skin, 9);
    // frange
    s += H.fringe || U(['<path d="M -42,-52 C -44,-88 -24,-100 0,-100 C 24,-100 44,-88 42,-52 C 34,-70 20,-78 4,-76 C -14,-84 -34,-72 -42,-52 Z" fill="%F%" %S%/>'], hair, 8);
    s += H.front;
    if (mood === 'sleep') {
      s += line('M -24,-46 q 9,8 18,0', INK, 4) + line('M 6,-46 q 9,8 18,0', INK, 4);
    } else {
      var r = mood === 'wow' ? 8 : 6.5;
      s += '<circle cx="-15" cy="-48" r="' + r + '" fill="' + INK + '"/><circle cx="15" cy="-48" r="' + r + '" fill="' + INK + '"/>' +
        '<circle cx="-12.5" cy="-51" r="2.4" fill="#fff"/><circle cx="17.5" cy="-51" r="2.4" fill="#fff"/>';
    }
    s += '<circle cx="-28" cy="-30" r="8.5" fill="#f79cb0" opacity=".75"/><circle cx="28" cy="-30" r="8.5" fill="#f79cb0" opacity=".75"/>';
    if (mood === 'wow') s += '<ellipse cx="0" cy="-22" rx="8" ry="10" fill="#b8355c" stroke="' + INK + '" stroke-width="3.5"/>';
    else if (mood === 'sad') s += line('M -12,-18 q 12,-10 24,0', INK, 4);
    else s += line('M -14,-26 q 14,16 28,0', INK, 4.5);
    if (o.lunettes) {
      s += '<circle cx="-15" cy="-48" r="14" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="15" cy="-48" r="14" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
        line('M -1,-48 L 1,-48', INK, 4) +
        line('M -29,-50 L -42,-54 M 29,-50 L 42,-54', INK, 3.5);
    }
    if (o.crown) {
      s += U(['<path d="M -26,-92 L -30,-118 L -12,-104 L 0,-124 L 12,-104 L 30,-118 L 26,-92 Z" fill="%F%" %S%/>'], o.crown, 7);
    }
    if (o.bows) {
      s += '<circle cx="-54" cy="-64" r="9" fill="' + o.bows + '" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<circle cx="54" cy="-64" r="9" fill="' + o.bows + '" stroke="' + INK + '" stroke-width="3.5"/>';
    }
    if (o.clip) {
      s += U(['<path d="M -46,-92 L -66,-102 L -66,-82 Z" fill="%F%" %S%/>',
        '<path d="M -46,-92 L -26,-102 L -26,-82 Z" fill="%F%" %S%/>',
        '<circle cx="-46" cy="-92" r="6" fill="%F%" %S%/>'], o.clip, 7);
    }
    return s;
  }

  function girlArms(pose, skin) {
    if (pose === 'wave') {
      return limb('M -26,-124 C -48,-116 -60,-104 -62,-90', skin, 12) +
        limb('M 26,-126 C 56,-136 80,-158 86,-182', skin, 12) +
        hand(-64, -86, skin, 10) + hand(90, -188, skin, 11);
    }
    if (pose === 'armsup' || pose === 'jump') {
      return limb('M -26,-124 C -56,-136 -80,-158 -86,-182', skin, 12) +
        limb('M 26,-124 C 56,-136 80,-158 86,-182', skin, 12) +
        hand(-90, -188, skin, 10) + hand(90, -188, skin, 10);
    }
    if (pose === 'point') {
      return limb('M -26,-124 C -48,-114 -58,-100 -60,-88', skin, 12) +
        limb('M 26,-126 C 54,-130 76,-138 96,-146', skin, 12) +
        hand(-62, -84, skin, 10) + hand(100, -148, skin, 10);
    }
    if (pose === 'hold') {
      return limb('M -26,-124 C -46,-120 -58,-112 -58,-100', skin, 12) +
        limb('M 26,-124 C 46,-120 58,-112 58,-100', skin, 12) +
        hand(-60, -96, skin, 10) + hand(60, -96, skin, 10);
    }
    if (pose === 'magic') {
      return limb('M -26,-124 C -52,-132 -72,-146 -80,-164', skin, 12) +
        limb('M 26,-126 C 52,-134 74,-150 82,-168', skin, 12) +
        hand(-84, -170, skin, 10) + hand(86, -174, skin, 10);
    }
    if (pose === 'swim') {
      return limb('M -26,-124 C -50,-134 -66,-132 -78,-126', skin, 12) +
        limb('M 26,-124 C 50,-134 66,-132 78,-126', skin, 12) +
        hand(-82, -124, skin, 10) + hand(82, -124, skin, 10);
    }
    if (pose === 'shrug') {
      return limb('M -26,-126 C -50,-132 -66,-126 -72,-116', skin, 12) +
        limb('M 26,-126 C 50,-132 66,-126 72,-116', skin, 12) +
        hand(-76, -114, skin, 10) + hand(76, -114, skin, 10);
    }
    return limb('M -26,-124 C -48,-116 -60,-104 -62,-90', skin, 12) +
      limb('M 26,-124 C 48,-116 60,-104 62,-90', skin, 12) +
      hand(-64, -86, skin, 10) + hand(64, -86, skin, 10);
  }

  function girlLegs(pose, skin) {
    if (pose === 'jump') {
      return limb('M -12,-58 C -24,-40 -38,-32 -48,-28', skin, 14) +
        limb('M 12,-58 C 24,-40 38,-34 48,-30', skin, 14) +
        '<ellipse cx="-52" cy="-26" rx="14" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4" transform="rotate(-25 -52 -26)"/>' +
        '<ellipse cx="52" cy="-28" rx="14" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4" transform="rotate(25 52 -28)"/>';
    }
    if (pose === 'run') {
      return limb('M -10,-58 C -22,-42 -32,-24 -34,-12', skin, 14) +
        limb('M 10,-58 C 20,-44 24,-28 22,-12', skin, 14) +
        '<ellipse cx="-38" cy="-9" rx="15" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="26" cy="-9" rx="15" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
    }
    if (pose === 'sit') {
      return limb('M -6,-24 C 20,-24 40,-22 46,-6 C 49,4 50,16 50,26', skin, 14) +
        limb('M 6,-16 C 32,-16 54,-14 60,2 C 63,12 64,22 64,32', skin, 14) +
        '<ellipse cx="54" cy="30" rx="14" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="68" cy="36" rx="14" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
    }
    if (pose === 'swim') return '';
    return limb('M -13,-58 L -13,-16', skin, 14) + limb('M 13,-58 L 13,-16', skin, 14) +
      '<ellipse cx="-15" cy="-11" rx="15" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="15" cy="-11" rx="15" ry="9" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
  }

  function girl(o) {
    o = o || {};
    var skin = o.skin || '#f6cba6';
    var hair = o.hair || '#7b4a2d';
    var dress = o.dress || '#3ec9c9';
    var pose = o.pose || 'stand';
    var sit = pose === 'sit';
    var s = '';
    if (pose !== 'swim') s += girlLegs(pose, skin);
    var t = girlArms(pose, skin);
    t += U(['<path d="M -28,-138 C -34,-112 -46,-80 -50,-56 L 50,-56 C 46,-80 34,-112 28,-138 Z" fill="%F%" %S%/>'], dress, 9);
    if (o.trim) t += line('M -47,-68 L 47,-68', o.trim, 5);
    t += line('M -20,-136 q 20,16 40,0', shade(dress, -0.25), 4);
    t += g('translate(0,-130)', girlHead({
      skin: skin, hair: hair, hairstyle: o.hairstyle, mood: o.mood,
      crown: o.crown, bows: o.bows, clip: o.clip, lunettes: o.lunettes
    }));
    if (o.hat) t += g('translate(0,-130)', sunHat(o.hat));
    return s + (sit ? g('translate(-6,42)', t) : t);
  }

  /* ---------- un grand adulte : plus haut, plus large, barbu ---------- */
  function hommeTete(o) {
    var skin = o.skin, cheveux = o.cheveux, mood = o.mood || 'happy';
    var s = U(['<path d="M -44,-58 C -46,-96 -22,-108 0,-108 C 22,-108 46,-96 44,-58 Z" fill="%F%" %S%/>'], cheveux, 8);
    s += U(['<ellipse cx="0" cy="-50" rx="44" ry="46" fill="%F%" %S%/>'], skin, 9);
    /* la barbe : elle enveloppe le bas du visage */
    s += U(['<path d="M -44,-56 C -46,-16 -26,4 0,4 C 26,4 46,-16 44,-56 C 40,-30 24,-22 0,-22 C -24,-22 -40,-30 -44,-56 Z" fill="%F%" %S%/>'], cheveux, 8);
    s += U(['<path d="M -44,-60 C -46,-98 -22,-110 0,-110 C 22,-110 46,-98 44,-60 C 34,-80 18,-88 0,-86 C -18,-92 -36,-80 -44,-60 Z" fill="%F%" %S%/>'], cheveux, 8);
    if (mood === 'sleep') {
      s += line('M -26,-52 q 10,9 20,0', INK, 4.5) + line('M 6,-52 q 10,9 20,0', INK, 4.5);
    } else {
      var r = mood === 'wow' ? 8 : 7;
      s += '<circle cx="-17" cy="-54" r="' + r + '" fill="' + INK + '"/>' +
        '<circle cx="17" cy="-54" r="' + r + '" fill="' + INK + '"/>' +
        '<circle cx="-14" cy="-57" r="2.5" fill="#fff"/><circle cx="20" cy="-57" r="2.5" fill="#fff"/>';
      s += line('M -32,-72 L -8,-68 M 32,-72 L 8,-68', shade(cheveux, -0.2), 5);
    }
    if (mood === 'wow') s += '<ellipse cx="0" cy="-26" rx="9" ry="11" fill="#b8355c" stroke="' + INK + '" stroke-width="3.5"/>';
    else if (mood === 'sad') s += line('M -14,-22 q 14,-11 28,0', INK, 4.5);
    else s += line('M -16,-30 q 16,17 32,0', INK, 4.5);
    if (o.lunettes) {
      s += '<circle cx="-17" cy="-54" r="15" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="17" cy="-54" r="15" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
        line('M -2,-54 L 2,-54', INK, 4);
    }
    return s;
  }

  function homme(o) {
    o = o || {};
    var skin = o.skin || '#f0c49a';
    var cheveux = o.cheveux || '#c9622f';
    var haut = o.haut || '#4a7fc1';
    var bas = o.bas || '#3f5b86';
    var pose = o.pose || 'stand';
    var assis = pose === 'sit';
    var s = '';

    /* jambes : un pantalon, plus large qu'une jambe d'enfant */
    if (assis) {
      s += limb('M -8,-30 C 24,-30 50,-28 58,-8 C 62,4 63,18 63,30', bas, 20) +
        limb('M 8,-20 C 40,-20 66,-18 74,2 C 78,14 79,26 79,38', bas, 20) +
        '<ellipse cx="68" cy="34" rx="19" ry="11" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="84" cy="42" rx="19" ry="11" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
    } else if (pose === 'run') {
      s += limb('M -14,-74 C -28,-52 -40,-30 -42,-14', bas, 20) + limb('M 14,-74 C 26,-54 30,-32 28,-14', bas, 20) +
        '<ellipse cx="-46" cy="-10" rx="20" ry="11" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="32" cy="-10" rx="20" ry="11" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
    } else {
      s += limb('M -17,-76 L -18,-16', bas, 21) + limb('M 17,-76 L 18,-16', bas, 21) +
        '<ellipse cx="-20" cy="-11" rx="20" ry="11" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="20" cy="-11" rx="20" ry="11" fill="' + SHOE + '" stroke="' + INK + '" stroke-width="4"/>';
    }

    var t = '';
    /* bras : c'est le gauche (à droite de l'image quand on lui fait face)
       qui portera le tatouage */
    var bg, bd, mg, md;
    if (pose === 'armsup' || pose === 'jump') {
      bg = 'M -36,-168 C -66,-186 -92,-212 -98,-238'; bd = 'M 36,-168 C 66,-186 92,-212 98,-238';
      mg = [-102, -244]; md = [102, -244];
    } else if (pose === 'wave') {
      bg = 'M -36,-166 C -60,-156 -74,-142 -76,-126'; bd = 'M 36,-168 C 68,-188 94,-216 100,-242';
      mg = [-80, -122]; md = [104, -248];
    } else if (pose === 'point') {
      bg = 'M -36,-166 C -60,-154 -72,-138 -74,-122'; bd = 'M 36,-168 C 70,-172 98,-180 122,-190';
      mg = [-78, -118]; md = [128, -192];
    } else if (pose === 'hold') {
      bg = 'M -36,-164 C -58,-158 -72,-148 -72,-132'; bd = 'M 36,-164 C 58,-158 72,-148 72,-132';
      mg = [-76, -128]; md = [76, -128];
    } else if (pose === 'shrug') {
      bg = 'M -36,-170 C -62,-178 -80,-170 -86,-156'; bd = 'M 36,-170 C 62,-178 80,-170 86,-156';
      mg = [-90, -152]; md = [90, -152];
    } else {
      bg = 'M -36,-166 C -62,-156 -76,-140 -78,-124'; bd = 'M 36,-166 C 62,-156 76,-140 78,-124';
      mg = [-82, -120]; md = [82, -120];
    }
    t += limb(bg, skin, 20) + limb(bd, skin, 20);
    t += '<circle cx="' + mg[0] + '" cy="' + mg[1] + '" r="14" fill="' + skin + '" stroke="' + INK + '" stroke-width="4.5"/>';
    t += '<circle cx="' + md[0] + '" cy="' + md[1] + '" r="14" fill="' + skin + '" stroke="' + INK + '" stroke-width="4.5"/>';

    /* le torse : large, un tee-shirt sans manches pour laisser voir le bras */
    t += U(['<path d="M -40,-182 C -46,-150 -48,-110 -44,-76 L 44,-76 C 48,-110 46,-150 40,-182 Z" fill="%F%" %S%/>'], haut, 9);
    if (o.trim) t += line('M -46,-92 L 46,-92', o.trim, 5);
    t += line('M -24,-180 q 24,18 48,0', shade(haut, -0.25), 4.5);

    /* le tatouage, sur son bras gauche — donc à droite quand on le regarde */
    if (o.tatouage) {
      var c = o.tatouage;
      t += g('translate(60,-142) rotate(12) scale(1.15)',
        line('M -10,-14 C 0,-26 16,-19 16,-6 C 16,7 2,16 -10,25 C -22,16 -36,7 -36,-6 C -36,-19 -20,-26 -10,-14 Z', c, 5.5) +
        line('M -30,30 q 20,10 40,0 M -26,38 q 16,8 32,0', c, 4));
    }

    t += g('translate(0,-176)', hommeTete({ skin: skin, cheveux: cheveux, mood: o.mood, lunettes: o.lunettes }));
    if (o.hat) t += g('translate(0,-176) scale(1.1)', sunHat(o.hat));
    return s + (assis ? g('translate(-8,52)', t) : t);
  }

  /* ---------- le petit frère : un bébé, donc une grosse tête ---------- */
  function bebeTete(o) {
    var skin = o.skin, hair = o.hair, mood = o.mood || 'happy';
    var s = U(['<ellipse cx="0" cy="-30" rx="40" ry="38" fill="%F%" %S%/>'], skin, 9);
    /* les cheveux sont très courts : une calotte posée sur le haut du crâne */
    s += U(['<path d="M -37,-36 C -41,-66 41,-66 37,-36 C 26,-54 -26,-54 -37,-36 Z" fill="%F%" %S%/>'], hair, 6);
    s += line('M 2,-62 q 10,-10 17,-1', shade(hair, -0.25), 4);
    if (mood === 'sleep') {
      s += line('M -22,-32 q 8,8 16,0', INK, 4) + line('M 6,-32 q 8,8 16,0', INK, 4);
    } else {
      var r = mood === 'wow' ? 8.5 : 7;
      s += '<circle cx="-14" cy="-32" r="' + r + '" fill="' + INK + '"/>' +
        '<circle cx="14" cy="-32" r="' + r + '" fill="' + INK + '"/>' +
        '<circle cx="-11.5" cy="-35" r="2.6" fill="#fff"/><circle cx="16.5" cy="-35" r="2.6" fill="#fff"/>';
    }
    s += '<circle cx="-26" cy="-18" r="9" fill="#f79cb0" opacity=".75"/>' +
      '<circle cx="26" cy="-18" r="9" fill="#f79cb0" opacity=".75"/>';
    if (mood === 'wow') s += '<ellipse cx="0" cy="-10" rx="8" ry="9" fill="#b8355c" stroke="' + INK + '" stroke-width="3.5"/>';
    else if (mood === 'sad') s += line('M -11,-6 q 11,-9 22,0', INK, 4);
    else s += line('M -13,-14 q 13,14 26,0', INK, 4.5);
    return s;
  }

  function bebe(o) {
    o = o || {};
    var skin = o.skin || '#f6cba6';
    var hair = o.hair || '#f0be48';
    var body = o.body || '#8ec9f0';
    var pose = o.pose || 'stand';
    var assis = pose === 'sit' || pose === 'quatrepattes';
    var s = '';

    /* jambes courtes, pieds nus */
    if (pose === 'quatrepattes') {
      s += limb('M -14,-46 C -22,-32 -30,-22 -34,-14', skin, 15) +
        limb('M 14,-44 C 22,-30 28,-20 30,-12', skin, 15) +
        '<ellipse cx="-38" cy="-10" rx="12" ry="8" fill="' + skin + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="34" cy="-9" rx="12" ry="8" fill="' + skin + '" stroke="' + INK + '" stroke-width="4"/>';
    } else if (assis) {
      s += limb('M -6,-22 C 16,-22 32,-18 36,-6', skin, 15) +
        limb('M 8,-14 C 30,-14 46,-10 50,2', skin, 15) +
        '<ellipse cx="42" cy="-4" rx="12" ry="8" fill="' + skin + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="56" cy="4" rx="12" ry="8" fill="' + skin + '" stroke="' + INK + '" stroke-width="4"/>';
    } else {
      s += limb('M -12,-42 L -13,-14', skin, 16) + limb('M 12,-42 L 13,-14', skin, 16) +
        '<ellipse cx="-15" cy="-10" rx="13" ry="8" fill="' + skin + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="15" cy="-10" rx="13" ry="8" fill="' + skin + '" stroke="' + INK + '" stroke-width="4"/>';
    }

    var t = '';
    if (pose === 'armsup' || pose === 'porte') {
      t += limb('M -22,-92 C -42,-104 -54,-122 -56,-138', skin, 12) +
        limb('M 22,-92 C 42,-104 54,-122 56,-138', skin, 12) +
        hand(-58, -142, skin, 10) + hand(58, -142, skin, 10);
    } else if (pose === 'wave') {
      t += limb('M -22,-92 C -38,-86 -46,-76 -48,-66', skin, 12) +
        limb('M 22,-94 C 44,-106 58,-124 60,-142', skin, 12) +
        hand(-50, -62, skin, 10) + hand(62, -146, skin, 10);
    } else if (pose === 'hold') {
      t += limb('M -22,-92 C -38,-88 -46,-80 -46,-70', skin, 12) +
        limb('M 22,-92 C 38,-88 46,-80 46,-70', skin, 12) +
        hand(-48, -66, skin, 10) + hand(48, -66, skin, 10);
    } else if (pose === 'quatrepattes') {
      t += limb('M -22,-90 C -40,-76 -50,-52 -52,-30', skin, 12) +
        limb('M 22,-90 C 40,-76 50,-52 52,-30', skin, 12) +
        hand(-54, -22, skin, 10) + hand(54, -22, skin, 10);
    } else {
      t += limb('M -22,-92 C -38,-84 -46,-74 -48,-64', skin, 12) +
        limb('M 22,-92 C 38,-84 46,-74 48,-64', skin, 12) +
        hand(-50, -60, skin, 10) + hand(50, -60, skin, 10);
    }

    /* la grenouillère */
    t += U(['<path d="M -26,-104 C -33,-80 -35,-56 -31,-38 L 31,-38 C 35,-56 33,-80 26,-104 Z" fill="%F%" %S%/>'], body, 9);
    if (o.trim) t += line('M -33,-52 L 33,-52', o.trim, 5);
    t += g('translate(0,-100)', bebeTete({ skin: skin, hair: hair, mood: o.mood }));
    if (o.hat) t += g('translate(0,-100) scale(.8)', sunHat(o.hat));
    return s + (assis ? g('translate(-4,' + (pose === 'quatrepattes' ? 22 : 34) + ')', t) : t);
  }

  function sunHat(color) {
    return U([
      '<ellipse cx="0" cy="-84" rx="66" ry="14" fill="%F%" %S%/>',
      '<path d="M -34,-84 C -34,-116 -18,-126 0,-126 C 18,-126 34,-116 34,-84 Z" fill="%F%" %S%/>'
    ], color, 8) + line('M -32,-92 q 32,10 64,0', shade(color, -0.3), 5);
  }

  /* ---------- chiens bouviers (la famille Heeler) ---------- */
  function paw(x, y, fur, r) {
    r = r || 12;
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fur +
      '" stroke="' + INK + '" stroke-width="4"/>';
  }

  function dogLegs(pose, fur, pale) {
    var pied = function (x, y, rot) {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="10" fill="' + pale +
        '" stroke="' + INK + '" stroke-width="4"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '/>';
    };
    if (pose === 'jump') {
      return limb('M -14,-62 C -26,-44 -40,-34 -50,-30', fur, 16) +
        limb('M 14,-62 C 26,-44 40,-36 50,-32', fur, 16) + pied(-54, -28, -25) + pied(54, -30, 25);
    }
    if (pose === 'run') {
      return limb('M -12,-60 C -24,-44 -34,-24 -36,-12', fur, 16) +
        limb('M 12,-60 C 22,-46 26,-28 24,-12', fur, 16) + pied(-40, -9) + pied(28, -9);
    }
    if (pose === 'sit') {
      return limb('M -6,-24 C 22,-24 42,-22 48,-6 C 51,4 52,16 52,26', fur, 16) +
        limb('M 6,-16 C 34,-16 56,-14 62,2 C 65,12 66,22 66,32', fur, 16) + pied(56, 30) + pied(70, 36);
    }
    if (pose === 'swim') return '';
    return limb('M -15,-60 L -15,-14', fur, 16) + limb('M 15,-60 L 15,-14', fur, 16) +
      pied(-17, -10) + pied(17, -10);
  }

  function dogArms(pose, fur) {
    if (pose === 'wave') {
      return limb('M -26,-124 C -54,-116 -68,-104 -70,-90', fur, 14) +
        limb('M 26,-126 C 62,-138 90,-158 96,-184', fur, 14) + paw(-72, -86, fur) + paw(100, -190, fur, 13);
    }
    if (pose === 'armsup' || pose === 'jump') {
      return limb('M -28,-124 C -60,-138 -86,-160 -92,-184', fur, 14) +
        limb('M 28,-124 C 60,-138 86,-160 92,-184', fur, 14) + paw(-96, -190, fur) + paw(96, -190, fur);
    }
    if (pose === 'point') {
      return limb('M -26,-124 C -54,-114 -68,-100 -70,-88', fur, 14) +
        limb('M 26,-126 C 58,-132 84,-140 104,-148', fur, 14) + paw(-72, -84, fur) + paw(108, -150, fur);
    }
    if (pose === 'hold') {
      return limb('M -26,-124 C -52,-120 -66,-110 -68,-98', fur, 14) +
        limb('M 26,-124 C 52,-120 66,-110 68,-98', fur, 14) + paw(-70, -94, fur) + paw(70, -94, fur);
    }
    if (pose === 'swim') {
      return limb('M -28,-124 C -52,-134 -68,-132 -80,-126', fur, 14) +
        limb('M 28,-124 C 52,-134 68,-132 80,-126', fur, 14) + paw(-84, -124, fur) + paw(84, -124, fur);
    }
    if (pose === 'shrug') {
      return limb('M -26,-126 C -56,-132 -74,-124 -80,-114', fur, 14) +
        limb('M 26,-126 C 56,-132 74,-124 80,-114', fur, 14) + paw(-84, -112, fur) + paw(84, -112, fur);
    }
    return limb('M -26,-124 C -54,-116 -68,-104 -70,-90', fur, 14) +
      limb('M 26,-124 C 54,-116 68,-104 70,-90', fur, 14) + paw(-72, -86, fur) + paw(72, -86, fur);
  }

  function dogHead(o) {
    var fur = o.fur, pale = o.pale, mask = o.mask || shade(fur, -0.24);
    var mood = o.mood || 'happy';
    var s = U([
      '<path d="M -36,-72 L -47,-118 L -8,-90 Z" fill="%F%" %S%/>',
      '<path d="M 10,-80 L 27,-122 L 42,-82 Z" fill="%F%" %S%/>',
      '<ellipse cx="0" cy="-50" rx="43" ry="40" fill="%F%" %S%/>',
      '<ellipse cx="47" cy="-30" rx="27" ry="20" fill="%F%" %S%/>'
    ], fur, 9);

    /* le masque foncé du bouvier : dessus de tête et contour des yeux */
    s += '<path d="M -42,-58 C -41,-84 -22,-94 0,-94 C 22,-94 41,-82 43,-52 ' +
      'C 32,-68 12,-66 -4,-60 C -20,-54 -33,-54 -42,-58 Z" fill="' + mask + '"/>';
    s += '<path d="M -36,-72 L -47,-118 L -20,-98 Z" fill="' + mask + '"/>';
    s += '<path d="M 18,-92 L 27,-122 L 38,-90 Z" fill="' + mask + '"/>';

    /* museau clair */
    s += '<ellipse cx="47" cy="-30" rx="26" ry="19" fill="' + pale + '"/>';
    s += '<ellipse cx="70" cy="-36" rx="9.5" ry="7.5" fill="' + INK + '"/>';
    s += line('M 66,-28 q 4,10 -6,12', INK, 3.5);

    /* yeux, bien au-dessus du museau */
    s += '<circle cx="12" cy="-62" r="12" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<circle cx="37" cy="-58" r="12" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>';
    if (mood === 'sleep') {
      s += line('M 4,-62 q 8,7 16,0', INK, 4) + line('M 29,-58 q 8,7 16,0', INK, 4);
    } else if (mood === 'wow') {
      s += '<circle cx="14" cy="-62" r="6" fill="' + INK + '"/><circle cx="39" cy="-58" r="6" fill="' + INK + '"/>';
    } else {
      s += '<circle cx="16" cy="-61" r="5.2" fill="' + INK + '"/><circle cx="41" cy="-57" r="5.2" fill="' + INK + '"/>';
    }
    if (mood === 'happy' || mood === 'wow') {
      s += '<path d="M 40,-18 q 9,12 19,3" fill="#e07a8a" stroke="' + INK + '" stroke-width="3"/>';
    }
    return s;
  }

  function dog(o) {
    o = o || {};
    var fur = o.fur || '#7aa6d8';
    var pale = o.pale || '#dbe8f5';
    var pose = o.pose || 'stand';
    var sit = pose === 'sit';
    var s = '';
    if (pose !== 'swim') s += dogLegs(pose, fur, pale);

    /* la queue, derrière */
    var t = line('M -32,-92 C -64,-96 -80,-118 -76,-140', fur, 15) +
      '<circle cx="-76" cy="-144" r="9" fill="' + pale + '" stroke="' + INK + '" stroke-width="4"/>';
    t += dogArms(pose, fur);
    t += U(['<path d="M -29,-142 C -36,-114 -38,-78 -34,-52 L 34,-52 C 38,-78 36,-114 29,-142 Z" fill="%F%" %S%/>'], fur, 9);
    t += '<ellipse cx="4" cy="-82" rx="23" ry="30" fill="' + pale + '"/>';
    if (o.taches) {
      t += '<circle cx="-24" cy="-108" r="8" fill="' + shade(fur, -0.2) + '"/>' +
        '<circle cx="26" cy="-120" r="6" fill="' + shade(fur, -0.2) + '"/>' +
        '<circle cx="-30" cy="-68" r="5" fill="' + shade(fur, -0.2) + '"/>';
    }
    t += g('translate(0,-136)', dogHead({ fur: fur, pale: pale, mask: o.mask, mood: o.mood }));
    if (o.hat) t += g('translate(0,-136)', sunHat(o.hat));
    return s + (sit ? g('translate(-6,44)', t) : t);
  }

  /* ---------- les petits bonshommes géométriques ----------
     Un corps (rond, carré, ovale ou poire), deux traits pour les bras,
     deux pour les jambes, un chapeau : de quoi fabriquer autant de
     personnages qu'on a d'humeurs à raconter. */
  function mrmCorps(forme) {
    if (forme === 'carre') return '<rect x="-64" y="-200" width="128" height="140" rx="30" fill="%F%" %S%/>';
    if (forme === 'ovale') return '<ellipse cx="0" cy="-130" rx="56" ry="72" fill="%F%" %S%/>';
    if (forme === 'poire') return '<path d="M 0,-206 C 34,-206 48,-182 44,-156 C 40,-130 74,-116 70,-92 ' +
      'C 66,-64 36,-56 0,-56 C -36,-56 -66,-64 -70,-92 C -74,-116 -40,-130 -44,-156 ' +
      'C -48,-182 -34,-206 0,-206 Z" fill="%F%" %S%/>';
    return '<circle cx="0" cy="-130" r="70" fill="%F%" %S%/>';
  }

  function mrmChapeau(o) {
    var c = o.chapeau, y = o.hautCorps;
    if (o.type === 'haut') {
      return U(['<rect x="-74" y="' + (y - 6) + '" width="148" height="14" rx="7" fill="%F%" %S%/>',
        '<rect x="-40" y="' + (y - 54) + '" width="80" height="52" rx="8" fill="%F%" %S%/>'], c, 8);
    }
    if (o.type === 'plat') {
      return U(['<path d="M -58,' + y + ' C -58,' + (y - 34) + ' 58,' + (y - 34) + ' 58,' + y + ' Z" fill="%F%" %S%/>',
        '<rect x="-64" y="' + (y - 6) + '" width="128" height="12" rx="6" fill="%F%" %S%/>'], c, 8);
    }
    if (o.type === 'noeud') {
      return U(['<path d="M -6,' + (y + 4) + ' L -48,' + (y - 22) + ' L -48,' + (y + 24) + ' Z" fill="%F%" %S%/>',
        '<path d="M 6,' + (y + 4) + ' L 48,' + (y - 22) + ' L 48,' + (y + 24) + ' Z" fill="%F%" %S%/>',
        '<circle cx="0" cy="' + (y + 4) + '" r="14" fill="%F%" %S%/>'], c, 8);
    }
    if (o.type === 'fleur') {
      return g('translate(0,' + (y + 26) + ') scale(1.5)', P.flower({ color: c }));
    }
    return '';
  }

  function mrm(o) {
    o = o || {};
    var c = o.couleur || '#f7c518';
    var forme = o.forme || 'rond';
    var pose = o.pose || 'stand';
    var mood = o.mood || 'happy';
    var haut = forme === 'carre' ? -200 : (forme === 'poire' ? -206 : (forme === 'ovale' ? -202 : -200));
    var s = '';

    /* jambes */
    if (pose === 'run') {
      s += line('M -14,-64 C -26,-44 -38,-26 -40,-12', INK, 7) + line('M 14,-64 C 24,-46 28,-28 26,-12', INK, 7) +
        '<ellipse cx="-46" cy="-8" rx="21" ry="10" fill="' + INK + '"/>' +
        '<ellipse cx="32" cy="-8" rx="21" ry="10" fill="' + INK + '"/>';
    } else if (pose === 'jump') {
      s += line('M -14,-66 C -28,-50 -44,-40 -54,-36', INK, 7) + line('M 14,-66 C 28,-50 44,-42 54,-38', INK, 7) +
        '<ellipse cx="-58" cy="-34" rx="20" ry="10" fill="' + INK + '" transform="rotate(-25 -58 -34)"/>' +
        '<ellipse cx="58" cy="-36" rx="20" ry="10" fill="' + INK + '" transform="rotate(25 58 -36)"/>';
    } else {
      s += line('M -18,-62 L -18,-14', INK, 7) + line('M 18,-62 L 18,-14', INK, 7) +
        '<ellipse cx="-20" cy="-9" rx="22" ry="10" fill="' + INK + '"/>' +
        '<ellipse cx="20" cy="-9" rx="22" ry="10" fill="' + INK + '"/>';
    }

    /* bras */
    var bg1, bd1, mg, md;
    if (pose === 'wave') { bg1 = 'M -58,-150 C -84,-142 -96,-128 -98,-114'; bd1 = 'M 58,-152 C 88,-168 104,-196 106,-216'; mg = [-102, -110]; md = [110, -222]; }
    else if (pose === 'armsup' || pose === 'jump') { bg1 = 'M -58,-152 C -86,-170 -102,-196 -104,-216'; bd1 = 'M 58,-152 C 86,-170 102,-196 104,-216'; mg = [-108, -222]; md = [108, -222]; }
    else if (pose === 'point') { bg1 = 'M -58,-148 C -82,-140 -94,-128 -96,-114'; bd1 = 'M 58,-150 C 88,-152 112,-158 130,-164'; mg = [-100, -110]; md = [136, -166]; }
    else if (pose === 'hold') { bg1 = 'M -58,-146 C -78,-138 -88,-124 -88,-110'; bd1 = 'M 58,-146 C 78,-138 88,-124 88,-110'; mg = [-92, -106]; md = [92, -106]; }
    else if (pose === 'shrug') { bg1 = 'M -58,-154 C -84,-160 -100,-152 -106,-140'; bd1 = 'M 58,-154 C 84,-160 100,-152 106,-140'; mg = [-110, -136]; md = [110, -136]; }
    else { bg1 = 'M -58,-148 C -82,-140 -94,-126 -96,-112'; bd1 = 'M 58,-148 C 82,-140 94,-126 96,-112'; mg = [-100, -108]; md = [100, -108]; }
    s += line(bg1, INK, 6) + line(bd1, INK, 6);

    /* corps */
    s += U([mrmCorps(forme)], c, 9);

    /* mains, par-dessus, comme de petites moufles */
    s += '<ellipse cx="' + mg[0] + '" cy="' + mg[1] + '" rx="13" ry="15" fill="' + c + '" stroke="' + INK + '" stroke-width="5"/>';
    s += '<ellipse cx="' + md[0] + '" cy="' + md[1] + '" rx="13" ry="15" fill="' + c + '" stroke="' + INK + '" stroke-width="5"/>';

    /* visage */
    var ey = -156;
    s += '<ellipse cx="-23" cy="' + ey + '" rx="14" ry="17" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="23" cy="' + ey + '" rx="14" ry="17" fill="#fff" stroke="' + INK + '" stroke-width="4"/>';
    if (mood === 'sleep') {
      s += line('M -34,' + ey + ' q 11,9 22,0', INK, 4) + line('M 12,' + ey + ' q 11,9 22,0', INK, 4);
    } else if (mood === 'fache') {
      s += '<circle cx="-21" cy="' + (ey + 2) + '" r="6" fill="' + INK + '"/><circle cx="21" cy="' + (ey + 2) + '" r="6" fill="' + INK + '"/>';
      s += line('M -38,' + (ey - 22) + ' L -10,' + (ey - 12) + ' M 38,' + (ey - 22) + ' L 10,' + (ey - 12), INK, 6);
    } else if (mood === 'wow') {
      s += '<circle cx="-21" cy="' + ey + '" r="7" fill="' + INK + '"/><circle cx="21" cy="' + ey + '" r="7" fill="' + INK + '"/>';
    } else {
      s += '<circle cx="-19" cy="' + (ey + 2) + '" r="6" fill="' + INK + '"/><circle cx="25" cy="' + (ey + 2) + '" r="6" fill="' + INK + '"/>';
    }
    /* le nez, une petite bosse ronde */
    s += '<circle cx="0" cy="' + (ey + 26) + '" r="11" fill="' + shade(c, -0.22) + '" stroke="' + INK + '" stroke-width="4"/>';
    /* la bouche */
    if (mood === 'fache') s += line('M -20,-98 q 20,-16 40,0', INK, 5);
    else if (mood === 'sad') s += line('M -18,-98 q 18,-14 36,0', INK, 5);
    else if (mood === 'wow') s += '<ellipse cx="0" cy="-104" rx="12" ry="14" fill="#b8355c" stroke="' + INK + '" stroke-width="4"/>';
    else s += line('M -24,-112 q 24,26 48,0', INK, 5);

    if (o.cheveux) {
      s += U(['<circle cx="-56" cy="' + (haut + 44) + '" r="20" fill="%F%" %S%/>',
        '<circle cx="56" cy="' + (haut + 44) + '" r="20" fill="%F%" %S%/>'], o.cheveux, 7);
    }
    if (o.chapeau && !o.sansChapeau) s += mrmChapeau({ chapeau: o.chapeau, type: o.type || 'haut', hautCorps: haut });
    return s;
  }

  /* ---------- mouton (Suzy) ---------- */
  function sheep(o) {
    o = o || {};
    var wool = '#fdfbf7', skin = '#efe6ea', dress = o.cloth || '#8ec9f0';
    var pose = o.pose || 'stand';
    var s = '';
    s += girlLegs(pose, skin);
    var t = girlArms(pose, skin);
    t += U(['<path d="M -28,-138 C -34,-112 -46,-80 -50,-56 L 50,-56 C 46,-80 34,-112 28,-138 Z" fill="%F%" %S%/>'], dress, 9);
    t += g('translate(0,-132)',
      U(['<ellipse cx="-16" cy="-56" rx="30" ry="28" fill="%F%" %S%/>',
        '<ellipse cx="16" cy="-64" rx="24" ry="22" fill="%F%" %S%/>',
        '<ellipse cx="-34" cy="-34" rx="22" ry="20" fill="%F%" %S%/>',
        '<ellipse cx="12" cy="-30" rx="26" ry="24" fill="%F%" %S%/>'], wool, 9) +
      U(['<ellipse cx="34" cy="-44" rx="26" ry="24" fill="%F%" %S%/>',
        '<ellipse cx="58" cy="-40" rx="14" ry="11" fill="%F%" %S%/>'], skin, 9) +
      '<ellipse cx="62" cy="-44" rx="3.5" ry="4.5" fill="' + INK + '"/><ellipse cx="66" cy="-37" rx="3.5" ry="4.5" fill="' + INK + '"/>' +
      '<circle cx="28" cy="-50" r="10" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="46" cy="-52" r="10" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="30" cy="-50" r="4.5" fill="' + INK + '"/><circle cx="48" cy="-52" r="4.5" fill="' + INK + '"/>' +
      line('M 30,-26 q 12,12 22,0', INK, 4));
    return s + (pose === 'sit' ? g('translate(-6,42)', t) : t);
  }

  /* ---------- bonhomme de neige ---------- */
  function snowman(o) {
    o = o || {};
    var s = U([
      '<ellipse cx="0" cy="-30" rx="34" ry="30" fill="%F%" %S%/>',
      '<ellipse cx="0" cy="-78" rx="26" ry="24" fill="%F%" %S%/>',
      '<ellipse cx="0" cy="-118" rx="24" ry="22" fill="%F%" %S%/>',
      '<ellipse cx="-3" cy="-138" rx="10" ry="8" fill="%F%" %S%/>'
    ], '#fdfcff', 9);
    s += '<circle cx="-9" cy="-122" r="6" fill="' + INK + '"/><circle cx="9" cy="-122" r="6" fill="' + INK + '"/>' +
      '<circle cx="-7" cy="-124" r="2" fill="#fff"/><circle cx="11" cy="-124" r="2" fill="#fff"/>';
    s += U(['<path d="M 0,-114 L 34,-108 L 0,-102 Z" fill="%F%" %S%/>'], '#ff8a3d', 6);
    s += line('M -12,-100 q 12,10 24,0', INK, 4);
    s += '<circle cx="0" cy="-84" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-72" r="4.5" fill="' + INK + '"/>';
    s += line('M -25,-84 C -44,-90 -52,-102 -54,-112', '#8a5a3b', 6) + line('M -50,-104 l -12,-4 M -50,-104 l -6,-12', '#8a5a3b', 5);
    s += line('M 25,-84 C 44,-90 52,-102 54,-112', '#8a5a3b', 6) + line('M 50,-104 l 12,-4 M 50,-104 l 6,-12', '#8a5a3b', 5);
    s += '<path d="M -14,-142 q 6,-16 16,-8" fill="none" stroke="#4a7a3a" stroke-width="5" stroke-linecap="round"/>';
    return s;
  }

  /* ---------- dinosaure en peluche ---------- */
  function dino(o) {
    o = o || {};
    var c = o.color || '#6fc46f';
    var s = U([
      '<ellipse cx="0" cy="-26" rx="28" ry="22" fill="%F%" %S%/>',
      '<ellipse cx="24" cy="-52" rx="18" ry="15" fill="%F%" %S%/>',
      '<path d="M -26,-24 C -50,-20 -56,-4 -44,2 C -40,-8 -32,-12 -22,-14 Z" fill="%F%" %S%/>'
    ], c, 8);
    s += '<circle cx="28" cy="-56" r="4.5" fill="' + INK + '"/>';
    s += line('M -8,-46 l 6,-10 l 6,10 M 4,-50 l 6,-10 l 6,10', shade(c, -0.3), 5);
    s += line('M -12,-6 l 0,10 M 12,-6 l 0,10', c, 8);
    return s;
  }

  /* ============================================================
     ACCESSOIRES & DÉCORS
     ============================================================ */

  var P = {};

  P.sun = function (o) {
    var c = o.color || '#ffd93d', r = 46;
    var rays = '', i;
    for (i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      rays += line('M ' + (Math.cos(a) * (r + 12)).toFixed(1) + ',' + (Math.sin(a) * (r + 12)).toFixed(1) +
        ' L ' + (Math.cos(a) * (r + 26)).toFixed(1) + ',' + (Math.sin(a) * (r + 26)).toFixed(1), c, 7);
    }
    return rays + '<circle cx="0" cy="0" r="' + r + '" fill="' + c + '"/>';
  };

  P.moon = function () {
    return '<path d="M 18,-34 A 38,38 0 1 0 18,34 A 30,30 0 1 1 18,-34 Z" fill="#fff7d6"/>';
  };

  P.cloud = function (o) {
    return U(['<ellipse cx="-34" cy="4" rx="34" ry="24" fill="%F%" %S%/>',
      '<ellipse cx="4" cy="-10" rx="40" ry="30" fill="%F%" %S%/>',
      '<ellipse cx="42" cy="6" rx="30" ry="22" fill="%F%" %S%/>'], o.color || '#ffffff', 0);
  };

  P.palm = function () {
    var s = line('M 0,0 C -8,-50 -6,-90 -14,-134', '#a9773f', 14);
    var leaves = [[-1, -8], [1, -8], [-1, 12], [1, 12], [-1, 32], [1, 32]];
    var out = '';
    for (var i = 0; i < leaves.length; i++) {
      var f = leaves[i][0], rot = leaves[i][1];
      out += g('translate(-14,-134) scale(' + f + ',1) rotate(' + rot + ')',
        U(['<path d="M 0,0 C 30,-22 66,-20 84,-2 C 62,-6 34,4 0,10 Z" fill="%F%" %S%/>'], '#5f9350', 7));
    }
    return s + out + U(['<circle cx="-14" cy="-128" r="9" fill="%F%" %S%/>',
      '<circle cx="-2" cy="-124" r="9" fill="%F%" %S%/>'], '#c98a3f', 5);
  };

  P.parasol = function (o) {
    var c1 = o.color || '#ff5c8a', c2 = '#fffdf5';
    var s = line('M 0,0 L 6,-120', '#c9a26b', 8);
    var arcs = '';
    for (var i = -3; i <= 2; i++) {
      var x0 = i * 30, x1 = (i + 1) * 30;
      arcs += '<path d="M ' + x0 + ',-118 Q ' + ((x0 + x1) / 2) + ',-150 ' + x1 + ',-118 L ' + x1 + ',-118 Z" fill="none"/>';
    }
    s += U(['<path d="M -96,-116 C -96,-176 96,-176 96,-116 Z" fill="%F%" %S%/>'], c1, 8);
    s += '<path d="M -60,-146 C -46,-172 -14,-176 -2,-172 L -2,-118 L -46,-118 Z" fill="' + c2 + '"/>' +
      '<path d="M 30,-160 C 48,-152 62,-138 66,-118 L 30,-118 Z" fill="' + c2 + '"/>' +
      '<path d="M -96,-116 C -96,-176 96,-176 96,-116" fill="none" stroke="' + INK + '" stroke-width="5"/>' +
      line('M -96,-116 L 96,-116', INK, 5);
    return s;
  };

  P.ball = function (o) {
    var c = o.color || '#ff5c5c', r = o.r || 30;
    return '<circle cx="0" cy="' + (-r) + '" r="' + r + '" fill="#fffdf5" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M 0,' + (-2 * r) + ' C ' + (r * 0.7) + ',' + (-r * 1.4) + ' ' + (r * 0.7) + ',' + (-r * 0.6) + ' 0,0" fill="' + c + '" opacity=".95"/>' +
      '<path d="M 0,' + (-2 * r) + ' C ' + (-r * 0.7) + ',' + (-r * 1.4) + ' ' + (-r * 0.7) + ',' + (-r * 0.6) + ' 0,0" fill="#ffd93d" opacity=".95"/>' +
      '<circle cx="0" cy="' + (-r) + '" r="' + r + '" fill="none" stroke="' + INK + '" stroke-width="5"/>';
  };

  P.sandcastle = function (o) {
    var c = o.color || '#f0cf94', d = shade(c, -0.18);
    var s = U([
      '<path d="M -90,0 L -90,-54 L -54,-54 L -54,0 Z" fill="%F%" %S%/>',
      '<path d="M -58,0 L -58,-40 L 58,-40 L 58,0 Z" fill="%F%" %S%/>',
      '<path d="M 54,0 L 54,-54 L 90,-54 L 90,0 Z" fill="%F%" %S%/>',
      '<path d="M -26,0 L -26,-84 L 26,-84 L 26,0 Z" fill="%F%" %S%/>',
      '<path d="M -90,-54 l 0,-12 l 12,0 l 0,12 M -66,-54 l 0,-12 l 12,0 l 0,12" fill="%F%" %S%/>',
      '<path d="M 54,-54 l 0,-12 l 12,0 l 0,12 M 78,-54 l 0,-12 l 12,0 l 0,12" fill="%F%" %S%/>',
      '<path d="M -26,-84 l 0,-12 l 12,0 l 0,12 M -2,-84 l 0,-12 l 12,0 l 0,12" fill="%F%" %S%/>'
    ], c, 8);
    s += '<path d="M -14,0 L -14,-26 A 14,14 0 0 1 14,-26 L 14,0 Z" fill="' + d + '" stroke="' + INK + '" stroke-width="5"/>';
    s += line('M 0,-96 L 0,-124', '#8a6a4a', 4) + '<path d="M 0,-124 L 40,-114 L 0,-104 Z" fill="#ff5c8a" stroke="' + INK + '" stroke-width="4"/>';
    return s;
  };

  P.bucket = function (o) {
    var c = o.color || '#ff5c8a';
    return U(['<path d="M -24,-44 L 24,-44 L 18,0 L -18,0 Z" fill="%F%" %S%/>'], c, 8) +
      line('M -24,-44 C -12,-70 12,-70 24,-44', shade(c, -0.3), 5) +
      P.spade({ color: '#ffd93d', x: 0 });
  };

  P.spade = function (o) {
    var c = o.color || '#ffd93d';
    return g('translate(26,-10) rotate(18)', line('M 0,0 L 0,-56', c, 7) +
      U(['<path d="M -14,0 L 14,0 L 10,26 L -10,26 Z" fill="%F%" %S%/>'], c, 7));
  };

  P.starfish = function (o) {
    var c = o.color || '#ff9f5c', pts = '', i;
    for (i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 24;
      pts += (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1) + ' ';
    }
    return '<polygon points="' + pts + '" fill="' + c + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>';
  };

  P.shell = function (o) {
    var c = o.color || '#ffd9e2';
    return U(['<path d="M 0,0 C -26,0 -30,-26 0,-34 C 30,-26 26,0 0,0 Z" fill="%F%" %S%/>'], c, 6) +
      line('M 0,-2 L 0,-32 M -10,-4 L -5,-30 M 10,-4 L 5,-30', shade(c, -0.28), 3);
  };

  P.seagull = function () {
    return line('M -22,0 q 11,-14 22,0 q 11,-14 22,0', INK, 4);
  };

  P.crab = function (o) {
    var c = o.color || '#ff6b5c';
    return U(['<ellipse cx="0" cy="-14" rx="26" ry="18" fill="%F%" %S%/>',
      '<path d="M -32,-24 C -46,-34 -44,-48 -32,-46 C -22,-44 -22,-32 -26,-26 Z" fill="%F%" %S%/>',
      '<path d="M 32,-24 C 46,-34 44,-48 32,-46 C 22,-44 22,-32 26,-26 Z" fill="%F%" %S%/>'], c, 7) +
      '<circle cx="-9" cy="-22" r="5" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="9" cy="-22" r="5" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="-9" cy="-22" r="2.2" fill="' + INK + '"/><circle cx="9" cy="-22" r="2.2" fill="' + INK + '"/>' +
      line('M -18,-2 l -8,8 M 0,-2 l 0,10 M 18,-2 l 8,8', c, 5);
  };

  P.towel = function (o) {
    var c = o.color || '#61c9e8';
    return U(['<path d="M -80,0 L -74,-26 L 74,-26 L 80,0 Z" fill="%F%" %S%/>'], c, 7) +
      line('M -60,-24 L -56,-2 M -20,-24 L -18,-2 M 20,-24 L 20,-2 M 58,-24 L 60,-2', shade(c, -0.25), 6);
  };

  P.icecream = function (o) {
    var c = o.color || '#ff9ec4', c2 = o.color2 || '#fff1a8';
    return U(['<path d="M -18,-30 L 18,-30 L 0,16 Z" fill="%F%" %S%/>'], '#e0a860', 6) +
      U(['<circle cx="-10" cy="-42" r="17" fill="%F%" %S%/>'], c, 6) +
      U(['<circle cx="11" cy="-46" r="16" fill="%F%" %S%/>'], c2, 6) +
      U(['<circle cx="0" cy="-66" r="15" fill="%F%" %S%/>'], '#a97ce0', 6) +
      '<circle cx="-3" cy="-80" r="5" fill="#ff5c5c" stroke="' + INK + '" stroke-width="3"/>';
  };

  P.watermelon = function () {
    return U(['<path d="M -46,0 A 46,46 0 0 1 46,0 Z" fill="%F%" %S%/>'], '#ff6b7d', 7) +
      '<path d="M -46,0 A 46,46 0 0 0 46,0 Z" fill="none"/>' +
      line('M -46,0 L 46,0', '#8fd45c', 9) +
      '<circle cx="-20" cy="-16" r="3.5" fill="' + INK + '"/><circle cx="4" cy="-24" r="3.5" fill="' + INK + '"/>' +
      '<circle cx="24" cy="-14" r="3.5" fill="' + INK + '"/>';
  };

  P.float = function (o) {
    var c = o.color || '#ff8a5c';
    return '<circle cx="0" cy="-34" r="34" fill="' + c + '" stroke="' + INK + '" stroke-width="6"/>' +
      '<path d="M -34,-34 a 34,34 0 0 1 34,-34 l 0,0 a 34,34 0 0 1 0,0 Z" fill="#fffdf5"/>' +
      '<path d="M 0,-68 A 34,34 0 0 1 34,-34 L 0,-34 Z" fill="#fffdf5"/>' +
      '<path d="M -34,-34 A 34,34 0 0 1 0,-68 L 0,-34 Z" fill="#fffdf5"/>' +
      '<circle cx="0" cy="-34" r="34" fill="none" stroke="' + INK + '" stroke-width="6"/>' +
      '<circle cx="0" cy="-34" r="13" fill="#bfe8f7" stroke="' + INK + '" stroke-width="5"/>';
  };

  P.tent = function (o) {
    var c = o.color || '#f2a03d';
    var s = U(['<path d="M 0,-130 L 96,0 L -96,0 Z" fill="%F%" %S%/>'], c, 9);
    s += '<path d="M 0,-124 L 40,0 L -40,0 Z" fill="' + shade(c, -0.35) + '" stroke="' + INK + '" stroke-width="5"/>';
    s += line('M 0,-124 L 0,0', INK, 4);
    s += line('M -96,0 L -118,-16 M 96,0 L 118,-16', INK, 4);
    return s;
  };

  P.campfire = function () {
    var s = line('M -44,-6 L 44,-18 M -44,-18 L 44,-6', '#8a5a3b', 11);
    s += U(['<path d="M 0,-96 C 26,-70 30,-46 20,-28 C 14,-16 -14,-16 -20,-28 C -30,-46 -26,-70 0,-96 Z" fill="%F%" %S%/>'], '#ff8a1f', 7);
    s += '<path d="M 0,-66 C 12,-50 14,-38 8,-30 C 4,-24 -4,-24 -8,-30 C -14,-38 -12,-50 0,-66 Z" fill="#ffd93d"/>';
    return s;
  };

  P.log = function () {
    return U(['<rect x="-56" y="-24" width="112" height="24" rx="12" fill="%F%" %S%/>'], '#a9773f', 7) +
      '<ellipse cx="56" cy="-12" rx="9" ry="12" fill="#c99a5f" stroke="' + INK + '" stroke-width="4"/>';
  };

  P.tree = function (o) {
    var c = o.color || '#5f9350';
    return line('M 0,0 L 0,-70', '#8a5a3b', 16) +
      U(['<circle cx="-34" cy="-96" r="38" fill="%F%" %S%/>',
        '<circle cx="24" cy="-108" r="42" fill="%F%" %S%/>',
        '<circle cx="0" cy="-72" r="36" fill="%F%" %S%/>',
        '<circle cx="44" cy="-72" r="30" fill="%F%" %S%/>'], c, 9);
  };

  P.pine = function (o) {
    var c = o.color || '#3d6b52';
    return line('M 0,0 L 0,-30', '#6b4a33', 12) +
      U(['<path d="M 0,-140 L 34,-86 L -34,-86 Z" fill="%F%" %S%/>',
        '<path d="M 0,-112 L 44,-52 L -44,-52 Z" fill="%F%" %S%/>',
        '<path d="M 0,-80 L 54,-22 L -54,-22 Z" fill="%F%" %S%/>'], c, 8);
  };

  P.snowpine = function () {
    return P.pine({ color: '#3d6b52' }) +
      '<path d="M 0,-140 L 22,-105 L -22,-105 Z" fill="#fdfcff"/>' +
      '<path d="M 0,-112 L 28,-74 L -28,-74 Z" fill="#fdfcff" opacity=".9"/>';
  };

  P.bush = function (o) {
    return U(['<ellipse cx="-24" cy="-14" rx="28" ry="22" fill="%F%" %S%/>',
      '<ellipse cx="12" cy="-24" rx="32" ry="26" fill="%F%" %S%/>',
      '<ellipse cx="40" cy="-12" rx="24" ry="20" fill="%F%" %S%/>'], o.color || '#6fa057', 8);
  };

  P.flower = function (o) {
    var c = o.color || '#ff7ab8', s = line('M 0,0 L 0,-26', '#5f9350', 4), i;
    for (i = 0; i < 5; i++) {
      var an = i * 72 * Math.PI / 180;
      s += '<circle cx="' + (Math.cos(an) * 10).toFixed(1) + '" cy="' + (-26 + Math.sin(an) * 10).toFixed(1) + '" r="9" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>';
    }
    s += '<circle cx="0" cy="-26" r="6" fill="#ffd93d" stroke="' + INK + '" stroke-width="3"/>';
    return s;
  };

  P.butterfly = function (o) {
    var c = o.color || '#ffb85c';
    return U(['<ellipse cx="-14" cy="-8" rx="14" ry="11" fill="%F%" %S%/>',
      '<ellipse cx="14" cy="-8" rx="14" ry="11" fill="%F%" %S%/>',
      '<ellipse cx="-11" cy="6" rx="10" ry="8" fill="%F%" %S%/>',
      '<ellipse cx="11" cy="6" rx="10" ry="8" fill="%F%" %S%/>'], c, 6) +
      '<ellipse cx="0" cy="-1" rx="4" ry="14" fill="' + INK + '"/>' +
      line('M -2,-14 l -8,-10 M 2,-14 l 8,-10', INK, 3);
  };

  /* ficelle : relie un point à un autre (cerf-volant, ballon…) */
  P.tether = function (o) {
    var dx = o.dx || 0, dy = o.dy || 0;
    var qx = o.qx !== undefined ? o.qx : dx * 0.35;
    var qy = o.qy !== undefined ? o.qy : dy * 0.15;
    return line('M 0,0 Q ' + qx + ',' + qy + ' ' + dx + ',' + dy, o.color || INK, o.w || 3);
  };

  P.kite = function (o) {
    var c = o.color || '#e8436e';
    return U(['<path d="M 0,-46 L 32,0 L 0,46 L -32,0 Z" fill="%F%" %S%/>'], c, 7) +
      '<path d="M 0,-46 L 32,0 L 0,0 Z" fill="' + shade(c, 0.35) + '"/>' +
      '<path d="M 0,46 L -32,0 L 0,0 Z" fill="' + shade(c, 0.35) + '"/>' +
      line('M 0,-46 L 0,46 M -32,0 L 32,0', INK, 3.5) +
      line('M 0,46 c -14,14 14,26 0,40 c -14,14 14,26 0,40', INK, 3.5);
  };

  P.boat = function (o) {
    var c = o.color || '#e8436e';
    return U(['<path d="M -70,-20 L 70,-20 L 50,16 L -50,16 Z" fill="%F%" %S%/>'], c, 8) +
      line('M 0,-20 L 0,-116', '#a9773f', 7) +
      U(['<path d="M 6,-112 L 62,-30 L 6,-30 Z" fill="%F%" %S%/>'], '#fffdf5', 7) +
      U(['<path d="M -6,-104 L -50,-32 L -6,-32 Z" fill="%F%" %S%/>'], '#ffd93d', 7);
  };

  P.car = function (o) {
    var c = o.color || '#e8436e';
    var s = U(['<path d="M -110,-40 L -78,-88 L 66,-88 L 100,-40 Z" fill="%F%" %S%/>',
      '<rect x="-120" y="-46" width="230" height="46" rx="20" fill="%F%" %S%/>'], c, 9);
    s += '<path d="M -72,-80 L -8,-80 L -8,-48 L -92,-48 Z" fill="#bfe8f7" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M 4,-80 L 60,-80 L 88,-48 L 4,-48 Z" fill="#bfe8f7" stroke="' + INK + '" stroke-width="5"/>';
    s += '<circle cx="-64" cy="2" r="26" fill="#4a3b42" stroke="' + INK + '" stroke-width="5"/>' +
      '<circle cx="56" cy="2" r="26" fill="#4a3b42" stroke="' + INK + '" stroke-width="5"/>' +
      '<circle cx="-64" cy="2" r="10" fill="#cfd6da"/><circle cx="56" cy="2" r="10" fill="#cfd6da"/>';
    return s;
  };

  P.suitcase = function (o) {
    var c = o.color || '#c96b3d';
    return U(['<rect x="-40" y="-52" width="80" height="52" rx="8" fill="%F%" %S%/>'], c, 7) +
      line('M -14,-52 q 14,-18 28,0', INK, 5) + line('M -40,-30 L 40,-30', shade(c, -0.3), 5);
  };

  P.marshmallow = function () {
    return line('M 0,0 L 70,-40', '#a9773f', 5) +
      '<rect x="64" y="-56" width="18" height="18" rx="5" fill="#fff6ec" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<rect x="76" y="-64" width="18" height="18" rx="5" fill="#ffe8d0" stroke="' + INK + '" stroke-width="3.5"/>';
  };

  /* l'arroseur du jardin */
  P.sprinkler = function (o) {
    var c = o.color || '#4f8a3d';
    var s = line('M 0,0 L 0,-34', c, 8) +
      U(['<ellipse cx="0" cy="-2" rx="24" ry="8" fill="%F%" %S%/>'], c, 6) +
      '<circle cx="0" cy="-38" r="9" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/>';
    var i;
    for (i = -2; i <= 2; i++) {
      var a1 = i * 22;
      s += line('M 0,-42 q ' + (a1 * 1.8) + ',-40 ' + (a1 * 3.4) + ',-6', '#8fd0e8', 5, 'opacity=".85"');
    }
    return s;
  };

  /* le trampoline du jardin */
  P.trampoline = function (o) {
    var c = o.color || '#3f6ea8';
    return line('M -78,0 L -62,-34 M 78,0 L 62,-34 M -40,0 L -34,-34 M 40,0 L 34,-34', '#8a97a8', 7) +
      U(['<ellipse cx="0" cy="-38" rx="96" ry="22" fill="%F%" %S%/>'], c, 8) +
      '<ellipse cx="0" cy="-40" rx="78" ry="15" fill="#4a4550" stroke="' + INK + '" stroke-width="5"/>';
  };

  /* la mangue, fruit de l'été */
  P.mangue = function (o) {
    return U(['<path d="M 0,0 C -26,-4 -32,-30 -18,-44 C -4,-58 24,-52 28,-32 C 32,-14 20,2 0,0 Z" fill="%F%" %S%/>'], o.color || '#f2b93f', 7) +
      '<path d="M 10,-44 C 24,-38 30,-20 22,-8 C 16,0 6,0 2,-2 C 18,-10 22,-30 10,-44 Z" fill="#e2593c"/>' +
      '<path d="M 4,-6 C -14,-10 -20,-28 -10,-40" fill="none" stroke="#e8a83c" stroke-width="5" stroke-linecap="round"/>' +
      line('M 12,-50 q 4,-12 -4,-16', '#6f9147', 5);
  };

  /* la glacière */
  P.esky = function (o) {
    var c = o.color || '#4f9cb5';
    return U(['<rect x="-46" y="-40" width="92" height="40" rx="6" fill="%F%" %S%/>'], c, 8) +
      U(['<rect x="-50" y="-52" width="100" height="14" rx="5" fill="%F%" %S%/>'], '#fdf7ea', 8) +
      line('M -20,-46 L 20,-46', shade(c, -0.3), 4);
  };

  P.hedgehog = function (o) {
    var c = o.color || '#8a6a4a';
    var spikes = '<path d="M -44,-2 L -38,-30 L -31,-15 L -25,-38 L -18,-21 L -10,-46 L -3,-29 L 4,-50 ' +
      'L 12,-31 L 19,-45 L 26,-29 L 33,-39 L 38,-19 L 42,-25 L 42,-2 Z" fill="%F%" %S%/>';
    var body = '<path d="M -42,-2 C -44,-24 -20,-36 4,-34 C 28,-32 42,-18 42,-2 Z" fill="%F%" %S%/>';
    var s = U([spikes, body], c, 7);
    s += U(['<path d="M 30,-2 C 30,-22 44,-30 58,-26 C 70,-22 74,-12 72,-2 Z" fill="%F%" %S%/>'], '#f2ddc2', 7);
    s += '<circle cx="52" cy="-18" r="4.2" fill="' + INK + '"/>' +
      '<ellipse cx="70" cy="-12" rx="5.5" ry="4.5" fill="' + INK + '"/>' +
      line('M 56,-6 q 8,5 14,0', INK, 3);
    s += '<ellipse cx="-16" cy="0" rx="9" ry="5" fill="' + shade(c, -0.3) + '"/>' +
      '<ellipse cx="26" cy="0" rx="9" ry="5" fill="' + shade(c, -0.3) + '"/>';
    return s;
  };

  P.snowball = function (o) {
    var r = o.r || 14;
    return '<circle cx="0" cy="0" r="' + r + '" fill="#fdfcff" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="' + (-r * .3) + '" cy="' + (-r * .3) + '" r="' + (r * .3) + '" fill="#e8f4fb"/>';
  };

  P.star = function (o) {
    var r = o.r || 9, c = o.color || '#fff7d6', pts = '', i;
    for (i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r;
      pts += (Math.cos(a) * rr).toFixed(1) + ',' + (Math.sin(a) * rr).toFixed(1) + ' ';
    }
    return '<polygon points="' + pts + '" fill="' + c + '"/>';
  };

  P.snowflake = function (o) {
    var r = o.r || 14, c = o.color || '#eaf6ff', s = '', i;
    for (i = 0; i < 6; i++) {
      s += g('rotate(' + (i * 60) + ')', line('M 0,0 L 0,' + (-r) + ' M 0,' + (-r * 0.6) + ' l -5,-5 M 0,' + (-r * 0.6) + ' l 5,-5', c, 3));
    }
    return s;
  };

  /* un cube de bois, qui se pose seul ou s'empile en tour */
  P.cube = function (o) {
    var c = o.color || '#e8b44a';
    var s = U(['<rect x="-22" y="-44" width="44" height="44" rx="6" fill="%F%" %S%/>'], c, 6);
    if (o.lettre) {
      s += '<text x="0" y="-14" text-anchor="middle" font-family="' + FONT +
        '" font-size="26" font-weight="800" fill="' + INK + '">' + esc(o.lettre) + '</text>';
    }
    return s;
  };

  /* une tour de cubes : ce que construisent les enfants, et ce qui s'écroule */
  P.tourcubes = function (o) {
    var cs = o.colors || ['#e0453c', '#4a7fc1', '#7ab648', '#f7c518'];
    var n = o.n || 4, s = '', i;
    for (i = 0; i < n; i++) {
      s += g('translate(' + ((i % 2 ? 5 : -5)) + ',' + (-i * 42) + ') rotate(' + ((i % 2 ? 2 : -2)) + ')',
        P.cube({ color: cs[i % cs.length] }));
    }
    return s;
  };

  /* la cabane de branches : deux perches en A, des traverses, et parfois
     un toit posé dessus. « ecroulee » donne le tas d'avant (ou d'après). */
  P.cabane = function (o) {
    var c = o.color || '#a9773f';
    if (o.ecroulee) {
      return line('M -118,-8 L 58,-30', c, 13) + line('M -76,-32 L 108,-10', c, 11) +
        line('M -42,-6 L 116,-38', c, 10) + line('M -104,-36 L 24,-10', c, 9);
    }
    var perches = line('M -108,0 L 0,-168', c, 13) + line('M 108,0 L 0,-168', c, 13);
    var s = perches + line('M -60,-70 L 60,-70', c, 10) + line('M -33,-116 L 33,-116', c, 9);
    if (o.toit) {
      s += '<g opacity=".55">' +
        U(['<path d="M 0,-176 L 94,-14 L -94,-14 Z" fill="%F%" %S%/>'], o.toit, 6) + '</g>';
      s += perches;
    }
    return s;
  };

  /* La cabane dans l'arbre — l'autre est un portique de branches, celle-ci
     est une vraie maison perchée, avec l'échelle qui manque toujours un
     barreau. On la dessine de bas en haut : le tronc, les feuilles, puis la
     cabane par-dessus, pour que le toit sorte du feuillage. */
  P.cabanearbre = function (o) {
    var bois = o.color || '#b5834a';
    var feuilles = o.feuilles || '#5f9350';
    var echelle = '#8a5a3b';
    return line('M 0,0 L 0,-150', echelle, 26) +
      U(['<circle cx="-70" cy="-246" r="44" fill="%F%" %S%/>',
        '<circle cx="60" cy="-254" r="46" fill="%F%" %S%/>',
        '<circle cx="-6" cy="-286" r="46" fill="%F%" %S%/>',
        '<circle cx="86" cy="-214" r="34" fill="%F%" %S%/>',
        '<circle cx="-94" cy="-206" r="34" fill="%F%" %S%/>'], feuilles, 9) +
      U(['<rect x="-84" y="-130" width="168" height="14" rx="4" fill="%F%" %S%/>'], echelle, 7) +
      U(['<rect x="-62" y="-192" width="124" height="62" fill="%F%" %S%/>'], bois, 8) +
      U(['<path d="M -82,-188 L 0,-242 L 82,-188 Z" fill="%F%" %S%/>'], o.toit || '#c9622f', 8) +
      '<rect x="-20" y="-180" width="40" height="34" rx="5" fill="#bfe8f7" stroke="' +
      INK + '" stroke-width="5"/>' +
      line('M -58,-4 L -46,-126', echelle, 8) + line('M -22,-4 L -14,-126', echelle, 8) +
      line('M -55,-34 L -20,-33', echelle, 6) +
      line('M -51,-66 L -17,-65', echelle, 6) +
      line('M -48,-98 L -15,-97', echelle, 6);
  };

  /* une étagère de livres : de quoi poser une bibliothèque derrière les têtes */
  P.etagere = function (o) {
    var c = o.color || '#a9773f';
    var dos = ['#e0453c', '#4a7fc1', '#7ab648', '#f7c518', '#a98cf0', '#3fb3b0', '#f0862c'];
    var s = U(['<rect x="-96" y="-16" width="192" height="16" rx="4" fill="%F%" %S%/>'], c, 6);
    var i, x = -86;
    for (i = 0; i < 8; i++) {
      var h = 52 + (i * 37 % 5) * 6, w = 16 + (i * 23 % 3) * 4;
      s += '<rect x="' + x + '" y="' + (-16 - h) + '" width="' + w + '" height="' + h +
        '" rx="3" fill="' + dos[i % dos.length] + '" stroke="' + INK + '" stroke-width="3.5"/>';
      x += w + 3;
    }
    return s;
  };

  P.rock = function (o) {
    return U(['<path d="M -34,0 C -40,-22 -20,-38 0,-36 C 22,-34 36,-20 32,0 Z" fill="%F%" %S%/>'], o.color || '#b9b3ae', 7);
  };

  P.fish = function (o) {
    var c = o.color || '#ffb85c';
    return U(['<ellipse cx="0" cy="0" rx="26" ry="16" fill="%F%" %S%/>',
      '<path d="M 22,0 L 44,-16 L 44,16 Z" fill="%F%" %S%/>'], c, 6) +
      '<circle cx="-12" cy="-4" r="3.5" fill="' + INK + '"/>';
  };

  P.slide = function (o) {
    var c = o.color || '#f2803d';
    var s = line('M -78,0 L -78,-190 M -30,0 L -30,-190', '#8a97a8', 11);
    s += line('M -78,-40 L -30,-40 M -78,-78 L -30,-78 M -78,-116 L -30,-116 M -78,-154 L -30,-154', '#8a97a8', 8);
    s += U(['<path d="M -92,-196 C -30,-186 10,-120 92,-42 L 150,-16 L 150,18 L 74,-8 C -12,-92 -60,-154 -104,-166 Z" fill="%F%" %S%/>'], c, 9);
    s += line('M -86,-186 C -26,-172 16,-108 96,-30', shade(c, -0.3), 5);
    s += line('M -100,-196 L -100,-160 M -22,-196 L -22,-176', '#8a97a8', 9);
    return s;
  };

  P.pool = function (o) {
    var c = o.color || '#5cc8e8';
    return U(['<ellipse cx="0" cy="0" rx="240" ry="66" fill="%F%" %S%/>'], '#f2e2c4', 9) +
      '<ellipse cx="0" cy="4" rx="208" ry="52" fill="' + c + '" stroke="' + INK + '" stroke-width="6"/>' +
      line('M -140,-10 q 20,-10 40,0 q 20,10 40,0', '#ffffff', 4, 'opacity=".65"') +
      line('M 30,20 q 20,-10 40,0 q 20,10 40,0', '#ffffff', 4, 'opacity=".65"') +
      line('M -60,34 q 20,-10 40,0 q 20,10 40,0', '#ffffff', 4, 'opacity=".55"');
  };

  P.sled = function (o) {
    var c = o.color || '#c9502f';
    return U(['<rect x="-56" y="-26" width="112" height="18" rx="8" fill="%F%" %S%/>'], c, 7) +
      line('M -50,-6 L 50,-6 M -50,-6 c -12,0 -14,-10 -6,-14 M 50,-6 c 12,0 14,-10 6,-14', '#8a97a8', 6);
  };

  P.castleIce = function () {
    var c = '#cfeeff', d = '#8fd4ee';
    var s = U([
      '<path d="M -130,0 L -130,-130 L -78,-130 L -78,0 Z" fill="%F%" %S%/>',
      '<path d="M 78,0 L 78,-130 L 130,-130 L 130,0 Z" fill="%F%" %S%/>',
      '<path d="M -84,0 L -84,-170 L 84,-170 L 84,0 Z" fill="%F%" %S%/>',
      '<path d="M -46,-170 L -46,-232 L 46,-232 L 46,-170 Z" fill="%F%" %S%/>',
      '<path d="M -104,-130 L -104,-190 L -52,-130 Z" fill="%F%" %S%/>',
      '<path d="M 104,-130 L 104,-190 L 52,-130 Z" fill="%F%" %S%/>',
      '<path d="M -60,-232 L 0,-330 L 60,-232 Z" fill="%F%" %S%/>',
      '<path d="M -100,-170 L -84,-214 L -68,-170 Z" fill="%F%" %S%/>',
      '<path d="M 100,-170 L 84,-214 L 68,-170 Z" fill="%F%" %S%/>'
    ], c, 9);
    s += line('M -46,-232 L -46,-170 M 46,-232 L 46,-170 M -84,-170 L -84,0 M 84,-170 L 84,0', d, 4);
    s += '<path d="M -22,0 L -22,-64 A 22,22 0 0 1 22,-64 L 22,0 Z" fill="' + d + '" stroke="' + INK + '" stroke-width="5"/>';
    s += '<rect x="-70" y="-142" width="26" height="40" rx="13" fill="' + d + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="44" y="-142" width="26" height="40" rx="13" fill="' + d + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="-13" y="-216" width="26" height="40" rx="13" fill="' + d + '" stroke="' + INK + '" stroke-width="4"/>';
    s += line('M 0,-330 L 0,-352', INK, 4) + '<path d="M 0,-352 L 34,-343 L 0,-334 Z" fill="#7fd8f0" stroke="' + INK + '" stroke-width="4"/>';
    return s;
  };

  P.house = function (o) {
    var c = o.color || '#fff1d6', roof = o.roof || '#e8746b';
    return U(['<rect x="-90" y="-120" width="180" height="120" fill="%F%" %S%/>'], c, 9) +
      U(['<path d="M -106,-118 L 0,-190 L 106,-118 Z" fill="%F%" %S%/>'], roof, 9) +
      '<path d="M -22,0 L -22,-62 A 22,22 0 0 1 22,-62 L 22,0 Z" fill="#c98a3f" stroke="' + INK + '" stroke-width="5"/>' +
      '<rect x="-74" y="-96" width="40" height="38" rx="6" fill="#bfe8f7" stroke="' + INK + '" stroke-width="5"/>' +
      '<rect x="36" y="-96" width="40" height="38" rx="6" fill="#bfe8f7" stroke="' + INK + '" stroke-width="5"/>';
  };

  P.aurora = function () {
    var id = 'au' + (++uid);
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#7ef2c8" stop-opacity=".0"/>' +
      '<stop offset="45%" stop-color="#7ef2c8" stop-opacity=".55"/>' +
      '<stop offset="100%" stop-color="#a98cf0" stop-opacity=".0"/></linearGradient></defs>' +
      '<path d="M -400,-40 C -260,-150 -120,20 40,-110 C 180,-220 300,-30 420,-120 L 420,120 L -400,120 Z" fill="url(#' + id + ')"/>';
  };

  P.sparkle = function (o) {
    var c = o.color || '#eaf6ff', r = o.r || 16;
    return '<path d="M 0,' + (-r) + ' Q 3,-3 ' + r + ',0 Q 3,3 0,' + r + ' Q -3,3 ' + (-r) + ',0 Q -3,-3 0,' + (-r) + ' Z" fill="' + c + '"/>';
  };

  P.splash = function (o) {
    var c = o.color || '#cfeeff';
    var s = U(['<path d="M -64,8 C -58,-10 -44,-20 -38,-46 C -30,-20 -20,-16 -14,-42 ' +
      'C -6,-14 4,-14 10,-48 C 18,-16 30,-18 36,-44 C 44,-18 56,-10 64,8 Z" fill="%F%" %S%/>'], c, 6);
    s += '<circle cx="-56" cy="-58" r="7" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="-6" cy="-66" r="6" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="44" cy="-62" r="8" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="22" cy="-84" r="5" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>';
    return s;
  };

  P.lantern = function (o) {
    var c = o.color || '#ffd07a';
    return '<circle cx="0" cy="0" r="20" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="0" cy="0" r="20" fill="none" stroke="' + shade(c, -0.3) + '" stroke-width="2"/>' +
      line('M 0,-20 L 0,-34', INK, 3);
  };

  P.balloon = function (o) {
    var c = o.color || '#ff5c8a';
    return U(['<ellipse cx="0" cy="-30" rx="24" ry="30" fill="%F%" %S%/>'], c, 6) +
      line('M 0,0 c 8,14 -8,22 0,36', INK, 3);
  };

  P.mudpuddle = function () {
    return U(['<ellipse cx="0" cy="0" rx="90" ry="26" fill="%F%" %S%/>'], '#8a6a4a', 8) +
      '<ellipse cx="-24" cy="-4" rx="26" ry="7" fill="#a9805c" opacity=".7"/>';
  };

  P.wave = function (o) {
    var c = o.color || '#ffffff';
    return line('M -80,0 q 20,-16 40,0 q 20,16 40,0 q 20,-16 40,0', c, 5, 'opacity=".8"');
  };

  /* ============================================================
     DÉCORS
     ============================================================ */

  var SKY = {
    day: ['#9ecfe0', '#e6f0e4'],
    morning: ['#b3d8e8', '#f7e6c8'],
    sunset: ['#e8895c', '#f5cf9c'],
    night: ['#25304f', '#4a5a7a'],
    snow: ['#b6d4e0', '#eef4f2'],
    gris: ['#b4bfc4', '#dde2de'],
    snownight: ['#232f4c', '#465a80']
  };

  function skyRect(time) {
    var c = SKY[time] || SKY.day, id = 'sky' + (++uid);
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + c[0] + '"/><stop offset="100%" stop-color="' + c[1] + '"/>' +
      '</linearGradient></defs><rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="url(#' + id + ')"/>';
  }

  /* le soleil : il ne se montre ni la nuit, ni les jours gris */
  function soleil(time, tx, ty, o) {
    if (time === 'gris' || time === 'night') return '';
    return g('translate(' + tx + ',' + ty + ')', P.sun(o || {}));
  }

  function stars(n, maxY) {
    var s = '', i;
    for (i = 0; i < n; i++) {
      var x = ((i * 137) % 780) + 10;
      var y = ((i * 73) % (maxY || 260)) + 14;
      var r = (i % 3) ? 6 : 10;
      s += g('translate(' + x + ',' + y + ')', P.star({ r: r }));
    }
    return s;
  }

  /* la neige qui tombe : une couche de flocons semés toujours de la même
     façon, pour qu'une case ne change pas d'aspect d'un affichage à l'autre */
  function flocons(n) {
    var s = '', i;
    for (i = 0; i < n; i++) {
      var x = ((i * 149) % 792) + 6;
      var y = ((i * 97) % 540) + 8;
      var r = 7 + (i % 3) * 4;
      s += '<g transform="translate(' + x + ',' + y + ') rotate(' + ((i * 37) % 60 - 30) + ')">' +
        P.snowflake({ r: r, color: '#ffffff' }) + '</g>';
    }
    return s;
  }

  var BG = {};

  BG.beach = function (s) {
    var time = s.time || 'day';
    var sand = time === 'sunset' ? '#e6c692' : '#eed9ab';
    var sea = time === 'sunset' ? '#dd8460' : '#4f9cb5';
    var out = skyRect(time);
    if (time === 'night') out += stars(22, 220);
    /* une scène peut poser son propre soleil (utile quand le cadrage
       plein écran rogne le haut du ciel) : voir COUVERTURE */
    if (s.noSun) { /* la scène s'en charge */ }
    else if (time === 'sunset') out += soleil(time, 640, 190, { color: '#ffdf6b' });
    else if (time !== 'night') out += soleil(time, 690, 96);
    else out += g('translate(690,96)', P.moon({}));
    if (time !== 'night') {
      out += g('translate(150,110) scale(1.1)', P.cloud({})) + g('translate(430,70) scale(.8)', P.cloud({}));
    }
    out += g('translate(160,150) scale(1.2)', P.seagull({})) + g('translate(300,110)', P.seagull({}));
    // mer
    out += '<rect x="0" y="250" width="' + VW + '" height="120" fill="' + sea + '"/>';
    out += g('translate(120,286)', P.wave({})) + g('translate(420,306)', P.wave({})) + g('translate(690,282)', P.wave({}));
    // sable
    out += '<path d="M 0,352 C 180,336 300,372 460,356 C 600,342 700,368 800,352 L 800,560 L 0,560 Z" fill="' + sand + '"/>';
    out += line('M 0,352 C 180,336 300,372 460,356 C 600,342 700,368 800,352', shade(sand, -0.16), 5);
    return out;
  };

  BG.sea = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time !== 'night') out += soleil(time, 700, 90) + g('translate(190,110) scale(.9)', P.cloud({}));
    out += '<rect x="0" y="300" width="' + VW + '" height="260" fill="#3fb0d8"/>';
    out += '<path d="M 0,300 q 40,-18 80,0 q 40,18 80,0 q 40,-18 80,0 q 40,18 80,0 q 40,-18 80,0 q 40,18 80,0 q 40,-18 80,0 q 40,18 80,0 q 40,-18 80,0 q 40,18 80,0 L 800,340 L 0,340 Z" fill="#5ec6e8"/>';
    out += g('translate(200,400)', P.wave({})) + g('translate(560,460)', P.wave({})) + g('translate(360,520)', P.wave({}));
    return out;
  };

  BG.garden = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time === 'night') out += stars(20, 200) + g('translate(690,96)', P.moon({}));
    else out += soleil(time, 700, 90) + g('translate(180,110) scale(1)', P.cloud({})) + g('translate(470,74) scale(.7)', P.cloud({}));
    out += '<path d="M 0,330 C 160,306 320,344 470,326 C 620,308 720,336 800,322 L 800,560 L 0,560 Z" fill="#7ecb6a"/>';
    out += line('M 0,330 C 160,306 320,344 470,326 C 620,308 720,336 800,322', '#6f9147', 5);
    out += '<rect x="0" y="392" width="800" height="168" fill="#8ed67a"/>';
    return out;
  };

  BG.hill = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time !== 'night') out += soleil(time, 120, 90) + g('translate(560,110) scale(1)', P.cloud({})) + g('translate(340,64) scale(.7)', P.cloud({}));
    out += '<path d="M -20,420 C 120,300 320,300 440,368 C 560,436 700,404 820,352 L 820,560 L -20,560 Z" fill="#8ed67a"/>';
    out += '<path d="M -20,470 C 160,400 340,470 520,436 C 660,410 740,440 820,420 L 820,560 L -20,560 Z" fill="#6fbf5c"/>';
    return out;
  };

  BG.camp = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time === 'night') {
      out += stars(26, 250) + g('translate(120,96)', P.moon({}));
    } else {
      out += soleil(time, 690, 96) + g('translate(200,110)', P.cloud({})) + g('translate(500,72) scale(.7)', P.cloud({}));
    }
    var far = time === 'night' ? '#1f3f5c' : '#93b592';
    out += '<path d="M 0,330 L 120,230 L 220,330 L 340,240 L 460,330 L 600,236 L 740,330 L 800,300 L 800,400 L 0,400 Z" fill="' + far + '"/>';
    var grass = time === 'night' ? '#2f4a3a' : '#8fb35c';
    out += '<path d="M 0,352 C 200,336 400,372 600,352 C 700,342 760,360 800,352 L 800,560 L 0,560 Z" fill="' + grass + '"/>';
    return out;
  };

  BG.forest = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time === 'night') out += stars(20, 220);
    var t = time === 'night' ? '#2a4438' : '#3f8a5c';
    out += g('translate(80,380) scale(1.3)', P.pine({ color: t })) + g('translate(240,368) scale(1.05)', P.pine({ color: t })) +
      g('translate(620,384) scale(1.25)', P.pine({ color: t })) + g('translate(760,366)', P.pine({ color: t }));
    out += '<path d="M 0,372 C 200,356 400,392 600,372 C 700,362 760,380 800,372 L 800,560 L 0,560 Z" fill="' + (time === 'night' ? '#2f4a3a' : '#8fb35c') + '"/>';
    return out;
  };

  /* le ruisseau au fond du jardin : cailloux, eau claire, eucalyptus */
  BG.creek = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time !== 'night') out += soleil(time, 700, 86) + g('translate(180,104)', P.cloud({}));
    out += g('translate(90,360) scale(1.25)', P.tree({ color: '#7f9e63' })) +
      g('translate(690,352) scale(1.1)', P.tree({ color: '#6f9147' }));
    out += '<path d="M 0,320 C 200,300 400,336 600,318 C 700,308 760,330 800,318 L 800,400 L 0,400 Z" fill="#8fb35c"/>';
    out += '<rect x="0" y="380" width="800" height="180" fill="#9cbd66"/>';
    /* l'eau */
    out += '<path d="M -20,470 C 140,430 300,500 460,462 C 600,428 720,476 820,452 L 820,560 L -20,560 Z" fill="#5fa8bd"/>';
    out += line('M -20,470 C 140,430 300,500 460,462 C 600,428 720,476 820,452', '#4a8ba0', 5);
    out += g('translate(180,510)', P.wave({})) + g('translate(560,528)', P.wave({}));
    /* les cailloux */
    out += g('translate(120,470) scale(.7)', P.rock({})) + g('translate(300,452) scale(.55)', P.rock({})) +
      g('translate(640,462) scale(.65)', P.rock({})) + g('translate(470,440) scale(.45)', P.rock({}));
    return out;
  };

  BG.snow = function (s) {
    var time = s.time === 'night' ? 'snownight' : 'snow';
    var out = skyRect(time);
    if (s.time === 'night') {
      out += stars(28, 260);
      if (s.aurora) out += g('translate(400,150)', P.aurora({}));
      out += g('translate(120,90)', P.moon({}));
    }
    else out += soleil(time, 690, 90, { color: '#fff0a8' }) + g('translate(180,110) scale(.9)', P.cloud({ color: '#ffffff' }));
    out += '<path d="M 0,340 L 130,190 L 250,340 Z" fill="#7ba6c9"/><path d="M 130,190 L 178,250 L 96,250 Z" fill="#fdfcff"/>';
    out += '<path d="M 240,350 L 420,150 L 600,350 Z" fill="#8fb8d8"/><path d="M 420,150 L 484,232 L 356,232 Z" fill="#fdfcff"/>';
    out += '<path d="M 560,346 L 690,200 L 810,346 Z" fill="#7ba6c9"/><path d="M 690,200 L 736,258 L 646,258 Z" fill="#fdfcff"/>';
    out += '<path d="M 0,346 C 200,326 380,366 560,346 C 680,332 740,356 800,344 L 800,560 L 0,560 Z" fill="#f2fbff"/>';
    out += line('M 0,346 C 200,326 380,366 560,346 C 680,332 740,356 800,344', '#cfe6f2', 5);
    out += '<path d="M 0,430 C 180,410 340,446 520,428 C 660,414 740,436 800,424 L 800,560 L 0,560 Z" fill="#ffffff"/>';
    return out;
  };

  BG.village = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time === 'night') out += stars(18, 200) + g('translate(680,90)', P.moon({}));
    else out += soleil(time, 700, 86) + g('translate(220,104)', P.cloud({}));
    out += g('translate(140,340) scale(.62)', P.house({ roof: '#e8746b' })) +
      g('translate(660,342) scale(.58)', P.house({ roof: '#7aa9e8', color: '#fdf3e2' }));
    out += g('translate(400,340) scale(.72)', P.tree({}));
    out += '<path d="M 0,340 L 800,340 L 800,560 L 0,560 Z" fill="#8ed67a"/>';
    out += '<path d="M 0,430 C 200,410 600,470 800,440 L 800,560 L 0,560 Z" fill="#d9cdbd"/>';
    return out;
  };

  BG.road = function (s) {
    var time = s.time || 'day';
    var out = skyRect(time);
    if (time !== 'night') out += soleil(time, 700, 86) + g('translate(180,100)', P.cloud({})) + g('translate(450,66) scale(.7)', P.cloud({}));
    out += '<path d="M 0,320 C 140,250 300,270 420,320 C 540,368 680,300 800,318 L 800,420 L 0,420 Z" fill="#8fc6a0"/>';
    out += '<rect x="0" y="380" width="800" height="180" fill="#6fbf5c"/>';
    out += '<path d="M -40,560 L 260,392 L 560,392 L 860,560 Z" fill="#6b6470"/>';
    out += line('M 400,400 L 400,430 M 400,460 L 400,500 M 400,530 L 400,570', '#fff6d6', 8);
    return out;
  };

  /* l'intérieur de la maison ; la fenêtre suit l'heure de la scène */
  BG.bedroom = function (s) {
    var nuit = s.time === 'night';
    var out = '<rect x="0" y="0" width="800" height="560" fill="' + (nuit ? '#e6bccd' : '#f7d8e6') + '"/>';
    out += '<rect x="0" y="0" width="800" height="112" fill="' + (nuit ? '#dcaec2' : '#f2c9dc') + '"/>';
    out += line('M 0,112 L 800,112', shade('#f2c9dc', -0.18), 4);
    out += '<rect x="0" y="400" width="800" height="160" fill="' + (nuit ? '#b07a52' : '#c98a5f') + '"/>';
    out += line('M 0,400 L 800,400', INK, 5);
    out += line('M 120,400 L 60,560 M 400,400 L 400,560 M 680,400 L 740,560', shade('#c98a5f', -0.12), 4);

    /* la fenêtre */
    out += '<rect x="520" y="120" width="204" height="152" rx="10" fill="' +
      (nuit ? '#1b2f57' : '#a9d6e8') + '" stroke="' + INK + '" stroke-width="7"/>';
    if (nuit) {
      out += g('translate(622,196)', P.star({ r: 11 }) + g('translate(-52,-30)', P.star({ r: 8 })) +
        g('translate(48,28)', P.star({ r: 7 })) + g('translate(30,-40)', P.moon({})));
    } else {
      out += g('translate(566,168) scale(.42)', P.cloud({}));
      out += g('translate(682,158) scale(.34)', P.sun({}));
      out += '<rect x="520" y="228" width="204" height="44" fill="' + (nuit ? '#1b2f57' : '#8fb35c') + '"/>';
    }
    out += line('M 622,120 L 622,272 M 520,196 L 724,196', INK, 5);

    /* un cadre au mur */
    out += U(['<rect x="128" y="146" width="128" height="96" rx="6" fill="%F%" %S%/>'], '#fdf7ea', 8);
    out += g('translate(192,206) scale(.3)', P.tree({}));
    return out;
  };

  BG.plain = function (s) {
    return skyRect(s.time || 'day') + '<rect x="0" y="400" width="800" height="160" fill="#8ed67a"/>';
  };

  /* ============================================================
     BULLES DE BD
     ============================================================ */

  function wrapText(t, max) {
    var words = t.split(' '), lines = [], cur = '', i;
    for (i = 0; i < words.length; i++) {
      var cand = cur ? cur + ' ' + words[i] : words[i];
      if (cand.length > max && cur) { lines.push(cur); cur = words[i]; }
      else cur = cand;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function bubble(b) {
    var fs = b.fs || 25;
    var w = b.w || 250;
    var max = Math.max(6, Math.floor((w - 34) / (fs * 0.52)));
    var lines = wrapText(b.t, max);
    var lh = fs + 7;
    var h = lines.length * lh + 26;
    var x = b.x, y = b.y;
    var cx = x + w / 2;
    var tail;
    var tx = (b.tx !== undefined) ? b.tx : cx;
    var ty = (b.ty !== undefined) ? b.ty : y + h + 54;
    var think = b.think;
    var parts = ['<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (think ? 26 : 20) + '" fill="%F%" %S%/>'];
    if (!think) {
      var bx = Math.max(x + 20, Math.min(x + w - 46, tx - 14));
      parts.push('<path d="M ' + bx + ',' + (y + h - 10) + ' L ' + (bx + 32) + ',' + (y + h - 10) + ' L ' + tx + ',' + ty + ' Z" fill="%F%" %S%/>');
    } else {
      parts.push('<circle cx="' + (cx - 10) + '" cy="' + (y + h + 16) + '" r="12" fill="%F%" %S%/>');
      parts.push('<circle cx="' + (cx - 22) + '" cy="' + (y + h + 40) + '" r="7" fill="%F%" %S%/>');
    }
    var s = U(parts, b.fill || '#fdf7ea', 9);
    var ty0 = y + 18 + fs * 0.82;
    s += '<text x="' + cx + '" y="' + ty0 + '" text-anchor="middle" font-family="' + FONT + '" font-size="' + fs +
      '" font-weight="700" fill="' + INK + '">';
    for (var i = 0; i < lines.length; i++) {
      s += '<tspan x="' + cx + '" dy="' + (i === 0 ? 0 : lh) + '">' + esc(lines[i]) + '</tspan>';
    }
    s += '</text>';
    return s;
  }

  var FONT = "'Fredoka','Baloo 2','Comic Sans MS','Trebuchet MS',sans-serif";

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function sfx(o) {
    var fs = o.fs || 54, c = o.color || '#ffd93d';
    return '<text x="0" y="0" text-anchor="middle" font-family="' + FONT + '" font-size="' + fs +
      '" font-weight="800" fill="' + c + '" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round" paint-order="stroke" transform="rotate(' + (o.rot || -8) + ')">' +
      esc(o.t) + '</text>';
  }

  /* ============================================================
     REGISTRE DES ÉLÉMENTS
     ============================================================ */

  var CHARS = {
    peppa: function (o) { return pig({ skin: '#f7a8c4', cloth: '#e8436e', pose: o.pose, mood: o.mood, hat: o.hat }); },
    george: function (o) { return pig({ skin: '#f7a8c4', cloth: '#5aa9e8', top: true, pose: o.pose, mood: o.mood, hat: o.hat }); },
    mummy: function (o) { return pig({ skin: '#f7a8c4', cloth: '#f2803d', pose: o.pose, mood: o.mood, hat: o.hat }); },
    daddy: function (o) { return pig({ skin: '#f7a8c4', cloth: '#7ba450', top: true, glasses: true, pose: o.pose, mood: o.mood, hat: o.hat }); },
    suzy: function (o) { return sheep({ pose: o.pose, mood: o.mood, cloth: '#8ec9f0' }); },
    livia: function (o) {
      return girl({
        skin: '#f6cba6', hair: '#f0be48', dress: o.dress || '#3ec9c9', hairstyle: o.hairstyle || 'curly',
        clip: '#ff5c8a', pose: o.pose, mood: o.mood, hat: o.hat, trim: '#fff1a8'
      });
    },
    liviaPrincess: function (o) {
      return girl({
        skin: '#f6cba6', hair: '#f0be48', dress: o.dress || '#a98cf0', hairstyle: o.hairstyle || 'curly',
        pose: o.pose, mood: o.mood, crown: '#ffd93d', trim: '#ffe9c9'
      });
    },
    elsa: function (o) {
      return girl({
        skin: '#f7dcc4', hair: '#f2e7c9', dress: o.dress || '#7fd8f0', hairstyle: 'braid',
        pose: o.pose, mood: o.mood, trim: '#e6f6ff', crown: o.crown
      });
    },
    anna: function (o) {
      return girl({
        skin: '#f7d3b0', hair: '#c9622f', dress: o.dress || '#3f7f6b', hairstyle: 'twobraids',
        pose: o.pose, mood: o.mood, trim: '#a98cf0'
      });
    },
    olaf: function (o) { return snowman(o); },

    /* les vraies copines de Livia, et son petit frère */
    roxane: function (o) {
      return girl({
        skin: '#f2c49a', hair: '#4a2f22', dress: o.dress || '#e0453c', hairstyle: 'carre',
        pose: o.pose, mood: o.mood, hat: o.hat, trim: '#ffd9c9'
      });
    },
    juliette: function (o) {
      return girl({
        skin: '#f9dcbd', hair: '#f2cf72', dress: o.dress || '#a98cf0', hairstyle: 'queuehaute',
        pose: o.pose, mood: o.mood, hat: o.hat, trim: '#efe4ff'
      });
    },
    isadora: function (o) {
      return girl({
        skin: '#e8b98f', hair: '#9a6a3c', dress: o.dress || '#7ac6a8', hairstyle: 'queue',
        pose: o.pose, mood: o.mood, hat: o.hat, trim: '#e6f6ea'
      });
    },
    papa: function (o) {
      return homme({
        skin: '#f0c49a', cheveux: '#c9622f', haut: o.haut || '#4a7fc1', bas: '#3f5b86',
        tatouage: '#2f4f7a', pose: o.pose, mood: o.mood, hat: o.hat, trim: '#8fb8e8'
      });
    },
    maman: function (o) {
      return girl({
        skin: '#f7d3b0', hair: '#d4622c', dress: o.dress || '#3f8a6b', hairstyle: 'queuebataille',
        pose: o.pose, mood: o.mood, hat: o.hat, trim: '#bfe8cf'
      });
    },
    mamie: function (o) {
      return girl({
        skin: '#f0d7bd', hair: '#e4e2dc', dress: o.dress || '#a98cf0', hairstyle: 'carre',
        lunettes: true, pose: o.pose, mood: o.mood, hat: o.hat, trim: '#efe4ff'
      });
    },
    pablo: function (o) {
      return bebe({
        skin: '#f6cba6', hair: '#f7dc8a', body: o.body || '#8ec9f0',
        pose: o.pose, mood: o.mood, hat: o.hat, trim: '#fff1a8'
      });
    },

    /* les Monsieur Madame */
    grognon: function (o) { return mrm({ couleur: '#4a7fc1', forme: 'carre', chapeau: '#2f5b90', type: 'plat', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood || 'fache' }); },
    chipie: function (o) { return mrm({ couleur: '#e0453c', forme: 'rond', chapeau: '#4f9147', type: 'haut', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },
    etourdi: function (o) { return mrm({ couleur: '#7ab648', forme: 'poire', chapeau: '#c98a3f', type: 'haut', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },
    timide: function (o) { return mrm({ couleur: '#f2a0c2', forme: 'rond', chapeau: '#e0453c', type: 'fleur', cheveux: '#c9702f', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },
    rapide: function (o) { return mrm({ couleur: '#f0862c', forme: 'ovale', chapeau: '#3f6ea8', type: 'plat', sansChapeau: o.sansChapeau, pose: o.pose || 'run', mood: o.mood }); },
    lent: function (o) { return mrm({ couleur: '#9a7fc4', forme: 'poire', chapeau: '#5f4a86', type: 'haut', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },
    rangetout: function (o) { return mrm({ couleur: '#3fb3b0', forme: 'ovale', chapeau: '#f7c518', type: 'noeud', cheveux: '#8a5a3b', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },
    costaud: function (o) { return mrm({ couleur: '#c4453c', forme: 'carre', chapeau: '#f7c518', type: 'plat', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },
    bonheur: function (o) { return mrm({ couleur: '#f7c518', forme: 'rond', chapeau: '#e0453c', type: 'fleur', cheveux: '#e8a83c', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },
    curieux: function (o) { return mrm({ couleur: '#5fb8d8', forme: 'ovale', chapeau: '#c4453c', type: 'haut', sansChapeau: o.sansChapeau, pose: o.pose, mood: o.mood }); },

    /* la famille bouvier */
    bluey: function (o) {
      return dog({ fur: '#6f9ed8', pale: '#dfeaf6', mask: '#3f6ea8', taches: true,
        pose: o.pose, mood: o.mood, hat: o.hat });
    },
    bingo: function (o) {
      return dog({ fur: '#e0954e', pale: '#fae2c2', mask: '#b96e2f',
        pose: o.pose, mood: o.mood, hat: o.hat });
    },
    bandit: function (o) {
      return dog({ fur: '#4f7cb4', pale: '#d2e0ef', mask: '#33578a', taches: true,
        pose: o.pose, mood: o.mood, hat: o.hat });
    },
    chilli: function (o) {
      return dog({ fur: '#d87c3a', pale: '#f7dcbb', mask: '#a85c26',
        pose: o.pose, mood: o.mood, hat: o.hat });
    },
    muffin: function (o) {
      return dog({ fur: '#a7c6e4', pale: '#eef4fa', mask: '#7699c2',
        pose: o.pose, mood: o.mood, hat: o.hat });
    },
    coco: function (o) {
      return dog({ fur: '#e8b98f', pale: '#f9e7d5', mask: '#c9905f',
        pose: o.pose, mood: o.mood, hat: o.hat });
    },
    dino: function (o) { return dino(o); }
  };

  var ITEMS = {};
  (function () {
    var k;
    for (k in P) if (P.hasOwnProperty(k)) ITEMS[k] = P[k];
    for (k in CHARS) if (CHARS.hasOwnProperty(k)) ITEMS[k] = CHARS[k];
  })();

  /* ombre portée au sol : ce qui pose vraiment un personnage sur le décor */
  var OMBRE = { dino: 0, olaf: 34, george: 38, pablo: 34 };
  function ombre(t, pose) {
    if (!CHARS.hasOwnProperty(t) || pose === 'swim' || pose === 'jump') return '';
    var r = OMBRE.hasOwnProperty(t) ? OMBRE[t] : 46;
    if (!r) return '';
    return '<ellipse cx="6" cy="-3" rx="' + r + '" ry="' + (r * 0.23).toFixed(1) +
      '" fill="' + INK + '" opacity=".13"/>';
  }

  /* ============================================================
     RENDU DE SCÈNE
     ============================================================ */

  /* ---------- les personnages peints ----------
     Un personnage peut être servi par une illustration peinte plutôt que par
     son dessin vectoriel. Le registre est vide par défaut : tant qu'une pose
     n'a pas sa peinture, c'est le dessin qui répond. On migre donc personnage
     par personnage, sans jamais casser les 2891 planches.

     Chaque peinture est un canevas de 600 × 900 dont le bord du bas est le
     point d'appui au sol : c'est exactement ainsi que le moteur pose les
     personnages. Un personnage en l'air laisse du vide sous ses pieds dans
     son propre canevas, et il vole tout seul. */
  /* Les décors peints, nommés <lieu>-<moment>.jpg. Le registre est une
     simple liste : contrairement aux personnages, un décor remplit toute la
     case, sa taille n'a donc pas à être connue.

     Pas de repli d'un moment sur un autre, sauf « morning » sur « jour » :
     servir une chambre de plein jour à une scène de nuit serait pire que le
     dessin vectoriel, qui lui sait assombrir sa fenêtre. */
  /* <<< decors : bloc tenu par outils/indexer-decors.js >>> */
  var DECORS = {
    'bedroom-jour.jpg': 1,
    'bedroom-night.jpg': 1,
    'garden-jour.jpg': 1,
    'garden-sunset.jpg': 1,
    'plain-jour.jpg': 1,
    'snow-jour.jpg': 1,
    'village-jour.jpg': 1,
    'village-sunset.jpg': 1
  };
  /* <<< fin des decors >>> */
  var DECOR_DOSSIER = 'assets/img/decor/';
  var DECOR_DATA = {};

  function decorPeint(s) {
    if (!s.bg) return null;
    var moment = s.time || 'jour';
    if (moment === 'morning' || moment === 'day') moment = 'jour';
    var f = s.bg + '-' + moment + '.jpg';
    if (!DECORS[f]) return null;
    return '<image href="' + (DECOR_DATA[f] || DECOR_DOSSIER + f) +
      '" x="0" y="0" width="' + VW + '" height="' + VH +
      '" preserveAspectRatio="xMidYMid slice"/>';
  }

  /* <<< peintures : bloc tenu par outils/indexer-peintures.js >>> */
  var PEINTS = {
    'isadora:hold': { f: 'isadora-hold.webp', w: 600, h: 758 },
    'isadora:sit': { f: 'isadora-sit.webp', w: 600, h: 671 },
    'isadora:stand': { f: 'isadora-stand.webp', w: 600, h: 807 },
    'juliette:armsup': { f: 'juliette-armsup.webp', w: 600, h: 757 },
    'juliette:point': { f: 'juliette-point.webp', w: 600, h: 760 },
    'juliette:run': { f: 'juliette-run.webp', w: 600, h: 758 },
    'juliette:shrug': { f: 'juliette-shrug.webp', w: 600, h: 758 },
    'juliette:sit': { f: 'juliette-sit.webp', w: 600, h: 752 },
    'juliette:stand': { f: 'juliette-stand.webp', w: 600, h: 763 },
    'livia:armsup': { f: 'livia-armsup.webp', w: 600, h: 906 },
    'livia:hold': { f: 'livia-hold.webp', w: 600, h: 759 },
    'livia:jump': { f: 'livia-jump.webp', w: 600, h: 821 },
    'livia:point': { f: 'livia-point.webp', w: 600, h: 769 },
    'livia:run': { f: 'livia-run.webp', w: 600, h: 761 },
    'livia:shrug': { f: 'livia-shrug.webp', w: 600, h: 755 },
    'livia:sit': { f: 'livia-sit.webp', w: 600, h: 630 },
    'livia:sleep': { f: 'livia-sleep.webp', w: 600, h: 866 },
    'livia:stand': { f: 'livia-stand.webp', w: 600, h: 923 },
    'livia:wave': { f: 'livia-wave.webp', w: 600, h: 768 },
    'maman:armsup': { f: 'maman-armsup.webp', w: 600, h: 1081 },
    'maman:hold': { f: 'maman-hold.webp', w: 600, h: 1219 },
    'maman:point': { f: 'maman-point.webp', w: 600, h: 1158 },
    'maman:sit': { f: 'maman-sit.webp', w: 600, h: 995 },
    'maman:stand': { f: 'maman-stand.webp', w: 600, h: 1232 },
    'mamie:point': { f: 'mamie-point.webp', w: 600, h: 993 },
    'mamie:sit': { f: 'mamie-sit.webp', w: 600, h: 896 },
    'mamie:stand': { f: 'mamie-stand.webp', w: 600, h: 1088 },
    'pablo:armsup': { f: 'pablo-armsup.webp', w: 600, h: 788 },
    'pablo:hold': { f: 'pablo-hold.webp', w: 600, h: 849 },
    'pablo:quatrepattes': { f: 'pablo-quatrepattes.webp', w: 600, h: 664 },
    'pablo:sleep': { f: 'pablo-sleep.webp', w: 600, h: 1060 },
    'pablo:stand': { f: 'pablo-stand.webp', w: 600, h: 844 },
    'pablo:wave': { f: 'pablo-wave.webp', w: 600, h: 744 },
    'roxane:armsup': { f: 'roxane-armsup.webp', w: 600, h: 872 },
    'roxane:hold': { f: 'roxane-hold.webp', w: 600, h: 854 },
    'roxane:point': { f: 'roxane-point.webp', w: 600, h: 879 },
    'roxane:run': { f: 'roxane-run.webp', w: 600, h: 1002 },
    'roxane:shrug': { f: 'roxane-shrug.webp', w: 600, h: 851 },
    'roxane:sit': { f: 'roxane-sit.webp', w: 600, h: 715 },
    'roxane:stand': { f: 'roxane-stand.webp', w: 600, h: 900 },
    'roxane:wave': { f: 'roxane-wave.webp', w: 600, h: 763 }
  };
  /* <<< fin des peintures >>> */
  var PEINT_DOSSIER = 'assets/img/perso/';

  /* L'échelle des peintures, personnage par personnage.

     Elle ne se déduit pas de la hauteur du dessin qu'elle remplace : une
     figure à deux têtes a une tête bien plus grosse qu'une figure à deux
     têtes et demie, et à hauteur égale elle écrase le reste de la
     distribution. On cale sur la TÊTE du reste du casting — 98 unités —
     et non sur la stature. 0,26 donne à Livia une tête de 105 unités et
     une stature de 200 : une petite fille à côté de Peppa, au lieu de lui
     disputer la case.

     Le calage à l'intérieur d'un même personnage est automatique : toutes
     ses poses sont mises au même écart entre les yeux avant d'arriver ici.
     Le calage ENTRE personnages ne l'est pas, et ne peut pas l'être — les
     yeux de Peppa ne sont pas écartés comme ceux d'Olaf. C'est un jugement,
     posé une fois par personnage en regardant une planche.

     Comment les six valeurs ci-dessous ont été posées. Le calage sur l'écart
     entre les yeux donne à tout le casting la MÊME tête, ce qui est juste —
     un bébé a presque la tête d'un adulte. Mais il laisse la stature suivre
     le rapport tête/corps que le dessin a reçu, et là il se trompe : à k
     égal, Pablo, un an, venait à la taille d'Isadora, quatre ans. On fixe
     donc une stature visée par personnage, et k s'en déduit.

     Livia est le point fixe et ne bouge pas : elle est peinte dans les sept
     univers d'origine, où son 0,26 a été jugé à l'oeil et validé. Ses poses
     vont de 197 unités (hold) à 240 (stand) — ses trois peintures neuves ont
     les jambes un peu plus longues que les sept premières pour une même
     tête. Les autres sont calés sur le MILIEU de cette plage, 215, et non
     sur l'un de ses deux extrêmes. */

  var PEINT_K = 0.26;                 /* à défaut d'une valeur propre */
  var PEINT_ECHELLE = {
    livia: 0.26,                      /* verrouillé : vaut aussi dans les sept univers */
    isadora: 0.266,                   /* 215 u — quatre ans, comme Roxane */
    juliette: 0.282,                  /* 215 u — quatre ans aussi */
    roxane: 0.239,                    /* 215 u */
    pablo: 0.178,                     /* 150 u — un an, il ne marche pas encore */
    mamie: 0.276,                     /* 300 u */
    maman: 0.252                      /* 310 u */
  };
  /* La page unique n'a pas de dossier à côté d'elle : le constructeur
     remplit cette table avec les peintures incrustées en data: URI. */
  var PEINT_DATA = {};

  /* Les deux chartes ne se mélangent JAMAIS.

     Une scène demande la charte peinte en posant « peint: true ». Elle reçoit
     alors le décor peint et toutes les peintures disponibles. Sans ce
     drapeau, rien n'est peint : la case est entièrement au trait.

     Cette table est donc vide, et c'est voulu. Elle a contenu Livia pendant
     quelques semaines — la seule peinte alors — et le résultat se voyait :
     dans « les copines », une Livia à l'aquarelle se tenait à côté d'une
     Juliette au trait, dans la même case. Le mélange saute aux yeux sur un
     téléphone, bien plus que sur une planche de contrôle.

     Y remettre un personnage le peindrait dans les sept univers d'origine,
     où tout le reste est au trait. C'est précisément ce qu'on ne veut plus.
     Un personnage peint se voit dans l'univers peint, et nulle part
     ailleurs. */
  var PEINT_PARTOUT = {};

  /* Le seul dessin de l'univers « copines » qui vienne d'une série sous
     licence : la maman de Peppa, sur deux cases. `maman` la remplace trait
     pour trait, et le nouvel univers ne garde donc rien d'emprunté. */
  var REMPLACE = { mummy: 'maman' };

  /* Une case entre dans le nouvel univers quand TOUT y est peint : le décor,
     chaque personnage dans sa pose, et jusqu'au moindre accessoire. Un seul
     manquant et la case mélange aquarelle et trait vectoriel — l'essai des
     décors a montré que ce mélange est plus laid que l'un ou l'autre pur.
     C'est pourquoi la règle ne souffre pas d'exception, pas même pour un
     ballon au fond de la case.

     Comme elle est évaluée au chargement, l'univers s'étoffe tout seul : le
     jour où les dessins de Juliette et de Papa arrivent, les histoires qui
     les attendaient s'y ajoutent sans qu'une ligne change ici. */
  function scenePeinte(s) {
    if (!s || !decorPeint(s)) return false;
    var zones = [s.back, s.items, s.front], z, i, lot, t;
    for (z = 0; z < 3; z++) {
      lot = zones[z] || [];
      for (i = 0; i < lot.length; i++) {
        t = REMPLACE[lot[i].t] || lot[i].t;
        if (!t || !PEINTS[t + ':' + (lot[i].pose || 'stand')]) return false;
      }
    }
    return true;
  }

  function peinture(t, pose, peint) {
    if (!peint) {
      var permis = PEINT_PARTOUT[t];
      if (!permis || (' ' + permis + ' ').indexOf(' ' + (pose || 'stand') + ' ') < 0) return null;
    }
    /* Le remplacement ne vaut QUE dans le nouvel univers. Dans les sept
       autres, `peint` est faux et la maman de Peppa reste elle-même. */
    if (peint && REMPLACE[t]) t = REMPLACE[t];
    var p = PEINTS[t + ':' + (pose || 'stand')];
    if (!p) return null;
    if (p.k === undefined) p.k = PEINT_ECHELLE[t] || PEINT_K;
    return p;
  }

  function imagePeinte(p) {
    var w = p.w * p.k, h = p.h * p.k;
    return '<image href="' + (PEINT_DATA[p.f] || PEINT_DOSSIER + p.f) + '" x="' + (-w / 2) + '" y="' + (-h) +
      '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMax meet"/>';
  }

  function renderItems(list, peint) {
    var out = '', i;
    if (!list) return '';
    for (i = 0; i < list.length; i++) {
      var it = list[i];
      var fn = ITEMS[it.t];
      if (!fn) continue;
      var sc = it.s === undefined ? 1 : it.s;
      var sx = it.flip ? -sc : sc;
      var rot = it.rot ? ' rotate(' + it.rot + ')' : '';
      var op = it.op !== undefined ? ' opacity="' + it.op + '"' : '';
      var pe = peinture(it.t, it.pose, peint);
      out += '<g transform="translate(' + (it.x || 0) + ',' + (it.y || 0) + ') scale(' + sx + ',' + sc + ')' + rot + '"' + op + '>' +
        ombre(it.t, it.pose) + (pe ? imagePeinte(pe) : fn(it)) + '</g>';
    }
    return out;
  }

  function sceneSVG(s, opts) {
    opts = opts || {};
    var id = ++uid;
    var bgFn = BG[s.bg] || BG.plain;

    /* le dessin : décor, personnages, objets.
       Le mode « à colorier » ignore le décor peint : on ne colorie pas une
       aquarelle. Il retombe sur le dessin vectoriel, qui a des zones. */
    var art = opts.contour ? '' : ((s.peint && decorPeint(s)) || bgFn(s));
    if (s.neige) art += flocons(s.neige === true ? 26 : s.neige);
    art += renderItems(s.back, s.peint);
    art += renderItems(s.items, s.peint);
    art += renderItems(s.front, s.peint);

    /* le lettrage : bruitages et bulles, laissés nets */
    var letters = '';
    if (s.sfx) {
      for (var i = 0; i < s.sfx.length; i++) {
        var f = s.sfx[i];
        letters += g('translate(' + f.x + ',' + f.y + ')', sfx(f));
      }
    }
    if (s.bubbles && !opts.noBubbles) {
      for (var j = 0; j < s.bubbles.length; j++) letters += bubble(s.bubbles[j]);
    }

    /* le trait tremble légèrement, comme une encre posée à la main */
    var defs = '<defs><filter id="pl' + id + '" x="-4%" y="-4%" width="108%" height="108%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.021" numOctaves="1" seed="' + (id * 13 % 97) + '" result="t"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="t" scale="3" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>';

    /* Le mode « à colorier » : on vide toutes les couleurs pour ne garder que
       le trait. Chaque forme devient une zone blanche cliquable ; l'encre, les
       yeux et les traits de détail restent noirs. */
    if (opts.contour) {
      art = art.replace(/fill="(?!none)[^"]*"/g, function (m) {
        return m.indexOf(INK) > 0 ? m : 'fill="#fffdf6" class="z"';
      }).replace(/stroke="(?!none)[^"]*"/g, function (m) {
        /* un membre est un trait épais posé sur un trait d'encre plus épais :
           en le blanchissant, il ne reste que les deux bords — donc un contour */
        return m.indexOf(INK) > 0 ? m : 'stroke="#fffdf6" class="zs"';
      });
      art = '<rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="#fffdf6"/>' + art;
    }

    /* voile chaud : tout est imprimé sur le même papier crème */
    var wash = opts.contour ? '' :
      '<rect x="0" y="0" width="' + VW + '" height="' + VH +
      '" fill="#e0c9a0" opacity=".10" style="mix-blend-mode:multiply"/>';

    /* en recadrage, on garde le bas de l'image : c'est là que se tiennent
       les personnages. Le ciel, lui, peut être rogné sans dommage. */
    var par = opts.slice ? 'xMidYMax slice' : 'xMidYMid meet';
    /* un cadre permet de ne montrer qu'une partie de la case : c'est ce qui
       agrandit le dessin dans le jeu des différences */
    var c = opts.cadre;
    var vb = c ? (c.x + ' ' + c.y + ' ' + c.w + ' ' + c.h) : ('0 0 ' + VW + ' ' + VH);
    /* Le tremblé est un filtre, et un filtre coûte au navigateur une image
       entière en mémoire, à la taille où il est affiché. Sur une vignette de
       deux centimètres, le déplacement vaut moins d'un pixel : on ne le voit
       pas, et on le paie quand même. Une page d'univers en affiche cent à la
       fois depuis qu'il y a cinquante histoires — sur un téléphone, c'est là
       que la mémoire graphique lâche et que des dessins disparaissent.
       « plat » rend donc la vignette sans tremblé ; la grande planche, elle,
       le garde, et c'est la seule taille où il se voit. */
    var plat = opts.plat || opts.contour;
    var groupe = plat ? '<g>' + art + '</g>'
      : '<g filter="url(#pl' + id + ')">' + art + '</g>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb +
      '" preserveAspectRatio="' + par + '" role="img">' + (plat ? '' : defs) +
      groupe + wash + letters + '</svg>';
  }

  /* ============================================================
     LES VIGNETTES
     Un élément est dessiné à l'échelle d'une planche de 800 × 560 : un
     ballon y fait soixante pixels, une cabane deux cents. Sorti de là et
     posé seul dans un bouton, il faut le recadrer. Ces réglages ont été
     mesurés une fois pour toutes, en relevant la vraie boîte de chaque
     dessin dans le navigateur, puis en calculant l'échelle et le décalage
     qui le font remplir un carré de 200. On ne les devine pas à l'œil.
     ============================================================ */
  var VIGNETTES = {
    anna: { ds: 0.71, dy: 180 },   /* 148×242 */
    aurora: { ds: 0.21, dy: 45, dx: -2 },   /* 820×265 */
    ball: { ds: 2.87, dy: 186 },   /* 60×60 */
    balloon: { ds: 1.79, dy: 121 },   /* 48×96 */
    bandit: { ds: 0.65, dy: 182 },   /* 169×266 */
    bingo: { ds: 0.65, dy: 182 },   /* 169×266 */
    bluey: { ds: 0.65, dy: 182 },   /* 169×266 */
    boat: { ds: 1.23, dy: 157 },   /* 140×132 */
    bonheur: { ds: 0.69, dy: 180 },   /* 226×248 */
    bucket: { ds: 1.99, dy: 148, dx: -32 },   /* 81×87 */
    bush: { ds: 1.48, dy: 88, dx: -9 },   /* 116×58 */
    butterfly: { ds: 3.07, dy: 88 },   /* 56×38 */
    cabane: { ds: 0.8, dy: 148 },
    cabanearbre: { ds: 0.52, dy: 187, dx: 2 },   /* 216×168 */
    campfire: { ds: 1.91, dy: 197 },   /* 88×90 */
    car: { ds: 0.75, dy: 80, dx: 4 },   /* 230×116 */
    castleIce: { ds: 0.49, dy: 186 },   /* 260×352 */
    chilli: { ds: 0.65, dy: 182 },   /* 169×266 */
    chipie: { ds: 0.66, dy: 182 },   /* 226×262 */
    cloud: { ds: 1.23, dy: 63, dx: -2 },   /* 140×68 */
    coco: { ds: 0.65, dy: 182 },   /* 169×266 */
    costaud: { ds: 0.74, dy: 181 },   /* 226×233 */
    crab: { ds: 2.06, dy: 109 },   /* 84×54 */
    cube: { ds: 3.91, dy: 186 },   /* 44×44 */
    curieux: { ds: 0.65, dy: 180 },   /* 226×264 */
    daddy: { ds: 0.68, dy: 181, dx: -1 },   /* 162×253 */
    dino: { ds: 1.87, dy: 139, dx: 7 },   /* 92×71 */
    elsa: { ds: 0.71, dy: 180 },   /* 148×242 */
    esky: { ds: 1.72, dy: 103 },   /* 100×52 */
    etagere: { ds: 0.9, dy: 97 },   /* 192×92 */
    etourdi: { ds: 0.64, dy: 180 },   /* 226×268 */
    fish: { ds: 2.46, dy: 53, dx: -22 },   /* 70×32 */
    float: { ds: 2.53, dy: 186 },   /* 68×68 */
    flower: { ds: 3.87, dy: 186, dx: -4 },   /* 36×45 */
    george: { ds: 0.68, dy: 181, dx: -1 },   /* 162×251 */
    grognon: { ds: 0.74, dy: 181 },   /* 226×233 */
    hedgehog: { ds: 1.44, dy: 86, dx: -23 },   /* 120×55 */
    house: { ds: 0.81, dy: 168 },   /* 212×190 */
    icecream: { ds: 1.7, dy: 159 },   /* 54×101 */
    isadora: { ds: 0.71, dy: 180, dx: -5 },   /* 162×242 */
    juliette: { ds: 0.69, dy: 181, dx: -5 },   /* 162×250 */
    kite: { ds: 1, dy: 60 },   /* 64×172 */
    lantern: { ds: 3.19, dy: 122 },   /* 40×54 */
    lent: { ds: 0.64, dy: 180 },   /* 226×268 */
    livia: { ds: 0.64, dy: 182 },   /* 163×270 */
    liviaPrincess: { ds: 0.64, dy: 182 },   /* 163×270 */
    log: { ds: 1.42, dy: 48, dx: -6 },   /* 121×24 */
    maman: { ds: 0.67, dy: 180, dx: -8 },   /* 172×256 */
    mamie: { ds: 0.69, dy: 180 },   /* 148×248 */
    mangue: { ds: 2.6, dy: 186, dx: -4 },   /* 54×66 */
    marshmallow: { ds: 1.83, dy: 131, dx: -86 },   /* 94×64 */
    moon: { ds: 2.26, dy: 100, dx: 21 },   /* 55×76 */
    mudpuddle: { ds: 0.96, dy: 39 },   /* 180×52 */
    muffin: { ds: 0.65, dy: 182 },   /* 169×266 */
    mummy: { ds: 0.68, dy: 181, dx: -1 },   /* 162×253 */
    olaf: { ds: 1.09, dy: 180 },   /* 124×157 */
    pablo: { ds: 1, dy: 182 },   /* 120×173 */
    palm: { ds: 1.01, dy: 177, dx: 14 },   /* 171×162 */
    papa: { ds: 0.59, dy: 183 },   /* 192×294 */
    parasol: { ds: 0.9, dy: 170 },   /* 192×173 */
    peppa: { ds: 0.68, dy: 181, dx: -1 },   /* 162×253 */
    pine: { ds: 1.23, dy: 186 },   /* 108×140 */
    pool: { ds: 0.36, dy: 38 },   /* 480×132 */
    rangetout: { ds: 0.74, dy: 180 },   /* 226×232 */
    rapide: { ds: 0.73, dy: 180 },   /* 226×235 */
    rock: { ds: 2.54, dy: 106, dx: 3 },   /* 68×36 */
    roxane: { ds: 0.69, dy: 180 },   /* 148×248 */
    sandcastle: { ds: 0.96, dy: 133 },   /* 180×124 */
    seagull: { ds: 3.91, dy: 41 },   /* 44×7 */
    shell: { ds: 4.09, dy: 153 },   /* 42×34 */
    sled: { ds: 1.41, dy: 51 },   /* 122×20 */
    slide: { ds: 0.68, dy: 147, dx: -16 },   /* 254×214 */
    snowball: { ds: 6.14, dy: 100 },   /* 28×28 */
    snowflake: { ds: 5.88, dy: 96 },   /* 29×28 */
    snowpine: { ds: 1.23, dy: 186 },   /* 108×140 */
    spade: { ds: 1.99, dy: 148, dx: -61 },   /* 52×87 */
    sparkle: { ds: 5.38, dy: 100 },   /* 32×32 */
    splash: { ds: 1.34, dy: 133 },   /* 128×97 */
    sprinkler: { ds: 0.57, dy: 50 },   /* 299×70 */
    star: { ds: 10, dy: 104 },   /* 17×16 */
    starfish: { ds: 3.77, dy: 104 },   /* 46×43 */
    suitcase: { ds: 2.15, dy: 145 },   /* 80×61 */
    sun: { ds: 1.19, dy: 100 },   /* 144×144 */
    suzy: { ds: 0.76, dy: 180 },   /* 148×226 */
    tent: { ds: 0.73, dy: 109 },   /* 236×130 */
    timide: { ds: 0.69, dy: 180 },   /* 226×248 */
    tourcubes: { ds: 1, dy: 185 },   /* 57×172 */
    towel: { ds: 1.08, dy: 42 },   /* 160×26 */
    trampoline: { ds: 0.9, dy: 68 },   /* 192×60 */
    tree: { ds: 1.15, dy: 187, dx: -1 },   /* 146×150 */
    watermelon: { ds: 1.87, dy: 100 },   /* 92×92 */
    wave: { ds: 1.43, dy: 25, dx: 29 },   /* 120×16 */
  };

  /* le cadrage d'un élément, prêt à passer à sticker() */
  function vignette(t, o) {
    var v = VIGNETTES[t] || { ds: 1, dy: 180 };
    var it = { t: t, ds: v.ds, dy: v.dy, dx: v.dx || 0 };
    if (o) for (var k in o) if (o.hasOwnProperty(k)) it[k] = o[k];
    return it;
  }

  /* une vignette : un seul élément, sans décor, pour les jeux */
  function stickerSVG(it) {
    var fn = ITEMS[it.t];
    if (!fn) return '';
    var peintV = peinture(it.t, it.pose, it.peint);
    var sc = it.ds === undefined ? 1 : it.ds;
    var y = it.dy === undefined ? 180 : it.dy;
    var x = 100 + (it.dx || 0);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" ' +
      'preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + (it.nom || '') + '">' +
      '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
      (peintV ? imagePeinte(peintV) : fn(it)) + '</g></svg>';
  }

  global.Art = {
    scene: sceneSVG,
    sticker: stickerSVG,
    items: function () { return ITEMS; },
    chars: function () { return CHARS; },   /* les outils ont besoin de distinguer un personnage d'un objet */
    vignette: vignette,
    peints: PEINTS,
    peintData: PEINT_DATA,
    scenePeinte: scenePeinte,   /* la règle d'entrée du nouvel univers */
    decors: DECORS,
    decorData: DECOR_DATA,
    INK: INK,
    W: VW,
    H: VH,
    shade: shade
  };
})(window);

/* Tampon de version, en derniere ligne volontairement : un fichier tronque
   ou mal mis en cache n'arrive pas jusqu'ici, donc il ne tamponne pas, et
   filet.js voit son absence. */
(window.VERSIONS = window.VERSIONS || {})['art'] = 'livia-2026-12-31e';

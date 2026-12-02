/* Schematy dla wzrokowców: rysowane w SVG, kolorowane przez CSS (motyw przedmiotu,
 * jasny i ciemny), projektowane na szerokość telefonu (340 jednostek).
 *
 * Każdy schemat: { cap (podpis i aria-label), w, h, body, n (id sekcji notatek), c (id pojęć) }.
 * Pojęcia z listy c dostają schemat na odwrocie fiszki.
 */
(function () {
  "use strict";
  var W = window.Wykuj;
  var esc = W.esc;
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  /* ---------- prymitywy ---------- */

  function T(x, y, s, cls, anchor, extra) {
    var lines = [].concat(s);
    var dy = /\bts\b/.test(cls || "") ? 13 : 15;
    return (
      '<text class="' + (cls || "t") + '" x="' + x + '" y="' + r1(y) + '" text-anchor="' + (anchor || "middle") + '"' + (extra || "") + ">" +
      lines.map(function (l, i) { return '<tspan x="' + x + '" dy="' + (i ? dy : 0) + '">' + esc(l) + "</tspan>"; }).join("") +
      "</text>"
    );
  }
  /* tekst wyśrodkowany pionowo wokół cy */
  function Tc(cx, cy, s, cls) {
    var lines = [].concat(s);
    var dy = /\bts\b/.test(cls || "") ? 13 : 15;
    return T(cx, cy - ((lines.length - 1) * dy) / 2 + 4.5, lines, cls);
  }
  function R(x, y, w, h, cls) {
    return '<rect class="' + (cls || "bx") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10"/>';
  }
  /* pudełko z tytułem i opcjonalnym podpisem */
  function B(x, y, w, h, title, sub, cls) {
    var out = R(x, y, w, h, cls), cx = x + w / 2;
    if (!sub) return out + Tc(cx, y + h / 2, title, "tb");
    var tl = [].concat(title), sl = [].concat(sub);
    var total = tl.length * 15 + sl.length * 13;
    var top = y + h / 2 - total / 2 + 11;
    return out + T(cx, top, tl, "tb") + T(cx, top + tl.length * 15 + 1, sl, "ts");
  }
  /* strzałka: linia + grot jako wielokąt */
  function A(x1, y1, x2, y2, cls, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 8, hw = 4.5;
    var bx = x2 - L * Math.cos(ang), by = y2 - L * Math.sin(ang);
    var p1 = [bx + hw * Math.sin(ang), by - hw * Math.cos(ang)], p2 = [bx - hw * Math.sin(ang), by + hw * Math.cos(ang)];
    var accent = /ln-a/.test(cls || ""), gold = /ln-g/.test(cls || "");
    return (
      '<line class="ln ' + (cls || "") + (dash ? " ln-d" : "") + '" x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(bx) + '" y2="' + r1(by) + '"/>' +
      '<polygon class="' + (accent ? "ar-a" : gold ? "ar-g" : "ar") + '" points="' + r1(x2) + "," + r1(y2) + " " + r1(p1[0]) + "," + r1(p1[1]) + " " + r1(p2[0]) + "," + r1(p2[1]) + '"/>'
    );
  }
  function L(x1, y1, x2, y2, cls) {
    return '<line class="ln ' + (cls || "") + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
  }
  /* piktogram z biblioteki ikon, osadzony w schemacie */
  function I(name, x, y, size, cls) {
    return '<svg x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" class="pic" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + W.iconPath(name) + "</svg>";
  }

  /* ---------- rejestr ---------- */

  W.addFigs = function (modId, figs) {
    var m = W.byId[modId];
    if (!m) return;
    m.figs = figs;
    Object.keys(figs).forEach(function (k) {
      (figs[k].c || []).forEach(function (cid) {
        m.concepts.forEach(function (c) { if (c.id === cid && !c.fig) c.fig = k; });
      });
    });
  };

  W.figHtml = function (m, key, small, cid) {
    var f = m.figs && m.figs[key];
    if (!f) return "";
    /* Na fiszce wysoki schemat zastępuje jego mała wersja z podświetlonym fragmentem. */
    if (small && cid && f.mini && f.mini[cid] != null) f = Object.assign({}, f, f.miniFn(f.mini[cid]));
    return (
      '<figure class="fig' + (small ? " fig-sm" : "") + '"><svg viewBox="0 0 ' + f.w + " " + f.h + '" role="img" aria-label="' + esc(f.cap) +
      '" xmlns="http://www.w3.org/2000/svg">' + f.body + "</svg>" + (small ? "" : "<figcaption>" + esc(f.cap) + "</figcaption>") + "</figure>"
    );
  };

  W.figsFor = function (m, noteId) {
    if (!m.figs) return "";
    return Object.keys(m.figs)
      .filter(function (k) { return m.figs[k].n === noteId; })
      .map(function (k) { return W.figHtml(m, k); })
      .join("");
  };

  /* ================= Procesy poznawcze ================= */

  function ppEtapy() {
    /* Pionowa wersja slajdu „Od bodźca do spostrzeżenia”: sześć etapów, wpływy odgórne
       wchodzą w etapy 4–6, strzałki wstecz między 4–5 i 5–6 (pętla neuronalna),
       działanie wychodzi z 5 i 6 i wraca do etapu 1 (pętla sensoryczno-ruchowa). */
    var st = [
      ["sun", "Bodziec fizyczny", ["energia lub zdarzenie", "dostępne dla zmysłu"]],
      ["eye", "Receptor", ["wyspecjalizowana komórka", "lub zakończenie nerwowe"]],
      ["bolt", "Transdukcja", ["energia → sygnał", "zachodzi w receptorze"]],
      ["pulse", ["Kodowanie", "neuronalne"], ["wzorce aktywności", "neuronów i populacji"]],
      ["shapes", ["Organizacja", "percepcyjna"], ["cechy → powierzchnie,", "obiekty i zdarzenia"]],
      ["bulb", "Rozpoznanie", ["kategoria, obiekt,", "osoba lub znaczenie"]]
    ];
    var x = 30, w = 198, gap = 24, y = 8, out = "", box = [];
    var fx = x + w / 2 + 22, bx = x + w / 2 - 22;
    st.forEach(function (s, i) {
      var tl = [].concat(s[1]), sl = s[2];
      var h = 16 + tl.length * 15 + sl.length * 13;
      box.push({ y: y, h: h, c: y + h / 2 });
      out += R(x, y, w, h, i < 3 ? "bx" : "bx-a");
      out += I(s[0], x + 12, y + h / 2 - 12, 24);
      var top = y + h / 2 - (tl.length * 15 + sl.length * 13) / 2 + 11;
      out += T(x + 46, top, tl, "tb", "start") + T(x + 46, top + tl.length * 15 + 1, sl, "ts", "start");
      out += '<circle class="acf" cx="' + (x + 2) + '" cy="' + (y + 2) + '" r="9"/>' + T(x + 2, y + 6.5, String(i + 1), "num");
      y += h + gap;
    });
    /* przepływ w przód */
    for (var i = 0; i < 5; i++) out += A(fx, box[i].y + box[i].h, fx, box[i + 1].y);
    /* strzałki wstecz: 5 → 4 i 6 → 5 */
    for (var k = 3; k < 5; k++) out += A(bx, box[k + 1].y, bx, box[k].y + box[k].h, "ln-a", true);
    /* 1–3: od świata do sygnału */
    out += L(240, box[0].y + 4, 240, box[2].y + box[2].h - 4) + L(236, box[0].y + 4, 240, box[0].y + 4) + L(236, box[2].y + box[2].h - 4, 240, box[2].y + box[2].h - 4);
    out += Tc(290, box[1].c, ["od świata", "do sygnału"], "ts ta");
    /* wpływy odgórne na 4–6 */
    out += Tc(293, box[3].y + 8, ["od sygnału", "do znaczenia"], "ts ta");
    var gy = box[3].y + 28, gh = box[5].y + box[5].h - gy;
    out += R(250, gy, 86, gh, "bx-g");
    out += T(293, gy + 24, ["wpływy", "odgórne"], "tb");
    out += T(293, gy + 66, ["kontekst", "cele", "pamięć", "oczekiwania"], "ts");
    for (var j = 3; j < 6; j++) out += A(250, Math.max(box[j].c, gy + 10), x + w, Math.max(box[j].c, gy + 10), "", true);
    /* działanie: z organizacji (5) i z rozpoznania (6) */
    var dy = box[5].y + box[5].h + 30, dh = 58;
    out += R(x, dy, w, dh, "bx-x");
    out += I("hand", x + 12, dy + dh / 2 - 12, 24);
    out += T(x + 46, dy + 20, "Działanie", "tb", "start") + T(x + 46, dy + 36, ["także bez pełnego", "świadomego rozpoznania"], "ts", "start");
    out += A(fx, box[5].y + box[5].h, fx, dy, "ln-a");
    var g56 = box[4].y + box[4].h + gap / 2;
    out += '<path class="ln ln-a" d="M' + (x + 14) + "," + (box[4].y + box[4].h) + " V" + g56 + " H20 V" + (dy + 16) + " H" + (x - 9) + '"/>';
    out += '<polygon class="ar-a" points="' + x + "," + (dy + 16) + " " + (x - 8) + "," + (dy + 11.5) + " " + (x - 8) + "," + (dy + 20.5) + '"/>';
    /* pętla sensoryczno-ruchowa: działanie zmienia stymulację → etap 1 */
    var ly = dy + dh + 16;
    out += '<path class="ln ln-a" d="M' + (x + w / 2) + "," + (dy + dh) + " V" + ly + " H8 V" + box[0].c + " H" + (x - 9) + '"/>';
    out += '<polygon class="ar-a" points="' + x + "," + box[0].c + " " + (x - 8) + "," + (box[0].c - 4.5) + " " + (x - 8) + "," + (box[0].c + 4.5) + '"/>';
    out += T(x + w / 2 + 8, ly + 16, "zmiana dostępnej stymulacji → wraca do 1", "ts ta", "middle");
    out += T(x + w / 2 + 8, ly + 30, "(ruch oczu, podejście, dotknięcie)", "ts", "middle");
    return { w: 340, h: ly + 38, body: out };
  }

  /* Wersja na fiszkę: sześć etapów w jednym rzędzie, podświetlony ten, o który pyta karta.
     focus: numer etapu 1–6 albo "odg" (wpływy odgórne), "neuro" (strzałki wstecz), "sr" (działanie). */
  function ppEtapyMini(focus) {
    var icons = ["sun", "eye", "bolt", "pulse", "shapes", "bulb"];
    var names = ["bodziec fizyczny", "receptor", "transdukcja", "kodowanie neuronalne", "organizacja percepcyjna", "rozpoznanie"];
    var top = focus === "odg" ? 40 : 6, cy = top + 30, r = 18, out = "";
    var cx = function (i) { return 30 + i * 56; };
    var hot = function (i) { return focus === i + 1 || ((focus === "odg" || focus === "neuro") && i >= 3) || (focus === "sr" && (i === 4 || i === 5)); };
    var twoWay = focus === "neuro";
    for (var i = 0; i < 6; i++) {
      if (i < 5) {
        out += A(cx(i) + r + 2, cy - (twoWay && i >= 3 ? 5 : 0), cx(i + 1) - r - 2, cy - (twoWay && i >= 3 ? 5 : 0));
        if (twoWay && i >= 3) out += A(cx(i + 1) - r - 2, cy + 5, cx(i) + r + 2, cy + 5, "ln-a", true);
      }
      out += '<circle class="' + (hot(i) ? "bx-a" : "bx") + '" cx="' + cx(i) + '" cy="' + cy + '" r="' + r + '"/>';
      out += I(icons[i], cx(i) - 10, cy - 10, 20);
      out += '<circle class="acf" cx="' + (cx(i) + 13) + '" cy="' + (cy - 14) + '" r="7"/>' + T(cx(i) + 13, cy - 10.5, String(i + 1), "numx");
    }
    var h = cy + r + 8;
    if (typeof focus === "number") {
      var x = Math.min(Math.max(cx(focus - 1), 60), 280);
      out += T(x, cy + r + 18, names[focus - 1], "tb ta");
      h = cy + r + 26;
    } else if (focus === "odg") {
      out += R(146, 4, 192, 22, "bx-g") + T(242, 19, "kontekst · cele · pamięć · oczekiwania", "tx");
      for (var k = 3; k < 6; k++) out += A(cx(k), 26, cx(k), cy - r - 1, "", true);
      out += T(cx(1), cy + r + 18, "wpływy odgórne → etapy 4–6", "tb ta");
      h = cy + r + 26;
    } else if (focus === "neuro") {
      out += T((cx(3) + cx(5)) / 2, cy + r + 18, "strzałki wstecz 4 ⇄ 5 ⇄ 6", "tb ta");
      h = cy + r + 26;
    } else if (focus === "sr") {
      var by = cy + r + 14;
      out += R(cx(4) - 34, by, 90, 24, "bx-x") + T(cx(4) + 11, by + 16, "działanie", "tb");
      out += A(cx(4), cy + r, cx(4), by, "ln-a") + A(cx(5), cy + r, cx(5), by, "ln-a");
      out += '<path class="ln ln-a" d="M' + (cx(4) - 34) + "," + (by + 12) + " H" + cx(0) + " V" + (cy + r + 9) + '"/>';
      out += '<polygon class="ar-a" points="' + cx(0) + "," + (cy + r + 1) + " " + (cx(0) - 4.5) + "," + (cy + r + 9) + " " + (cx(0) + 4.5) + "," + (cy + r + 9) + '"/>';
      out += T(cx(1) + 22, by + 26, "zmienia stymulację", "tx");
      h = by + 32;
    }
    return { w: 340, h: h, body: out };
  }

  function ppOdwrotny() {
    var ex = 300, ey = 92, far = 22;
    var yAt = function (x, top) { return ey + (top ? -1 : 1) * ((ex - 18 - x) / (ex - 18 - far)) * 72; };
    var out = "";
    out += '<path class="soft" d="M' + (ex - 18) + "," + ey + " L" + far + "," + (ey - 72) + " L" + far + "," + (ey + 72) + ' Z"/>';
    out += L(ex - 18, ey, far, ey - 72) + L(ex - 18, ey, far, ey + 72);
    out += '<ellipse class="obj" cx="40" cy="' + ey + '" rx="7" ry="' + r1(ey - yAt(40, true)) + '"/>';
    out += '<ellipse class="obj obj-a" cx="190" cy="' + ey + '" rx="5" ry="' + r1(ey - yAt(190, true)) + '"/>';
    out += '<ellipse class="bx" cx="' + ex + '" cy="' + ey + '" rx="20" ry="12"/><circle class="acf" cx="' + (ex - 8) + '" cy="' + ey + '" r="5"/>';
    out += T(ex, ey + 30, "oko", "ts");
    out += T(258, ey - 5, "α", "tb ta");
    out += T(40, 186, ["A: duży,", "daleko"], "tb", "start");
    out += T(190, 186, ["B: mały,", "blisko"], "tb ta");
    out += B(222, 168, 114, 44, "ten sam obraz", "na siatkówce", "bx-a");
    return { w: 340, h: 218, body: out };
  }

  function ppBodzce() {
    var out = "";
    out += T(52, 98, "A", "huge ta");
    out += L(52, 40, 196, 82, "ln-d") + L(52, 104, 196, 82, "ln-d");
    out += '<circle class="bx" cx="236" cy="82" r="42"/><ellipse class="bx-a" cx="196" cy="82" rx="5" ry="14"/>';
    out += T(268, 76, "A", "mid ta", "middle", ' transform="rotate(180 268 70)"');
    out += T(52, 140, ["dystalny:", "litera na tablicy"], "ts", "middle");
    out += T(236, 140, ["proksymalny:", "wzorzec światła na siatkówce"], "ts", "middle");
    return { w: 340, h: 170, body: out };
  }

  function ppLejek() {
    var out = '<path class="soft" d="M20,40 L320,40 L188,168 L188,200 L152,200 L152,168 Z"/>';
    out += '<path class="ln" d="M20,40 L152,168 L152,200 M320,40 L188,168 L188,200"/>';
    for (var i = 0; i < 26; i++) {
      var row = i % 2, col = Math.floor(i / 2);
      out += '<circle class="dot" cx="' + (36 + col * 22 + row * 11) + '" cy="' + (52 + row * 12) + '" r="3"/>';
    }
    out += '<circle class="acf" cx="170" cy="214" r="3.5"/><circle class="acf" cx="170" cy="226" r="3.5"/>';
    out += T(170, 24, "≈ 1 000 000 000 bitów/s wpada", "tb");
    out += Tc(170, 104, ["uwaga", "wybiera i redukuje"], "tb ta");
    out += T(170, 252, "≈ 10 bitów/s świadomie", "tb");
    return { w: 340, h: 262, body: out };
  }

  function ppKierunki() {
    var out = "";
    out += B(20, 8, 300, 46, "wiedza · oczekiwania · cele", "pamięć · kultura", "bx-g");
    out += B(100, 104, 140, 40, "spostrzeżenie", "", "bx-a");
    out += B(20, 194, 300, 46, "dźwięk · kolor · kształt", "lokalizacja · ruch", "bx");
    out += A(170, 54, 170, 104);
    out += A(170, 194, 170, 144);
    out += T(180, 84, "odgórnie (top-down)", "ts", "start");
    out += T(180, 174, "oddolnie (bottom-up)", "ts", "start");
    return { w: 340, h: 248, body: out };
  }

  function ppUmysl() {
    var out = '<ellipse class="bx-a" cx="170" cy="30" rx="72" ry="22"/>' + Tc(170, 30, "UMYSŁ", "tb");
    var boxes = [
      [6, "Reprezentacje", ["stany niosące", "informację"]],
      [119, "Świadomość", ["kiedy stają się", "przeżyciem"]],
      [232, "Procesy", ["przetwarzanie", "w czasie"]]
    ];
    boxes.forEach(function (b, i) {
      out += B(b[0], 104, 102, 66, b[1], b[2], i === 1 ? "bx-g" : "bx");
      out += A(170 + (i - 1) * 40, 52, b[0] + 51, 104);
    });
    return { w: 340, h: 178, body: out };
  }

  W.registerFigs = W.registerFigs || [];
  W.registerFigs.push(function () {
    W.addFigs("pp-w1", {
      umysl: { n: "p3", c: ["reprezentacje", "procesy", "swiadomosc"], cap: "Psychologia poznawcza bada umysł w trzech obszarach: co w nim jest, kiedy to przeżywamy i jak to się zmienia w czasie.", fn: ppUmysl },
      odwrotny: { n: "p6", c: ["odwrotny", "kat", "fizyka-percepcja"], cap: "Duży obiekt daleko i mały blisko wypełniają ten sam kąt widzenia, więc dają na siatkówce identyczny obraz. Mózg musi zgadnąć, który to.", fn: ppOdwrotny },
      etapy: { n: "p7", c: ["bodziec-f", "receptor", "transdukcja", "kodowanie", "organizacja", "rozpoznanie", "petla-neuro", "petla-sr", "dzialanie", "odgorne-wplywy"], cap: "Etapy 1–3 prowadzą od świata do sygnału, etapy 4–6 to praca mózgu. Wpływy odgórne (żółta ramka) trafiają w etapy 4–6. Przerywane strzałki w górę to pętla neuronalna. Z organizacji i rozpoznania wychodzi działanie, które zmienia stymulację i wraca do etapu 1: to pętla sensoryczno-ruchowa.", fn: ppEtapy,
        mini: { "bodziec-f": 1, receptor: 2, transdukcja: 3, kodowanie: 4, organizacja: 5, rozpoznanie: 6, "odgorne-wplywy": "odg", "petla-neuro": "neuro", "petla-sr": "sr", dzialanie: "sr" }, miniFn: ppEtapyMini },
      bodzce: { n: "p8", c: ["dystalny", "proksymalny"], cap: "Bodziec dystalny to litera w świecie. Bodziec proksymalny to jej odwrócony obraz, czyli wzorzec światła na siatkówce.", fn: ppBodzce },
      kierunki: { n: "p8", c: ["bottom-up", "top-down"], cap: "Spostrzeżenie powstaje z dwóch stron: od cech bodźca w górę i od wiedzy i oczekiwań w dół.", fn: ppKierunki },
      lejek: { n: "p10", c: ["przepustowosc", "uwaga"], cap: "Do układu nerwowego wpada ok. miliard bitów na sekundę, a świadomie używamy ok. dziesięciu. Uwaga działa jak lejek.", fn: ppLejek }
    });
  });

  /* ================= Logika ================= */

  function lgTrojkat() {
    var out = "";
    out += L(170, 52, 70, 150) + L(170, 52, 270, 150) + L(70, 166, 270, 166, "ln-d");
    out += B(110, 8, 120, 46, "ZNAK", "coś (dym)", "bx-a");
    out += B(8, 146, 124, 46, "PRZEDMIOT", "czegoś (ogień)", "bx");
    out += B(208, 146, 124, 46, "UŻYTKOWNIK", "dla kogoś (ty)", "bx-g");
    out += T(96, 96, "oznacza", "ts", "end");
    out += T(244, 96, "odczytuje", "ts", "start");
    out += T(170, 210, "przez znak dochodzi do poznania przedmiotu", "ts");
    return { w: 340, h: 218, body: out };
  }

  function lgDzialy() {
    var out = "";
    out += B(130, 104, 80, 40, "ZNAK", "", "bx-a");
    out += B(8, 104, 84, 40, "inny znak", "", "bx");
    out += B(130, 8, 80, 40, "świat", "", "bx");
    out += B(248, 104, 84, 40, "człowiek", "", "bx-g");
    out += A(130, 124, 92, 124) + A(92, 124, 130, 124);
    out += A(170, 104, 170, 48) + A(170, 48, 170, 104);
    out += A(210, 124, 248, 124) + A(248, 124, 210, 124);
    out += T(111, 164, "syntaktyka", "tb ta");
    out += T(178, 80, "semantyka", "tb ta", "start");
    out += T(229, 164, "pragmatyka", "tb ta");
    out += T(170, 196, "Każdy dział bada inną relację znaku.", "ts");
    return { w: 340, h: 206, body: out };
  }

  function lgPoziomy() {
    var out = "";
    out += B(40, 8, 260, 44, "„Kot” jest rzeczownikiem.", "metajęzyk: mówi o słowie", "bx-g");
    out += B(40, 92, 260, 44, "Kot ma cztery łapy.", "język przedmiotowy: mówi o świecie", "bx");
    out += A(170, 52, 170, 92);
    out += A(170, 136, 170, 172);
    out += I("cat", 150, 172, 40, "ta");
    out += T(250, 196, "prawdziwy kot", "ts");
    return { w: 340, h: 220, body: out };
  }

  function lgZnaki() {
    var out = "";
    out += B(120, 6, 100, 32, "ZNAKI", "", "bx-a");
    out += B(8, 60, 150, 44, "geneza", "", "bx");
    out += B(182, 60, 150, 44, ["stosunek do", "świadomości"], "", "bx");
    out += L(170, 38, 83, 60) + L(170, 38, 257, 60);
    var left = [["naturalny", "dym → ogień"], ["konwencjonalny", "czarna opaska"], ["ikoniczny", "mapa, zdjęcie"]];
    var right = [["instrumentalny", "ślad"], ["formalny", "słowo"]];
    out += L(22, 104, 22, 116 + 2 * 44 + 18);
    left.forEach(function (c, i) {
      var y = 116 + i * 44;
      out += L(22, y + 18, 34, y + 18) + B(34, y, 124, 36, c[0], c[1], "bx");
    });
    out += L(196, 104, 196, 116 + 44 + 18);
    right.forEach(function (c, i) {
      var y = 116 + i * 44;
      out += L(196, y + 18, 208, y + 18) + B(208, y, 124, 36, c[0], c[1], i === 1 ? "bx-a" : "bx");
    });
    return { w: 340, h: 256, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("lg-w1", {
      dzialy: { n: "l5", c: ["syntaktyka", "semantyka", "pragmatyka"], cap: "Trzy działy semiotyki to trzy relacje znaku: z innymi znakami, ze światem i z człowiekiem.", fn: lgDzialy },
      trojkat: { n: "l6", c: ["znak", "trojczlonowa"], cap: "Znak to relacja trójczłonowa: coś (dym) jest znakiem czegoś (ognia) dla kogoś (ciebie).", fn: lgTrojkat },
      znaki: { n: "l7", c: ["naturalny", "konwencjonalny", "ikoniczny", "instrumentalny", "formalny"], cap: "Dwa podziały znaków: według genezy i według stosunku do świadomości użytkownika. Znaki językowe są formalne.", fn: lgZnaki },
      poziomy: { n: "l10", c: ["metajezyk"], cap: "Język przedmiotowy mówi o świecie, metajęzyk o słowach. Cudzysłów to sygnał, że mówimy o słowie.", fn: lgPoziomy }
    });
  });

  /* ================= Antropologia ================= */

  function afCalosc() {
    var out = "";
    var pieces = [["ciało", "anatomia"], ["psychika", "psychologia"], ["kultura", "etnologia"], ["myślenie", "neuronauki"]];
    pieces.forEach(function (p, i) {
      var x = 8 + (i % 2) * 76, y = 22 + Math.floor(i / 2) * 70;
      out += B(x, y, 70, 62, p[0], p[1], "bx");
    });
    out += A(162, 92, 196, 92);
    out += T(179, 82, "?", "tb ta");
    out += B(200, 22, 132, 132, ["kim jest", "człowiek", "jako całość?"], ["antropologia", "filozoficzna"], "bx-a");
    out += T(81, 14, "nauki szczegółowe", "ts");
    return { w: 340, h: 164, body: out };
  }

  function afRodzaje() {
    var cards = [
      ["Przyrodnicza", "gatunek w przyrodzie", "metody nauk", "bx"],
      ["Kulturowa", "wytwory kultury", "fakty kulturowe", "bx"],
      ["Teologiczna", "człowiek a Bóg", "tezy Objawienia", "bx"],
      ["Filozoficzna", "człowiek jako byt", "koncepcja bytu", "bx-a"]
    ];
    var out = "";
    cards.forEach(function (c, i) {
      var x = 8 + (i % 2) * 166, y = 8 + Math.floor(i / 2) * 96;
      out += R(x, y, 158, 88, c[3]);
      out += T(x + 79, y + 26, c[0], "tb");
      out += T(x + 79, y + 50, c[1], "ts");
      out += T(x + 79, y + 70, "↳ " + c[2], "ts ta");
    });
    return { w: 340, h: 200, body: out };
  }

  function afUniesprzecz() {
    var steps = [
      ["1 · Fakt z doświadczenia", ["myślimy pojęciami ogólnymi"], "bx"],
      ["2 · Pytanie", ["co musi istnieć, żeby ten fakt", "nie był sprzeczny?"], "bx"],
      ["3 · Racja", ["w człowieku jest czynnik", "niematerialny"], "bx-a"],
      ["4 · Sprawdzenie", ["bez tej racji fakt byłby", "niemożliwy"], "bx"]
    ];
    var out = "";
    steps.forEach(function (s, i) {
      var y = 8 + i * 82;
      out += B(20, y, 300, 58, s[0], s[1], s[2]);
      if (i < 3) out += A(170, y + 58, 170, y + 82);
    });
    return { w: 340, h: 8 + 3 * 82 + 66, body: out };
  }

  function afDrzewo() {
    var out = "", step = 66, h = 42;
    var rows = [
      [null, ["Antropologia filozoficzna", "bx"]],
      [["nieautonomiczna", "bx-x"], ["autonomiczna", "bx"]],
      [[["dopuszcza", "pozaracjonalne"], "bx-x"], [["tylko rozum", "(racjonalna)"], "bx"]],
      [["aprioryczna", "bx-x"], ["aposterioryczna", "bx-a"]]
    ];
    rows.forEach(function (r, i) {
      var y = 8 + i * step;
      if (i === 0) {
        out += B(50, y, 240, h, r[1][0], "", r[1][1]);
        return;
      }
      var py = y - step + h, px = i === 1 ? 170 : 257;
      out += L(px, py, 83, y) + L(px, py, 257, y);
      out += B(8, y, 150, h, r[0][0], "", r[0][1]) + B(182, y, 150, h, r[1][0], "", r[1][1]);
    });
    out += T(170, 8 + 3 * step + h + 22, "aposterioryczna + realistyczna = ta z wykładu", "ts ta");
    return { w: 340, h: 8 + 3 * step + h + 32, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("af-w1", {
      calosc: { n: "n1", c: ["nauki-szcz", "calosc", "redukcjonizm"], cap: "Nauki szczegółowe badają osobne kawałki człowieka. Antropologia filozoficzna pyta, kim jest człowiek jako całość.", fn: afCalosc },
      rodzaje: { n: "n6", c: ["przyrodnicza", "kulturowa", "teologiczna"], cap: "Cztery antropologie różnią się tym, co badają i na czym się opierają. Filozoficzna opiera się na koncepcji bytu.", fn: afRodzaje },
      drzewo: { n: "n7", c: ["nieautonomiczna", "autonomiczna", "pozaracjonalne", "aprioryczna", "rara"], cap: "Na każdym rozwidleniu wykład wybiera prawą gałąź. Tak powstają cechy: autonomiczna, racjonalna, aposterioryczna (plus realistyczna).", fn: afDrzewo },
      uniesprzecz: { n: "n8", c: ["uniesprzecznianie", "metoda"], cap: "Uniesprzecznianie w czterech krokach: od faktu do racji, bez której ten fakt byłby niemożliwy.", fn: afUniesprzecz }
    });
  });

  /* ---------- Antropologia, wykład 2: fakt ludzki od zewnątrz ---------- */

  function afwPlan() {
    var items = [
      ["target", "Fakt ludzki od zewnątrz", "punkt wyjścia (ten wykład)"], ["eye", "Doświadczenie od wewnątrz", "„Ja” i akty „moje”"],
      ["user", "Dusza i ciało", "struktura bytu, płciowość"],
      ["column", "Osoba", "wobec natury i kultury"], ["bulb", "Poznanie", "zmysły, rozum, prawda"],
      ["heart", "Działanie", "wolność, miłość, dobro i zło"], ["chat", "Społeczność", "prawo, państwo, rodzina, naród"],
      ["pencil", "Sztuka", "piękno, dzieło, arcydzieło"], ["star", "Religia", "filozofia religii (Zdybicka)"],
      ["moon", "Śmierć", "czy wystarczy definicja medyczna?"]
    ];
    var out = "", rowH = 42;
    items.forEach(function (it, i) {
      var y = 6 + i * rowH;
      out += R(8, y, 324, rowH - 6, i === 0 ? "bx-a" : "bx");
      out += '<circle class="acf" cx="26" cy="' + (y + 18) + '" r="11"/>' + T(26, y + 22.5, String(i + 1), "num");
      out += I(it[0], 44, y + 7, 22, "ta");
      out += T(76, y + 16, it[1], "tb", "start");
      out += T(76, y + 30, it[2], "ts", "start");
    });
    var yb = 6 + 10 * rowH;
    out += R(8, yb, 324, 34, "bx-x");
    out += T(170, yb + 21, "potem: historia antropologii (może poza testem)", "ts");
    return { w: 340, h: yb + 42, body: out };
  }

  function afwEtapy() {
    var out = "";
    out += T(170, 14, "nauki realne (łac. res – rzecz)", "ts");
    out += B(8, 22, 150, 58, "1 · Ustalenie i opis", "determinacja faktu", "bx");
    out += A(158, 51, 182, 51);
    out += B(182, 22, 150, 58, ["2 · Interpretacja", "i wyjaśnianie"], "", "bx");
    out += A(83, 80, 83, 120, "ln-a", true) + A(257, 80, 257, 120, "ln-a", true);
    out += T(170, 104, "przenosimy", "ts ta");
    out += B(8, 122, 150, 66, "Fakt ludzki", ["opis: od zewnątrz", "i od wewnątrz"], "bx-a");
    out += A(158, 155, 182, 155);
    out += B(182, 122, 150, 66, "Wyjaśnienie", ["uniesprzecznianie:", "wskazanie racji"], "bx");
    out += T(170, 208, "antropologia filozoficzna (realistyczna)", "ts");
    return { w: 340, h: 216, body: out };
  }

  function afwFakt() {
    var out = "";
    out += B(95, 8, 150, 52, "„człowiek”", ["pojęcie ogólne", "(powszechnik)"], "bx-x");
    out += T(292, 26, ["✗ nie od", "pojęcia"], "ts tr");
    out += T(40, 22, "metapoziom", "ts");
    var names = ["Agata", "Jan", "Katarzyna", "… miliardy"];
    var tops = [140, 157, 183, 200];
    out += R(8, 118, 324, 92, "bx-a");
    names.forEach(function (n, i) {
      var cx = 48 + i * 81;
      out += A(cx, 124, tops[i], 62);
      out += I("user", cx - 14, 128, 28, "ta");
      out += T(cx, 172, n, "ts");
    });
    out += T(40, 94, "abstrakcja", "ts");
    out += T(170, 198, "FAKT LUDZKI: punkt wyjścia", "tb ta");
    return { w: 340, h: 218, body: out };
  }

  function afwKierunek() {
    var out = "";
    var cols = [
      { x: 8, head: "pozytywizm", cls: "ts tr", boxes: [[["nauki", "szczegółowe"], "start", "bx"], [["obraz człowieka", "z nauk"], "", "bx"], [["filozofia", "na końcu"], "zwieńczenie nauk", "bx-x"]] },
      { x: 178, head: "wykład: filozofia klasyczna", cls: "ts ta", boxes: [[["poznanie", "przednaukowe"], "start: zdrowy rozsądek", "bx"], ["filozofia", ["fundament,", "autonomiczna"], "bx-a"], [["nauki", "szczegółowe"], "zakładają filozofię", "bx"]] }
    ];
    cols.forEach(function (c) {
      out += T(c.x + 77, 14, c.head, c.cls);
      c.boxes.forEach(function (b, i) {
        var y = 24 + i * 80;
        out += B(c.x, y, 154, 54, b[0], b[1] || null, b[2]);
        if (i < 2) out += A(c.x + 77, y + 54, c.x + 77, y + 80);
      });
    });
    out += T(85, 256, ["✗ obraz naukowy jest", "tylko pozornie jednolity"], "ts tr");
    return { w: 340, h: 280, body: out };
  }

  function afwDrogi() {
    var out = "";
    out += B(8, 8, 154, 78, "Od zewnątrz", ["obserwator z boku", "obiektywne", "przyroda i społeczność"], "bx");
    out += B(178, 8, 154, 78, "Od wewnątrz", ["przeżycie mojego „ja”", "subiektywne", "trudne do przekazania"], "bx");
    out += A(85, 86, 148, 124) + A(255, 86, 192, 124);
    out += T(40, 106, ["miara", "obiektywna"], "ts");
    out += T(300, 106, ["Wojtyła:", "dopuścić!"], "ts ta");
    out += B(95, 126, 150, 50, "Fakt ludzki", "oba się dopełniają", "bx-a");
    return { w: 340, h: 184, body: out };
  }

  function afwZoon() {
    var out = "";
    out += B(8, 8, 150, 44, "zoon logikon", "gr.", "bx") + A(158, 30, 182, 30) + B(182, 8, 150, 44, "zoe = życie", "", "bx");
    out += B(8, 60, 150, 44, "animal rationale", "łac.", "bx") + A(158, 82, 182, 82) + B(182, 60, 150, 44, "anima = dusza", "", "bx");
    out += B(8, 120, 150, 50, ["„zwierzę", "rozumne”"], "gubi element życia", "bx-r");
    out += T(170, 150, "→", "tb");
    out += B(182, 120, 150, 50, ["istota żywa", "rozumna"], "bez redukcji", "bx-a");
    out += B(8, 186, 150, 50, "rodzaj najbliższy", "istoty żywe", "bx");
    out += T(170, 220, "+", "huge-s ta");
    out += B(182, 186, 150, 50, "różnica gatunkowa", "rozumność", "bx");
    out += T(170, 258, "= klasyczna definicja człowieka", "ts ta");
    return { w: 340, h: 266, body: out };
  }

  function afwNarzedzie() {
    var out = "";
    out += B(8, 8, 150, 48, "zwierzę", "narzędzie-oznaka", "bx");
    out += A(83, 56, 83, 82);
    out += B(8, 84, 150, 50, "cel biologiczny", ["przetrwanie jednostki", "lub gatunku"], "bx");
    out += B(182, 8, 150, 48, "człowiek", "np. przypadkowy kij", "bx-a");
    out += A(257, 56, 257, 82);
    out += B(182, 84, 150, 50, "wiele funkcji", ["obrona, podpora,", "dawanie znaków"], "bx");
    out += T(257, 152, "cele pozabiologiczne", "ts ta");
    out += T(83, 152, "jeden cel: przeżyć", "ts");
    out += T(170, 176, "rozwój narzędzi wymaga:", "ts");
    out += B(8, 184, 100, 50, "język", "znaki umowne", "bx") + A(108, 209, 120, 209);
    out += B(120, 184, 100, 50, "społeczność", "zorganizowana", "bx") + A(220, 209, 232, 209);
    out += B(232, 184, 100, 50, "narzędzia", "i postęp", "bx-a");
    out += T(75, 262, "wiele części", "ts");
    [0, 1, 2].forEach(function (i) {
      var y = 270 + i * 28;
      out += B(40, y, 70, 22, "część", "", "bx");
      out += L(110, y + 11, 218, 298);
    });
    out += '<circle class="bx-a" cx="254" cy="298" r="36"/>' + Tc(254, 298, ["jedno", "działanie"], "ts");
    out += T(170, 368, "celowe sprzężenie wielości dla jedności działania", "ts ta");
    return { w: 340, h: 378, body: out };
  }

  function afwPoznanie() {
    var rows = [
      ["shapes", "Rozumowe", "rozumie układ relacji w narzędziu", "→ byt racjonalny"],
      ["eye", "Kontemplacyjno-estetyczne", "teatr, muzyka, religia, piękno", "→ bezproduktywne"],
      ["moon", "Refleksyjne", "cmentarze: ujmuje całość życia", "→ niezgoda na śmierć"]
    ];
    var out = T(170, 14, "fakt ludzki od zewnątrz ujawnia trzy rodzaje poznania:", "ts");
    rows.forEach(function (r, i) {
      var y = 24 + i * 70;
      out += R(8, y, 324, 62, i === 0 ? "bx-a" : "bx");
      out += I(r[0], 20, y + 17, 28, "ta");
      out += T(62, y + 20, r[1], "tb", "start");
      out += T(62, y + 36, r[2], "ts", "start");
      out += T(62, y + 52, r[3], "ts ta", "start");
    });
    return { w: 340, h: 24 + 3 * 70, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("af-w2", {
      plan: { n: "n2", c: ["kolejnosc", "systemowa"], cap: "Dziesięć tez części systemowej. Ten wykład to punkt 1: fakt ludzki od zewnątrz.", fn: afwPlan },
      etapy: { n: "n5", c: ["dwa-etapy", "determinacja", "zasadnicza", "przeniesienie", "form-real"], cap: "Dwa etapy nauk realnych przenosimy do antropologii, bo ma być realistyczna: najpierw fakt ludzki i jego opis, potem wyjaśnienie.", fn: afwEtapy },
      fakt: { n: "n6", c: ["fakt-ludzki", "punkt-wyjscia", "powszechnik", "metapoziom", "nie-jan"], cap: "„Człowiek” to pojęcie, które powstaje z poznania wielu konkretnych ludzi. Punkt wyjścia to fakt ludzki: realni ludzie, nie pojęcie i nie jeden Jan.", fn: afwFakt },
      kierunek: { n: "n7", c: ["problem2", "pozornie", "pozytywizm", "fundament", "przednaukowe", "autonomia-start"], cap: "Pozytywizm każe filozofii czekać na nauki. Wykład odwraca kierunek: start od zdrowego rozsądku, filozofia jako fundament.", fn: afwKierunek },
      drogi: { n: "n9", c: ["zewnetrzne", "wewnetrzne", "dopelniaja", "wojtyla"], cap: "Dwie drogi do faktu ludzkiego dopełniają się. O dopuszczenie doświadczenia wewnętrznego upominał się Wojtyła.", fn: afwDrogi },
      zoon: { n: "n10", c: ["skreslone", "zoon-logikon", "animal-rationale", "przeklad", "rodzaj", "roznica"], cap: "W greckim i łacińskim słowie jest życie, a w polskim „zwierzęciu” go brak. Dlatego: istota żywa (rodzaj najbliższy) + rozumność (różnica gatunkowa).", fn: afwZoon },
      narzedzie: { n: "n12", c: ["oznaki", "narz-pozabiol", "wielofunkcyjne", "lancuch", "uklad"], cap: "Narzędzie zwierzęcia służy przetrwaniu, narzędzie człowieka wielu celom. Narzędzia wymagają społeczności, a ta języka. Każde narzędzie to części połączone dla jednego działania.", fn: afwNarzedzie },
      poznanie: { n: "n13", c: ["rozumowe", "racjonalny", "kontemplacyjne", "refleksyjne", "wniosek"], cap: "Wniosek wykładu: patrząc z zewnątrz, widzimy u człowieka trzy rodzaje poznania.", fn: afwPoznanie }
    });
  });

  /* ================= Metody pracy twórczej ================= */

  function mptOlowki() {
    var out = "";
    var pencil = function (y, cls, tipCls) {
      return R(16, y, 200, 26, cls) + '<polygon class="' + tipCls + '" points="216,' + y + " 250," + (y + 13) + " 216," + (y + 26) + '"/>' + R(6, y, 18, 26, "bx");
    };
    out += pencil(30, "bx-r", "tip-r");
    out += T(116, 22, "czerwony ołówek: wytyka błędy", "ts", "middle");
    out += T(290, 52, "✗ ✗", "huge-s tr");
    out += pencil(104, "bx-a", "tip-a");
    out += T(116, 96, "zielony ołówek: wzmacnia ZASOBY", "ts ta", "middle");
    out += T(290, 126, "★", "huge-s ta");
    return { w: 340, h: 148, body: out };
  }

  function mptOpor() {
    var out = "";
    out += '<rect class="water" x="0" y="70" width="340" height="190"/>';
    out += '<path class="ln wave" d="M0,70 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0"/>';
    out += '<polygon class="ice" points="140,70 170,22 205,70"/>';
    out += '<polygon class="ice" points="140,70 205,70 290,140 250,240 90,240 40,150"/>';
    out += T(170, 14, "„to jest bez sensu”", "tb");
    out += T(170, 116, "pod spodem:", "ts");
    out += Tc(166, 160, ["lęk przed oceną", "lęk przed odrzuceniem", "lęk przed trudnymi", "emocjami"], "tb ta");
    return { w: 340, h: 250, body: out };
  }

  function mptSublimacja() {
    var out = "";
    out += B(8, 30, 120, 66, "napięcie", ["złość, lęk,", "energia"], "bx-r");
    out += B(212, 30, 120, 66, "wytwór", ["glina, taniec,", "tekst piosenki"], "bx-a");
    out += A(128, 63, 212, 63, "ln-a");
    out += T(170, 54, "kierunek", "ts ta");
    out += T(170, 124, "nie wygaszamy, nadajemy kierunek", "ts");
    return { w: 340, h: 134, body: out };
  }

  function mptDziesiec() {
    var items = [
      ["spiral", "Proces", "akt tworzenia, nie efekt"], ["pencil", "Bezpieczeństwo", "zielony ołówek, prawo do odmowy"],
      ["hand", "Zmysły", "glina, muzyka, faktury"], ["redo", "Elastyczność", "scenariusz to punkt wyjścia"],
      ["moon", "Metafora", "smutny potwór w lesie"], ["target", "Rytuał", "krąg, iskierka, setting"],
      ["wall", "Opór", "przyjmij z empatią"], ["eye", "Perspektywa", "zagraj zepsutą zabawkę"],
      ["sun", "Sprawczość", "czarne słońce, LOC"], ["flame", "Sublimacja", "glina zamiast pięści"]
    ];
    var out = "", rowH = 48;
    items.forEach(function (it, i) {
      var y = 6 + i * rowH;
      out += R(8, y, 324, rowH - 6, "bx");
      out += '<circle class="acf" cx="28" cy="' + (y + 21) + '" r="12"/>' + T(28, y + 25.5, String(i + 1), "num");
      out += I(it[0], 48, y + 9, 24, "ta");
      out += T(84, y + 18, it[1], "tb", "start");
      out += T(84, y + 33, it[2], "ts", "start");
    });
    return { w: 340, h: 6 + 10 * rowH, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("mpt-w1", {
      dziesiec: { n: "intro", cap: "Mapa 10 zasad: każdy obrazek to jedna zasada. Te same symbole są na ścieżce lekcji.", fn: mptDziesiec },
      olowki: { n: "p2", c: ["zielony", "czerwony", "kierunek"], cap: "Czerwony ołówek szuka tego, co nie wyszło. Zielony zauważa i wzmacnia to, co ciekawe: zasoby.", fn: mptOlowki },
      opor: { n: "p7", c: ["opor"], cap: "Opór jak góra lodowa: na wierzchu „to jest bez sensu”, pod wodą lęk.", fn: mptOpor },
      sublimacja: { n: "p10", c: ["sublimacja", "kanalizacja"], cap: "Kanalizacja i sublimacja: trudnej energii nie tłumimy, tylko kierujemy ją w twórczy wytwór.", fn: mptSublimacja }
    });
  });

  /* ---------- MPT, wykład 2: integracja grupy ---------- */

  function mptwTuckman() {
    var rows = [
      ["Formowanie", "niepewność, poznawanie się, cele, role"], ["Szturmowanie", "konflikty i walka o władzę"],
      ["Normowanie", "zaufanie i wspólne zasady"], ["Wykonanie", "wysoka wydajność, współpraca"],
      ["Zamknięcie", "refleksja, celebracja, pożegnanie"]
    ];
    var out = "", rowH = 50;
    rows.forEach(function (r, i) {
      var y = 6 + i * rowH;
      out += R(8, y, 324, rowH - 8, i === 0 ? "bx-a" : "bx");
      out += '<circle class="acf" cx="28" cy="' + (y + 21) + '" r="12"/>' + T(28, y + 25.5, String(i + 1), "num");
      out += T(50, y + 18, r[0], "tb", "start");
      out += T(50, y + 34, r[1], "ts", "start");
    });
    out += T(322, 6 + 18, "zawsze", "ts ta", "end");
    var yb = 6 + 5 * rowH;
    out += R(8, yb, 324, 32, "bx-x") + T(170, yb + 20, "nie każda grupa przechodzi wszystkie fazy", "ts");
    return { w: 340, h: yb + 40, body: out };
  }

  function mptwEnergia() {
    var out = "";
    out += T(83, 14, "lęk w grupie", "ts tr") + T(257, 14, "po integracji", "ts ta");
    out += B(8, 24, 150, 58, "lęk przed", ["oceną, wyśmianiem,", "odrzuceniem"], "bx-r");
    out += A(83, 82, 83, 108);
    out += B(8, 110, 150, 58, "energia na", ["autoprezentację", "i obronę"], "bx-x");
    out += B(182, 24, 150, 58, "bezpieczeństwo", ["i psychologiczna", "wolność (Rogers)"], "bx-a");
    out += A(257, 82, 257, 108, "ln-a");
    out += B(182, 110, 150, 58, "energia na", ["eksplorację", "i kreację"], "bx-a");
    out += A(158, 139, 181, 139, "ln-a");
    out += T(170, 192, "integracja redukuje lęk i przestawia energię", "ts ta");
    return { w: 340, h: 200, body: out };
  }

  function mptwBariery() {
    var rows = [
      ["user", "Konformizm rówieśniczy", "„byle nie być innym”", "sl. 7"],
      ["exam", "Lęk przed oceną", "„jaka jest poprawna odpowiedź?”", "sl. 7"],
      ["lock", "Autocenzura", "„nie mów tego, wyśmieją cię”", "sl. 7"],
      ["moon", "Próżniactwo społeczne", "„ktoś inny coś wymyśli”", "sl. 8"],
      ["wall", "Blokowanie produkcji", "„zaraz zapomnę, co chciałem…”", "sl. 8"]
    ];
    var out = "", rowH = 50;
    rows.forEach(function (r, i) {
      var y = 6 + i * rowH;
      out += R(8, y, 324, rowH - 8, "bx");
      out += I(r[0], 20, y + 9, 24);
      out += T(56, y + 18, r[1], "tb", "start");
      out += T(56, y + 34, r[2], "ts", "start");
      out += T(322, y + 18, r[3], "ts", "end");
    });
    return { w: 340, h: 6 + 5 * rowH, body: out };
  }

  function mptwProdukcja() {
    var out = "";
    [48, 128, 208, 288].forEach(function (cx, i) {
      if (i === 0) out += B(cx - 38, 10, 76, 36, "mówię", "", "bx-a");
      else out += R(cx - 38, 10, 76, 36, "bx-x") + Tc(cx, 28, ["trzymam", "pomysł…"], "ts");
      out += L(cx, 46, cx, 56);
      out += I("user", cx - 15, 58, 30);
    });
    out += T(170, 112, "reszta czeka na swoją kolej", "ts");
    out += B(8, 122, 100, 54, "pamięć", ["robocza", "zapchana"], "bx") + A(108, 149, 120, 149);
    out += B(120, 122, 100, 54, "nie słucham", ["i nic nowego", "nie wymyślam"], "bx") + A(220, 149, 232, 149);
    out += B(232, 122, 100, 54, "pomysł", ["ulatuje"], "bx-r");
    out += B(60, 192, 220, 40, "zapisuj pomysły na bieżąco", "", "bx-a");
    return { w: 340, h: 240, body: out };
  }

  function mptwPiaskownica() {
    var out = T(170, 16, "bezpieczna piaskownica = kontrakt grupowy", "ts");
    out += R(8, 24, 324, 150, "bx-g");
    var cards = [["hand", "STOP", ["prawo", "do odmowy"]], ["x", ["zakaz", "krytyki"], ["też wobec", "siebie"]], ["spiral", ["docenianie", "procesu"], ["odwaga,", "nie wynik"]]];
    cards.forEach(function (c, i) {
      var x = 18 + i * 103, cx = x + 49;
      out += R(x, 38, 98, 124, "bx");
      out += I(c[0], cx - 14, 48, 28);
      out += T(cx, [].concat(c[1]).length > 1 ? 94 : 100, c[1], "tb");
      out += T(cx, 134, c[2], "ts");
    });
    out += T(170, 196, "✗ nie zmuszamy do przyjaźni", "ts tr");
    return { w: 340, h: 206, body: out };
  }

  function mptwCele() {
    var rows = [
      ["spark", "Płynność", "dużo pomysłów w krótkim czasie", "„do czego jeszcze służy spinacz?”"],
      ["redo", "Elastyczność", "zmiana kierunku, łamanie schematów", "„a gdyby bajka skończyła się inaczej?”"],
      ["heart", "Odporność emocjonalna", "błąd = informacja zwrotna", "prawo jazdy za 15. razem"]
    ];
    var out = "", rowH = 70;
    rows.forEach(function (r, i) {
      var y = 6 + i * rowH;
      out += R(8, y, 324, rowH - 8, "bx");
      out += I(r[0], 20, y + 17, 28);
      out += T(62, y + 20, r[1], "tb", "start");
      out += T(62, y + 36, r[2], "ts", "start");
      out += T(62, y + 52, r[3], "ts ta", "start");
    });
    return { w: 340, h: 6 + 3 * rowH, body: out };
  }

  function mptwPetla() {
    var out = "";
    out += B(100, 8, 140, 48, ["bezpieczeństwo", "/ integracja"], "", "bx-a");
    out += B(192, 92, 140, 48, ["mniej lęku", "przed oceną"], "", "bx");
    out += B(100, 176, 140, 48, ["myślenie", "twórcze"], "", "bx");
    out += B(8, 92, 140, 48, ["akceptacja", "odmienności"], "", "bx");
    out += A(240, 40, 266, 90, "ln-a") + A(266, 140, 240, 188, "ln-a") + A(100, 194, 74, 142, "ln-a") + A(74, 90, 100, 42, "ln-a");
    out += T(40, 70, ["wzmacnia", "integrację"], "ts ta");
    return { w: 340, h: 232, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("mpt-w2", {
      tuckman: { n: "s2", c: ["tuckman", "f-formowanie", "f-szturmowanie", "f-normowanie", "f-wykonanie", "f-zamkniecie", "nie-wszystkie"], cap: "Pięć faz według Tuckmana. Nie każda grupa przechodzi przez wszystkie, ale formowanie zachodzi zawsze.", fn: mptwTuckman },
      energia: { n: "s4", c: ["rogers", "blokery", "energia"], cap: "Lęk kieruje energię na autoprezentację i obronę. Bezpieczeństwo i wolność przestawiają ją na eksplorację i kreację.", fn: mptwEnergia },
      bariery: { n: "s6", c: ["konformizm", "ocenocentryzm", "autocenzura", "krytyk", "oryginalnosc"], cap: "Pięć barier ze slajdów 7 i 8 i to, co wtedy słychać w głowie uczestnika.", fn: mptwBariery },
      produkcja: { n: "s7", c: ["blokowanie", "produkcja"], cap: "Blokowanie produkcji: mówi jedna osoba, reszta trzyma pomysły w głowie i je gubi. Pomaga zapisywanie.", fn: mptwProdukcja },
      piaskownica: { n: "s8", c: ["piaskownica", "kontrakt", "stop", "zakaz", "proces-w2", "nie-przyjazn"], cap: "Kontrakt grupowy w trzech zasadach. Integracja to nie przymus przyjaźni.", fn: mptwPiaskownica },
      cele: { n: "s10", c: ["plynnosc", "elastycznosc", "odpornosc"], cap: "Trzy cele psychopedagogiki twórczości z przykładami z wykładu.", fn: mptwCele },
      petla: { n: "s10", c: ["petla", "odmiennosc"], cap: "Pętla ze slajdu 13: bezpieczeństwo zmniejsza lęk, to uruchamia twórczość, a akceptacja różnych pomysłów wzmacnia integrację.", fn: mptwPetla }
    });
  });

  /* ================= Ćwiczenia, dr Ozga: czytanka 1 (widzenie) ================= */

  function P(d, cls) {
    return '<path class="' + (cls || "ln") + '" d="' + d + '"/>';
  }
  function C(cx, cy, r, cls) {
    return '<circle class="' + (cls || "bx") + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
  }
  function Rs(x, y, w, h, cls, rx) {
    return '<rect class="' + (cls || "bx") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx == null ? 3 : rx) + '"/>';
  }

  function ozMuller() {
    var rows = [["Nerw wzrokowy", "„widzę światło”"], ["Nerw słuchowy", "„słyszę dźwięk”"], ["Nerw węchowy", "„czuję zapach”"]];
    var out = "";
    rows.forEach(function (r, i) {
      var y = 8 + i * 52;
      out += B(8, y, 116, 40, r[0], null, "bx");
      out += A(126, y + 20, 212, y + 20);
      out += I("pulse", 157, y + 4, 24);
      out += B(216, y, 116, 40, r[1], null, i === 0 ? "bx-a" : "bx");
    });
    out += T(170, 174, "zawsze te same impulsy (potencjały czynnościowe),", "ts");
    out += T(170, 188, "o wrażeniu decyduje to, KTÓRY nerw jest aktywny", "ts ta");
    return { w: 340, h: 196, body: out };
  }

  function ozRzeczy() {
    var out = "";
    out += '<circle class="bx-a" cx="118" cy="98" r="88" style="fill-opacity:.55"/>';
    out += '<circle class="bx-g" cx="222" cy="98" r="88" style="fill-opacity:.55"/>';
    out += T(78, 62, "RZECZY", "tb ta");
    out += T(78, 84, ["kształt", "barwa"], "t");
    out += T(78, 128, "CO to jest?", "ts");
    out += T(262, 62, "RELACJE", "tb");
    out += T(262, 84, ["położenie", "ruch"], "t");
    out += T(262, 128, "GDZIE i JAK?", "ts");
    out += T(170, 84, ["szybki", "ruch:", "kontury", "i barwy", "się", "zacierają"], "tx");
    return { w: 340, h: 192, body: out };
  }

  function ozKreacja() {
    var out = "", cx = [44, 128, 212, 296], names = ["kształt", "barwa", "przestrzeń", "ruch"];
    out += B(90, 6, 160, 34, "Obraz na siatkówce", null, "bx");
    cx.forEach(function (x, i) {
      out += A(170, 40, x, 68);
    });
    out += Rs(64, 47, 212, 16, "lbl-bg", 8) + T(170, 59, "1. dekompozycja: każda cecha osobno", "ts ta");
    cx.forEach(function (x, i) {
      out += B(x - 40, 68, 80, 34, names[i], null, "bx-a");
      out += A(x, 102, 135, 146);
    });
    out += B(40, 146, 190, 40, "2. kompozycja", "składanie wyników w całość", "bx-a");
    out += B(246, 146, 86, 40, "pamięć", "wizualna", "bx-g");
    out += A(246, 166, 232, 166, "ln-g");
    out += A(135, 186, 170, 210);
    out += B(60, 210, 220, 44, "Doświadczenie widzenia", "wytworzone, a nie odtworzone", "bx-g");
    return { w: 340, h: 262, body: out };
  }

  function ozOko() {
    var out = "", cx = 210, cy = 105, r = 78;
    function pt(a, rr) { var t = a * Math.PI / 180; return [r1(cx + (rr || r) * Math.cos(t)), r1(cy + (rr || r) * Math.sin(t))]; }
    /* gałka, nerw, rogówka */
    out += P("M268 143 L332 166 L326 184 L262 158 Z", "bx-g");
    out += C(cx, cy, r, "bx");
    /* przedmiot i promienie przez środek soczewki */
    out += A(22, 132, 22, 76, "ln-a");
    out += T(22, 150, "przedmiot", "ts");
    out += L(22, 78, 280, 129, "ln-d ln-a") + L(22, 132, 280, 81, "ln-d ln-a");
    out += P("M146 62 Q108 105 146 148", "ln");
    /* siatkówka (tylna ściana) */
    var a1 = pt(-62, r - 4), a2 = pt(30, r - 4);
    out += P("M" + a1[0] + " " + a1[1] + " A" + (r - 4) + " " + (r - 4) + " 0 0 1 " + a2[0] + " " + a2[1], "st-a");
    /* tęczówka i soczewka */
    out += L(150, 70, 150, 93, "st-b") + L(150, 117, 150, 140, "st-b");
    out += '<ellipse class="bx-b" cx="162" cy="105" rx="9" ry="24"/>';
    /* obraz odwrócony na siatkówce */
    out += A(278, 86, 278, 126, "ln-a");
    /* plamka ślepa: wyjście nerwu */
    var bs = pt(35, r - 2);
    out += C(bs[0], bs[1], 4, "fl-g");
    /* podpisy */
    out += L(124, 36, 134, 70) + T(124, 30, "rogówka", "ts");
    out += L(178, 36, 166, 80) + T(182, 30, "soczewka", "ts");
    out += L(262, 22, 252, 38) + T(270, 18, "siatkówka", "ts ta");
    out += L(150, 152, 150, 140) + T(150, 166, "tęczówka", "ts");
    out += T(150, 179, "(otwór: źrenica)", "tx");
    out += T(298, 110, "dołek", "tx", "start");
    out += T(262, 102, "obraz", "tx", "end");
    out += L(222, 187, 262, 154) + T(212, 198, "plamka ślepa", "ts");
    out += L(318, 186, 316, 178) + T(338, 198, "nerw wzrokowy", "tx", "end");
    out += L(300, 64, 284, 73) + T(338, 60, "twardówka", "tx", "end");
    return { w: 340, h: 206, body: out };
  }

  function ozAkomodacja() {
    var out = "";
    function eye(cy, thick, label, sub) {
      out += C(250, cy, 40, "bx");
      var a1 = [250 + 37 * Math.cos(-1), cy + 37 * Math.sin(-1)], a2 = [250 + 37 * Math.cos(1), cy + 37 * Math.sin(1)];
      out += P("M" + r1(a1[0]) + " " + r1(a1[1]) + " A37 37 0 0 1 " + r1(a2[0]) + " " + r1(a2[1]), "st-a");
      out += '<ellipse class="bx-b" cx="222" cy="' + cy + '" rx="' + thick + '" ry="22"/>';
      out += T(338, cy - 2, label, "ts", "end");
    }
    /* daleki przedmiot: promienie prawie równoległe */
    eye(50, 4, "cieńsza", "");
    out += T(12, 22, "daleki przedmiot", "ts", "start");
    out += L(12, 36, 222, 36, "ln-d ln-a") + L(12, 64, 222, 64, "ln-d ln-a");
    out += L(222, 36, 285, 50, "ln-a") + L(222, 64, 285, 50, "ln-a");
    /* bliski przedmiot: promienie rozbieżne */
    eye(150, 11, "grubsza", "");
    out += C(110, 150, 4, "obj-a");
    out += T(110, 134, "bliski przedmiot", "ts");
    out += L(110, 150, 222, 136, "ln-d ln-a") + L(110, 150, 222, 164, "ln-d ln-a");
    out += L(222, 136, 285, 150, "ln-a") + L(222, 164, 285, 150, "ln-a");
    out += T(222, 102, "soczewka", "ts");
    out += T(170, 204, "blisko: soczewka grubsza · daleko: cieńsza", "ts ta");
    return { w: 340, h: 212, body: out };
  }

  function ozWarstwy() {
    var out = "", xs = [64, 88, 112, 136, 160, 184], y0 = 18;
    out += T(36, 10, "nerw wzrokowy → do mózgu", "tx ta", "start");
    out += T(336, 10, "tył oka", "tx", "end");
    xs.forEach(function (x, i) {
      if (i % 2) out += P("M" + (x - 6) + " " + (y0 + 28) + " L" + x + " " + (y0 + 2) + " L" + (x + 6) + " " + (y0 + 28) + " Z", "bx-a");
      else out += Rs(x - 5, y0, 10, 28, "bx-b", 4);
    });
    out += T(212, y0 + 18, "receptory", "ts", "start");
    out += P("M56 " + (y0 + 42) + " Q124 " + (y0 + 34) + " 192 " + (y0 + 42), "st-g");
    out += T(212, y0 + 44, "horyzontalna", "ts", "start");
    [76, 124, 172].forEach(function (x) {
      out += L(x, y0 + 28, x, y0 + 60) + C(x, y0 + 66, 6, "bx") + L(x, y0 + 72, x, y0 + 100);
    });
    out += T(212, y0 + 70, "dwubiegunowe", "ts", "start");
    out += P("M68 " + (y0 + 88) + " L180 " + (y0 + 88), "st-b ln-d");
    out += T(212, y0 + 92, "amakrynowa", "ts", "start");
    [76, 124, 172].forEach(function (x) {
      out += C(x, y0 + 110, 9, "obj-a");
    });
    out += T(212, y0 + 114, "zwojowe", "ts", "start");
    /* aksony biegną do jednego miejsca i przebijają siatkówkę: plamka ślepa */
    out += P("M76 " + (y0 + 119) + " Q72 " + (y0 + 132) + " 42 " + (y0 + 132) + " M124 " + (y0 + 119) + " Q118 " + (y0 + 138) + " 42 " + (y0 + 136) +
      " M172 " + (y0 + 119) + " Q166 " + (y0 + 144) + " 42 " + (y0 + 140), "st-a");
    out += '<path class="st-a" style="stroke-width:5" d="M40 ' + (y0 + 142) + " L40 " + (y0 - 2) + '"/>';
    /* sygnał w dół, światło w górę */
    out += A(198, y0 + 4, 198, y0 + 104, "ln-a");
    out += A(16, y0 + 168, 16, y0 + 4, "ln-g");
    out += T(170, y0 + 162, "środek oka (stąd wpada światło)", "tx");
    out += T(8, y0 + 186, "złota strzałka: światło mija wszystkie warstwy", "tx", "start");
    out += T(8, y0 + 200, "pomarańczowa: sygnał wraca do komórek zwojowych", "tx", "start");
    return { w: 340, h: y0 + 208, body: out };
  }

  function ozPlamka() {
    var out = Rs(0, 0, 340, 160, "fl-paper", 10);
    out += C(58, 44, 13, "fl-black");
    out += P("M290 30 L290 58 M276 44 L304 44", "st-black");
    out += P("M14 104 L48 104 M68 104 L126 104", "st-black");
    out += P("M290 90 L290 118 M276 104 L304 104", "st-black");
    out += '<text class="tx-black" x="170" y="136" text-anchor="middle">zamknij prawe oko, lewym patrz na krzyżyk</text>';
    out += '<text class="tx-black" x="170" y="150" text-anchor="middle">i powoli przybliżaj albo oddalaj ekran</text>';
    return { w: 340, h: 160, body: out };
  }

  function ozReceptory() {
    var out = "";
    out += Rs(28, 14, 22, 120, "bx-b", 9);
    for (var y = 22; y < 68; y += 7) out += L(31, y, 47, y);
    out += T(60, 22, "PRĘCIK", "tb", "start");
    out += T(60, 42, ["kształt walca", "słabe światło", "bez barw (szarości)", "obwód siatkówki", "ok. 20 × więcej"], "ts", "start");
    out += P("M200 134 L200 70 Q200 40 211 14 Q222 40 222 70 L222 134 Z", "bx-a");
    for (var y2 = 30; y2 < 70; y2 += 7) out += L(205, y2, 217, y2);
    out += T(232, 22, "CZOPEK", "tb ta", "start");
    out += T(232, 42, ["kształt stożka", "jasne światło", "barwy i szczegóły", "dołek środkowy", "ok. 4,6–6 mln"], "ts", "start");
    return { w: 340, h: 142, body: out };
  }

  function ozSwiatlo() {
    var out = "", xs = [32, 98, 170, 240, 308];
    var lab = [["noc bez", "księżyca"], ["pełnia"], ["zmierzch,", "świt"], ["biuro,", "sklep"], ["słońce"]];
    out += A(14, 58, 330, 58);
    xs.forEach(function (x, i) {
      out += L(x, 52, x, 64);
      out += I(i < 2 ? "moon" : "sun", x - 9, 4, 18);
      out += T(x, 34, lab[i], "tx");
    });
    out += T(330, 76, "jaśniej →", "tx", "end");
    out += B(14, 84, 120, 30, "skotopowe", null, "bx-b");
    out += B(96, 120, 140, 30, "mezopowe", null, "bx-g");
    out += B(200, 156, 128, 30, "fotopowe", null, "bx-a");
    out += T(140, 103, "pręciki", "ts", "start");
    out += T(90, 132, ["oba,", "żaden na 100%"], "tx", "end");
    out += T(194, 175, "czopki", "ts", "end");
    return { w: 340, h: 194, body: out };
  }

  function ozGestosc() {
    var out = "", X = function (d) { return r1(182 + d * 2.3); }, Y = function (k) { return r1(170 - k * 0.68); };
    /* osie i siatka */
    out += L(40, 170, 330, 170) + L(40, 30, 40, 170);
    [50, 100, 150, 200].forEach(function (k) {
      out += L(36, Y(k), 40, Y(k)) + T(34, Y(k) + 4, String(k), "tx", "end");
    });
    out += T(44, 22, "tys. receptorów na mm²", "tx", "start");
    [-60, -20, 0, 20, 60].forEach(function (d) {
      out += L(X(d), 170, X(d), 174) + T(X(d), 186, (d > 0 ? "+" : "") + d + "°", "tx");
    });
    out += T(46, 200, "← strona skroniowa", "tx", "start");
    out += T(330, 200, "strona nosowa →", "tx", "end");
    /* plamka ślepa */
    out += '<rect class="bx-x" x="' + X(13) + '" y="30" width="' + r1(X(17) - X(13)) + '" height="140" rx="2"/>';
    out += T(X(15), 26, "plamka ślepa", "tx");
    /* pręciki */
    var rl = [[-60, 75], [-50, 96], [-40, 120], [-30, 140], [-20, 150], [-12, 128], [-6, 70], [-2, 14], [0, 0], [2, 14], [6, 70], [10, 115], [13, 132], [13, 0]];
    var rr = [[17, 0], [17, 146], [20, 150], [30, 140], [40, 120], [50, 96], [60, 75]];
    function line(pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + X(p[0]) + " " + Y(p[1]); }).join(" "); }
    out += P(line(rl), "st-b") + P(line(rr), "st-b");
    /* czopki */
    var cl = [[-60, 6], [-10, 8], [-4, 30], [-1.5, 140], [0, 200], [1.5, 140], [4, 30], [10, 8], [13, 7], [13, 0]];
    var cr = [[17, 0], [17, 7], [60, 6]];
    out += P(line(cl), "st-a") + P(line(cr), "st-a");
    out += T(X(0) - 8, Y(186), "czopki", "ts ta", "end");
    out += T(X(-20), Y(150) - 8, "pręciki", "ts", "middle");
    out += T(X(0), 200, "dołek", "tx ta");
    return { w: 340, h: 206, body: out };
  }

  function ozZbieznosc() {
    var out = "";
    /* dołek: 3 czopki, każdy z własną drogą */
    out += T(85, 14, "DOŁEK", "tb ta");
    [55, 85, 115].forEach(function (x) {
      out += P("M" + (x - 7) + " 50 L" + x + " 22 L" + (x + 7) + " 50 Z", "bx-a");
      out += L(x, 50, x, 78) + C(x, 84, 6, "bx") + L(x, 90, x, 112) + C(x, 120, 8, "obj-a") + A(x, 128, x, 156, "ln-a");
    });
    out += T(85, 174, "1 czopek → 1 komórka", "ts");
    out += T(85, 188, "ostro, ale trzeba światła", "ts ta");
    /* obwód: wiele pręcików na jedną komórkę */
    out += T(255, 14, "OBWÓD", "tb");
    [200, 222, 244, 266, 288, 310].forEach(function (x) {
      out += Rs(x - 5, 22, 10, 28, "bx-b", 4) + L(x, 50, 255, 78);
    });
    out += C(255, 84, 6, "bx") + L(255, 90, 255, 112) + C(255, 120, 8, "obj") + A(255, 128, 255, 156);
    out += T(255, 174, "wiele pręcików → 1 komórka", "ts");
    out += T(255, 188, "czule, ale bez szczegółów", "ts");
    out += L(170, 12, 170, 192, "ln-d");
    return { w: 340, h: 196, body: out };
  }

  function ozDroga() {
    var out = "";
    out += C(95, 28, 20, "bx") + C(95, 28, 7, "bx-b");
    out += C(245, 28, 20, "bx") + C(245, 28, 7, "bx-b");
    out += T(68, 32, "lewe oko", "ts", "end");
    out += T(272, 32, "prawe oko", "ts", "start");
    /* włókna lewego oka (akcent) i prawego (złote) */
    out += P("M88 47 L150 98 L104 146", "st-a") + P("M102 47 L170 100 L236 146", "st-a");
    out += P("M252 47 L190 98 L236 146", "st-g") + P("M238 47 L170 100 L104 146", "st-g");
    out += T(4, 56, ["nerw", "wzrokowy"], "tx", "start");
    out += L(76, 96, 142, 99) + T(4, 92, ["skrzyżowanie", "wzrokowe"], "tx", "start");
    out += L(56, 132, 122, 126) + T(4, 130, ["trakt", "wzrokowy"], "tx", "start");
    out += B(64, 146, 80, 32, "LGN", "wzgórze", "bx");
    out += B(196, 146, 80, 32, "LGN", "wzgórze", "bx");
    /* wzgórki górne */
    out += A(220, 129, 276, 124, "", true);
    out += B(278, 106, 60, 36, "wzgórki", "górne", "bx-x");
    /* promienistość i kora */
    [60, 82, 104, 126, 148].forEach(function (x) { out += L(104, 178, x, 214); });
    [192, 214, 236, 258, 280].forEach(function (x) { out += L(236, 178, x, 214); });
    out += T(4, 186, ["promienistość", "wzrokowa"], "tx", "start");
    out += B(44, 214, 120, 34, "kora wzrokowa", "płat potyliczny", "bx-a");
    out += B(176, 214, 120, 34, "kora wzrokowa", "płat potyliczny", "bx-a");
    return { w: 340, h: 254, body: out };
  }

  function ozPole() {
    var out = "";
    /* od punktu do obwarzanka */
    out += C(40, 34, 3, "obj");
    out += T(40, 60, ["receptor:", "punkt"], "tx");
    out += A(62, 34, 104, 34);
    out += C(140, 34, 22, "bx-r") + C(140, 34, 9, "bx-a");
    out += T(140, 74, ["komórka zwojowa:", "obwarzanek"], "tx");
    out += A(176, 34, 218, 34);
    out += C(270, 34, 34, "bx-x");
    out += T(270, 84, ["dalej w mózgu:", "coraz większe pola"], "tx");
    /* dwa typy */
    out += C(90, 150, 46, "bx-r") + C(90, 150, 19, "bx-a");
    out += T(90, 158, "+", "huge-s ta") + T(90, 124, "−", "huge-s tr") + T(90, 192, "−", "huge-s tr");
    out += C(250, 150, 46, "bx-a") + C(250, 150, 19, "bx-r");
    out += T(250, 158, "−", "huge-s tr") + T(250, 124, "+", "huge-s ta") + T(250, 192, "+", "huge-s ta");
    out += T(90, 214, ["światło w centrum pobudza,", "w otoczce hamuje"], "tx");
    out += T(250, 214, "albo odwrotnie", "tx");
    return { w: 340, h: 236, body: out };
  }

  function ozZelatyna() {
    var out = "";
    out += T(12, 16, "jeden klocek", "ts", "start");
    out += P("M14 50 L128 50 Q140 40 150 60 L190 60 Q200 40 212 50 L326 50 L326 86 L14 86 Z", "bx-a");
    out += Rs(150, 28, 40, 32, "bx-g");
    out += A(96, 102, 166, 62) + T(14, 112, ["zagłębienie", "= pobudzenie"], "ts", "start");
    out += A(262, 102, 206, 47) + T(326, 112, ["wybrzuszenie", "= hamowanie sąsiadów"], "ts", "end");
    out += T(12, 150, "rząd klocków", "ts", "start");
    out += P("M14 172 L76 172 Q84 162 90 186 L130 186 L130 180 L250 180 L250 186 L290 186 Q296 162 304 172 L326 172 L326 208 L14 208 Z", "bx-a");
    [[90, 186], [130, 180], [170, 180], [210, 180], [250, 186]].forEach(function (b) {
      out += Rs(b[0], b[1] - 32, 40, 32, "bx-g");
    });
    out += T(170, 228, "skrajne toną głębiej = brzeg najmocniej pobudzony", "ts ta");
    return { w: 340, h: 236, body: out };
  }

  function ozHermann() {
    var out = Rs(0, 0, 340, 232, "fl-paper", 10), s = 46, g = 12, x0 = 25, y0 = 12;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) out += Rs(x0 + c * (s + g), y0 + r * (s + g), s, s, "fl-black", 0);
    return { w: 340, h: 232, body: out };
  }

  function ozZwojowe() {
    var out = "", cols = [[60, "karłowate", "ok. 80%", ["szczegóły,", "czerwony–zielony"], 5, 6, 10, "obj-a"],
      [170, "pyłkowe", "ok. 10%", ["niebieski–żółty"], 3, 9, 18, "fl-b"],
      [280, "parasolowe", "ok. 10%", ["kontrast, ruch,", "2 × szybciej"], 9, 14, 30, "fl-g"]];
    cols.forEach(function (c) {
      var x = c[0], y = 52;
      for (var i = 0; i < c[5]; i++) {
        var a = (i / c[5]) * Math.PI * 2 - Math.PI / 2, L1 = c[6] * (0.7 + 0.3 * ((i * 7) % 3) / 2);
        out += L(x, y, r1(x + Math.cos(a) * (c[4] + L1)), r1(y + Math.sin(a) * (c[4] + L1)));
      }
      out += C(x, y, c[4], c[7]);
      out += T(x, 104, c[1], "tb");
      out += T(x, 120, c[2], "ts");
      out += T(x, 136, c[3], "tx");
    });
    out += Rs(20, 166, 240, 16, "obj-a", 0) + Rs(260, 166, 30, 16, "fl-b", 0) + Rs(290, 166, 30, 16, "fl-g", 0);
    out += T(140, 196, "małe: ok. 90% włókien nerwu wzrokowego", "tx");
    return { w: 340, h: 204, body: out };
  }

  function ozSpecjalizacje() {
    var rows = [["długość fali", "barwa"], ["kontrast jasności", "krawędzie, kształt"], ["zmiana w czasie", "ruch"], ["rozdzielczość", "ostrość"]];
    var out = T(80, 12, "komórki zwojowe badają…", "tx") + T(258, 12, "…więc widzimy", "tx");
    rows.forEach(function (r, i) {
      var y = 20 + i * 44;
      out += B(8, y, 144, 34, r[0], null, "bx");
      out += A(156, y + 17, 182, y + 17, "ln-a");
      out += B(186, y, 146, 34, r[1], null, "bx-a");
    });
    return { w: 340, h: 198, body: out };
  }

  function ozWidmo() {
    var out = '<defs><linearGradient id="oz-widmo-g" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="#7a3bd1"/><stop offset=".2" stop-color="#2f5fe0"/><stop offset=".42" stop-color="#1f9a55"/>' +
      '<stop offset=".62" stop-color="#e3c21a"/><stop offset=".8" stop-color="#ef7d1a"/><stop offset="1" stop-color="#d4282a"/></linearGradient></defs>';
    out += '<rect x="20" y="30" width="300" height="34" rx="8" fill="url(#oz-widmo-g)"/>';
    out += T(20, 20, "krótkie fale", "tx", "start") + T(320, 20, "długie fale", "tx", "end");
    out += T(20, 82, "fiolet", "ts", "start") + T(320, 82, "czerwień", "ts", "end");
    out += T(20, 98, "ok. 350–400 nm", "tx", "start") + T(320, 98, "ok. 700 nm", "tx", "end");
    out += T(170, 120, "po drodze: niebieski, zielony, żółty, pomarańczowy", "tx");
    return { w: 340, h: 128, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("oz-c1", {
      muller: { n: "s1", c: ["muller"], cap: "Każdy nerw przesyła te same impulsy. Mózg wie, czy to światło, czy dźwięk, po tym, który nerw je przyniósł (prawo specyficznych energii nerwowych, Müller 1838).", fn: ozMuller },
      rzeczy: { n: "s2", c: ["kat-rzeczy", "kat-relacji", "na-styku", "cechy-sceny"], cap: "Cztery cechy sceny w dwóch kategoriach. Kategorie się zazębiają: przy bardzo szybkim ruchu kształt i barwa się zacierają.", fn: ozRzeczy },
      kreacja: { n: "s3", c: ["dekompozycja", "kompozycja", "akt-kreacji", "cztery-sciezki"], cap: "Widzenie według Francuza: obraz z siatkówki rozbity na cechy (dekompozycja), złożony z pomocą pamięci (kompozycja). Wynik jest wytworem mózgu.", fn: ozKreacja },
      oko: { n: "s4", c: ["rogowka", "zrenica", "soczewka", "siatkowka", "odwrocony", "twardowka"], cap: "Przekrój oka. Promienie z przedmiotu krzyżują się w soczewce, więc obraz na siatkówce jest odwrócony. W miejscu wyjścia nerwu (złoty) jest plamka ślepa.", fn: ozOko },
      akomodacja: { n: "s4", c: ["akomodacja"], cap: "Akomodacja: żeby ostro widzieć coś blisko, soczewka grubnieje; przy dalekim przedmiocie robi się cieńsza.", fn: ozAkomodacja },
      warstwy: { n: "s5", c: ["na-opak", "dwubiegunowe", "zwojowe", "horyzontalne", "amakrynowe"], cap: "Siatkówka na opak: receptory są z tyłu, więc światło (złota strzałka) mija wszystkie warstwy, a sygnał (pomarańczowa strzałka) wraca do komórek zwojowych, których aksony tworzą nerw wzrokowy.", fn: ozWarstwy },
      plamka: { n: "s5", c: ["plamka-slepa", "nic-nie-czern", "dwoje-oczu"], cap: "Test plamki ślepej. Zamknij prawe oko, lewym patrz na górny krzyżyk i powoli przybliżaj ekran: w pewnej odległości kropka zniknie. Potem patrz na dolny krzyżyk: przerwa w linii się „zaklei”.", fn: ozPlamka },
      receptory: { n: "s6", c: ["precik", "czopek"], cap: "Dwa rodzaje fotoreceptorów: pręciki do nocy, czopki do dnia i kolorów.", fn: ozReceptory },
      swiatlo: { n: "s6", c: ["fotopowe", "skotopowe", "mezopowe"], cap: "Trzy rodzaje widzenia na skali jasności (według rycin u Francuza). O zmierzchu pracują oba systemy, ale żaden w pełni.", fn: ozSwiatlo },
      gestosc: { n: "s7", c: ["dolek", "plamka-zolta", "katem-oka"], cap: "Gęstość receptorów w siatkówce (według ryciny 14 u Francuza). Czopki: wąski szczyt w dołku. Pręciki: zero w dołku, najwięcej ok. 20° od niego. W plamce ślepej nie ma żadnych.", fn: ozGestosc },
      zbieznosc: { n: "s7", c: ["zbieznosc", "ostrosc-czulosc"], cap: "W dołku każdy czopek ma własną drogę do mózgu (ostrość). Na obwodzie wiele pręcików zbiega się na jedną komórkę: słabe światło się sumuje (czułość), ale szczegóły giną.", fn: ozZbieznosc },
      droga: { n: "s8", c: ["nerw-wzrokowy", "skrzyzowanie", "trakt", "lgn", "promienistosc", "v1", "wzgorki"], cap: "Droga wzrokowa (widok z góry). Włókna lewego oka pomarańczowe, prawego złote. Na skrzyżowaniu połowa włókien z każdego oka przechodzi na drugą stronę.", fn: ozDroga },
      pole: { n: "s9", c: ["pole-recepcyjne", "obwarzanek", "mapowanie", "pole-widzenia"], cap: "Pola recepcyjne rosną wzdłuż szlaku. Komórka zwojowa ma pole centrum–otoczka: światło w środku działa odwrotnie niż w pierścieniu dookoła.", fn: ozPole },
      zelatyna: { n: "s10", c: ["zelatyna", "krawedz", "hamowanie-oboczne"], cap: "Analogia Kalata (rys. 6.19): klocek wciska żelatynę, a obok ją wybrzusza. Skrajne klocki rzędu toną głębiej, tak jak najmocniej pobudzone są komórki na brzegu jasnego pola.", fn: ozZelatyna },
      hermann: { n: "s10", cap: "Patrz na jeden kwadrat: na skrzyżowaniach białych pasków obok pojawiają się szare plamki. Skrzyżowanie ma jasne sąsiedztwo z czterech stron, więc jest silniej hamowane.", fn: ozHermann },
      zwojowe: { n: "s11", c: ["karlowate", "parasolowe", "pylkowe"], cap: "Trzy rodzaje komórek zwojowych (Francuz): im większa komórka i jej rozgałęzienia, tym większy obszar siatkówki obejmuje. Pasek na dole to udział we włóknach nerwu wzrokowego.", fn: ozZwojowe },
      specjalizacje: { n: "s11", c: ["cztery-spec", "uszkodzenie"], cap: "Cztery specjalizacje komórek zwojowych i to, co z nich „widzimy”.", fn: ozSpecjalizacje },
      widmo: { n: "s12", c: ["dlugosc-fali"], cap: "Długość fali a barwa: od fioletu (najkrótsze) do czerwieni (najdłuższe).", fn: ozWidmo }
    });
  });

  /* ---------- Ćwiczenia: mgr N. Wójcicka ---------- */

  function wjMapa() {
    var out = "";
    out += R(8, 6, 324, 30, "bx-x") + T(170, 25, "nad całością: metodologia badań", "tb");
    var q = [
      [8, 44, "Procesy psychiczne", ["uczenie się, poznanie,", "spostrzeganie,", "emocje i motywacja"]],
      [182, 44, "Rozwój i osobowość", ["rozwój, osobowość,", "rozwój moralny"]],
      [8, 172, "Zdrowie i pomoc", ["zdrowie psychiczne,", "psychopatologia,", "psychoterapia"]],
      [182, 172, "Relacje i kultura", ["psychologia", "społeczna", "i kulturowa"]]
    ];
    q.forEach(function (b) { out += B(b[0], b[1], 150, 82, b[2], b[3]); });
    out += R(70, 130, 200, 38, "bx-a") + Tc(170, 149, "funkcjonowanie człowieka", "tb");
    out += R(8, 262, 324, 30, "bx-g") + T(170, 281, "pod całością: etyka psychologa", "tb");
    return { w: 340, h: 298, body: out };
  }

  function wjZmienne() {
    var out = "";
    out += T(170, 14, "operacjonalizacja: pojęcie → mierzalny wskaźnik", "ts ta");
    out += B(8, 24, 140, 70, "niezależna", ["badacz ją zmienia", "(np. rodzaj modela)"], "bx-a");
    out += A(150, 59, 190, 59, "ln-a");
    out += B(192, 24, 140, 70, "zależna", ["badacz ją mierzy", "(np. liczba aktów", "agresji)"], "bx");
    out += A(170, 136, 170, 66, "", true);
    out += B(60, 138, 220, 46, "zmienne zewnętrzne", "wszystko inne, co się zmienia", "bx-x");
    out += L(120, 184, 90, 204) + L(220, 184, 250, 204);
    out += B(8, 204, 158, 64, "kontrolne", ["trzymane na stałym", "poziomie lub", "monitorowane"], "bx-g");
    out += B(174, 204, 158, 64, "zakłócające (szum)", ["działają na obie", "zmienne i psują", "wynik"], "bx-r");
    return { w: 340, h: 276, body: out };
  }

  function wjPawlow() {
    var rows = [
      ["przed", "pokarm (UCS)", "ślina (UCR)", "", "bodziec neutralny: tylko „co to?”"],
      ["uczenie", "metronom + pokarm", "ślina", "bx-x", "wiele razy; metronom przed pokarmem"],
      ["po", "metronom (CS)", "ślina (CR)", "bx-a", "sam bodziec warunkowy wystarcza"]
    ];
    var out = "", rowH = 78;
    rows.forEach(function (r, i) {
      var y = 6 + i * rowH;
      out += T(8, y + 12, r[0], "ts ta", "start");
      out += B(8, y + 18, 176, 38, r[1], null, r[3] || "bx");
      out += A(186, y + 37, 204, y + 37, i === 2 ? "ln-a" : "");
      out += B(206, y + 18, 126, 38, r[2], null, r[3] || "bx");
      out += T(170, y + 70, r[4], "ts");
    });
    return { w: 340, h: 6 + 3 * rowH, body: out };
  }

  function wjPlusMinus() {
    var out = "";
    out += T(130, 16, "dodanie (+)", "tb") + T(262, 16, "odebranie (−)", "tb");
    out += Tc(30, 72, ["częściej"], "ts ta") + Tc(30, 162, ["rzadziej"], "ts tr");
    out += B(64, 26, 132, 86, "wzmocnienie +", ["pochwała za", "oddanie pracy"], "bx-a");
    out += B(200, 26, 132, 86, "wzmocnienie −", ["zapinasz pas,", "pisk ustaje"], "bx-a");
    out += B(64, 118, 132, 86, "kara +", ["upomnienie,", "mandat"], "bx-r");
    out += B(200, 118, 132, 86, "kara −", ["utrata punktów,", "czatu, telefonu"], "bx-r");
    out += T(170, 224, "„negatywne” = coś znika, nie „złe”", "ts");
    out += T(170, 238, "o nazwie decyduje efekt: częściej czy rzadziej", "ts");
    return { w: 340, h: 246, body: out };
  }

  function wjBobo() {
    var groups = [
      ["chłopcy: wszystkie akty agresji", [["model męski", 104, "bx-a"], ["model kobiecy", 48.4, "bx"]]],
      ["naśladowana agresja fizyczna (średnio)", [["chłopcy", 38.2, "bx-a"], ["dziewczynki", 12.7, "bx"]]]
    ];
    var out = "", y = 6, max = 110;
    groups.forEach(function (g) {
      out += T(8, y + 12, g[0], "tb", "start");
      y += 20;
      g[1].forEach(function (b) {
        var w = (b[1] / max) * 170;
        out += T(8, y + 14, b[0], "ts", "start");
        out += R(118, y, r1(w), 20, b[2]);
        out += T(r1(124 + w), y + 14, String(b[1]).replace(".", ","), "tb", "start");
        y += 26;
      });
      y += 10;
    });
    out += T(170, y + 6, "model męski działał silniej, zwłaszcza na chłopców", "ts ta");
    return { w: 340, h: y + 14, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("wj-z1", {
      mapa: { n: "s2", c: ["mapa", "procesy", "rozwoj", "zdrowie", "relacje", "etyka"], cap: "Mapa przedmiotu: w środku funkcjonowanie człowieka, wokół cztery obszary kolejnych zajęć. Nad całością metodologia, pod całością etyka psychologa.", fn: wjMapa },
      zmienne: { n: "s5", c: ["zalezna", "niezalezna", "operacjonalizacja", "zewnetrzne", "kontrolne", "zaklocajace"], cap: "Badacz zmienia zmienną niezależną i mierzy zależną. Zmienne zewnętrzne mogą wpłynąć na ten związek, więc trzeba je kontrolować. Przykład: badanie lalki Bobo.", fn: wjZmienne }
    });
    W.addFigs("wj-z2", {
      pawlow: { n: "s2", c: ["w-klasyczne", "ucs", "ucr", "cs", "cr", "ns"], cap: "Warunkowanie klasyczne w trzech krokach. Ta sama ślina jest raz reakcją bezwarunkową, raz warunkową: różni się tym, co ją wywołuje.", fn: wjPawlow },
      plusminus: { n: "s5", c: ["wzmocnienie", "kara", "wzm-poz", "wzm-neg", "kara-poz", "kara-neg"], cap: "Dwa pytania: czy zachowanie ma być częstsze (wzmocnienie), czy rzadsze (kara)? Czy coś dodajemy (+), czy odbieramy (−)?", fn: wjPlusMinus },
      bobo: { n: "s8", c: ["wyniki-bobo", "bobo"], cap: "Wyniki badania z lalką Bobo (Bandura, Ross, Ross, 1961) w liczbach podanych przez Hocka.", fn: wjBobo }
    });
  });

  function wjModel() {
    var out = "";
    out += B(8, 6, 160, 34, "wejście (bodźce)", null);
    out += A(88, 40, 88, 60);
    out += B(8, 62, 160, 34, "rejestr sensoryczny", null);
    out += A(170, 79, 200, 79, "", true) + T(206, 83, "utrata informacji", "ts tr", "start");
    out += A(88, 96, 88, 124, "ln-a") + T(96, 114, "uwaga", "ts ta", "start");
    out += B(8, 126, 160, 50, "pamięć operacyjna", "kontrola wykonawcza", "bx-a");
    out += B(196, 118, 136, 66, ["pamięć", "długotrwała"], ["(wiedza", "metapoznawcza)"], "bx-x");
    out += A(170, 142, 194, 142, "ln-a") + A(194, 162, 170, 162, "ln-a");
    out += T(264, 202, ["przechowywanie →", "← odszukiwanie"], "ts", "middle");
    out += A(88, 176, 88, 202);
    out += B(8, 204, 160, 34, "wyjście (reakcja)", null);
    out += T(264, 234, ["powtarzanie,", "organizowanie,", "elaboracja"], "ts ta", "middle");
    return { w: 340, h: 268, body: out };
  }

  function wjPamiec() {
    var out = "", names = [["ultra-", "krótkotrwała"], ["krótko-", "trwała"], ["długo-", "trwała"]];
    names.forEach(function (n, i) {
      out += R(8 + i * 110, 6, 104, 44, i === 2 ? "bx-a" : "bx") + Tc(60 + i * 110, 28, n, "tb");
    });
    out += A(112, 28, 118, 28) + A(222, 28, 228, 28);
    out += L(280, 50, 87, 72) + L(280, 50, 253, 72);
    out += B(8, 72, 158, 44, "jawna", "deklaratywna", "bx-a");
    out += B(174, 72, 158, 44, "ukryta", "niedeklaratywna", "bx-x");
    out += L(87, 116, 87, 128) + L(253, 116, 253, 128);
    out += R(8, 128, 158, 64, "bx") + T(87, 150, ["epizodyczna", "(autobiograficzna)", "semantyczna"], "ts");
    out += R(174, 128, 158, 64, "bx") + T(253, 150, ["proceduralna", "warunkowanie", "torowanie"], "ts");
    out += T(87, 210, "wiem, że pamiętam", "ts ta") + T(253, 210, "działa bez przypominania", "ts");
    return { w: 340, h: 218, body: out };
  }

  function wjTolman() {
    var x0 = 44, x1 = 326, y0 = 22, y1 = 150;
    var X = function (d) { return r1(x0 + (d - 1) * (x1 - x0) / 17); };
    var Y = function (e) { return r1(y1 - e * (y1 - y0) / 10); };
    var line = function (pts, cls) {
      return '<polyline class="ln ' + cls + '" points="' + pts.map(function (p) { return X(p[0]) + "," + Y(p[1]); }).join(" ") + '"/>';
    };
    var out = "";
    out += L(x0, y0, x0, y1) + L(x0, y1, x1, y1);
    out += T(x0 - 6, Y(10) + 4, "dużo", "ts", "end") + T(x0 - 6, Y(0) + 4, "mało", "ts", "end");
    out += T(8, 12, "błędy w labiryncie (schemat)", "ts", "start");
    [1, 6, 11, 18].forEach(function (d) { out += T(X(d), y1 + 14, String(d), "ts"); });
    out += T(185, y1 + 28, "dzień", "ts");
    out += L(X(11), y0, X(11), y1, "ln-d") + T(X(11) + 4, y0 + 8, "pokarm dla O", "ts ta", "start");
    out += line([[1, 9.5], [3, 7.5], [5, 6], [7, 4.5], [9, 3.4], [11, 2.6], [13, 2], [15, 1.7], [18, 1.5]], "");
    out += line([[1, 9.6], [3, 8.6], [5, 8], [7, 7.5], [9, 7.1], [11, 6.8], [13, 6.6], [15, 6.4], [18, 6.2]], "ln-d");
    out += line([[1, 9.4], [3, 8.5], [5, 7.9], [7, 7.4], [9, 7], [11, 6.7], [12, 3.5], [13, 1.8], [15, 1.5], [18, 1.3]], "ln-a");
    out += T(X(18) + 2, Y(6.2) - 6, "B", "tb", "end") + T(X(18) + 2, Y(1.5) - 6, "K i O", "tb", "end");
    out += T(170, y1 + 46, ["K: pokarm codziennie · B: nigdy · O: od 11. dnia"], "ts");
    return { w: 340, h: y1 + 54, body: out };
  }

  function wjIntel() {
    var c = [
      [8, 6, "Spearman", ["czynnik g (ogólny)", "+ czynniki s (specjalne)"]],
      [174, 6, "Thurstone", ["7 pierwotnych", "zdolności"]],
      [8, 82, "Cattell", ["płynna Gf (nowe)", "skrystalizowana Gc", "(wiedza)"]],
      [174, 82, "Sternberg", ["składnikowa,", "doświadczeniowa,", "kontekstualna"]]
    ];
    var out = "";
    c.forEach(function (b, i) { out += B(b[0], b[1], 158, 68, b[2], b[3], i === 0 ? "bx-a" : "bx"); });
    out += T(170, 168, "od jednej ogólnej zdolności do wielu odrębnych", "ts ta");
    return { w: 340, h: 176, body: out };
  }

  /* poziome słupki parami: [etykieta, a, b], skala max */
  function wjPairs(title, legend, rows, max, unit) {
    var out = T(8, 14, title, "tb", "start"), y = 26;
    out += R(8, y, 12, 10, "bx-a") + T(24, y + 9, legend[0], "ts", "start") + R(180, y, 12, 10, "bx") + T(196, y + 9, legend[1], "ts", "start");
    y += 22;
    rows.forEach(function (r) {
      out += T(8, y + 20, r[0], "ts", "start");
      if (r[1] == null) { out += T(110, y + 20, r[2], "ts", "start"); y += 42; return; }
      [1, 2].forEach(function (k, j) {
        var w = Math.max(3, (r[k] / max) * 160);
        out += R(110, y + j * 17, r1(w), 13, j ? "bx" : "bx-a");
        out += T(r1(116 + w), y + j * 17 + 11, String(r[k]).replace(".", ",") + unit, "ts", "start");
      });
      y += 42;
    });
    return { out: out, y: y };
  }

  function wjPigmalion() {
    var p = wjPairs("wzrost IQ po roku (punkty)", ["„wielki potencjał”", "pozostali"],
      [["cała szkoła", 12.2, 8.2], ["klasa 1 (ok.)", 27, 12], ["klasa 2 (ok.)", 16.5, 7], ["klasy 3–6", null, "brak różnicy"]], 28, "");
    return { w: 340, h: p.y - 8, body: p.out };
  }

  function wjAsch() {
    var p = wjPairs("% badanych przypisujących cechę", ["„ciepły”", "„zimny”"],
      [["hojny", 91, 8], ["dobroduszny", 94, 17], ["towarzyski", 91, 38], ["dowcipny", 77, 13], ["uczciwy", 98, 94], ["silny", 98, 95]], 100, "%");
    return { w: 340, h: p.y + 4, body: p.out };
  }

  function wjLoftus() {
    var left = ["doświadczenie", "pamięć długotrwała", "pytanie", "odtworzenie", "odpowiedź"];
    var right = ["doświadczenie", "pamięć długotrwała", "+ nowe informacje", "pytanie", "rekonstrukcja", "odpowiedź"];
    var out = T(87, 14, "ujęcie tradycyjne", "tb") + T(253, 14, "Loftus", "tb ta");
    var col = function (list, x, accentIdx) {
      var s = "";
      list.forEach(function (t, i) {
        var y = 24 + i * 40;
        s += R(x, y, 158, 28, i === accentIdx ? "bx-r" : i === list.length - 2 && x > 100 ? "bx-a" : "bx") + Tc(x + 79, y + 14, t, "ts");
        if (i < list.length - 1) s += A(x + 79, y + 28, x + 79, y + 38);
      });
      return s;
    };
    out += col(left, 8, -1) + col(right, 174, 2);
    out += T(87, 24 + 5 * 40 + 6, ["nowa informacja", "(np. presupozycja)", "wchodzi", "do wspomnienia"], "ts tr");
    return { w: 340, h: 24 + 6 * 40, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("wj-z3", {
      model: { n: "s1", c: ["system", "model-przetw"], cap: "Ogólny model przetwarzania informacji (według slajdu). Uwaga decyduje, co z rejestru sensorycznego trafi do pamięci operacyjnej, a ta stale wymienia się z pamięcią długotrwałą.", fn: wjModel },
      pamiec: { n: "s3", c: ["trzy-magazyny", "jawna", "ukryta"], cap: "Podział pamięci ze slajdu. Pamięć długotrwała dzieli się na jawną i ukrytą.", fn: wjPamiec },
      tolman: { n: "s5", c: ["utajone", "trzy-grupy"], cap: "Uczenie się utajone (schematycznie, według ryc. 4.3 u Hocka, bez dokładnych wartości). Grupa O po wprowadzeniu pokarmu w 2–3 dni dogania grupę K: mapę labiryntu zbudowała już wcześniej.", fn: wjTolman },
      intel: { n: "s8", c: ["spearman", "thurstone", "cattell", "sternberg"], cap: "Cztery koncepcje inteligencji z zajęć (Nęcka, 2004).", fn: wjIntel },
      pigmalion: { n: "s9", c: ["oak", "pigmalion"], cap: "Wzrost IQ w Oak School (Hock, ryc. 4.1). Uczniów „o wielkim potencjale” wybrano losowo; efekt był wyraźny tylko w klasach 1 i 2.", fn: wjPigmalion },
      asch: { n: "s10", c: ["cieply-zimny", "centralne"], cap: "Wybrane wyniki Ascha (tab. 4.2 u Hocka). „Ciepły” zmienia ocenę hojności czy towarzyskości, ale prawie nie zmienia oceny uczciwości i siły.", fn: wjAsch },
      loftus: { n: "s11", c: ["rekonstrukcja", "presupozycja"], cap: "Dwa ujęcia pamięci (według ryc. 4.7 u Hocka). U Loftus po zapisaniu zdarzenia do wspomnienia dołączają nowe informacje, a przy pytaniu przywołujemy już zrekonstruowaną wersję.", fn: wjLoftus }
    });
  });

  function wjFigura() {
    var half = [[16, 56], [34, 44], [48, 30], [56, 22], [62, 30], [70, 26], [78, 32], [86, 27], [98, 18], [112, 13], [136, 15], [154, 36], [168, 50]];
    var cx = 90, pts = half.map(function (p) { return (cx + p[1]) + "," + p[0]; });
    var left = half.slice().reverse().map(function (p) { return (cx - p[1]) + "," + p[0]; });
    var out = '<rect class="acf" x="20" y="10" width="140" height="164" rx="6"/>';
    out += '<path class="bx" d="M' + pts.join(" L") + " L" + left.join(" L") + ' Z"/>';
    out += T(186, 40, "figura: biały kielich", "tb", "start") + T(186, 58, "tło: boki", "ts", "start");
    out += T(186, 104, "albo odwrotnie:", "ts ta", "start");
    out += T(186, 122, "figura: dwa profile", "tb", "start") + T(186, 140, "tło: jasny środek", "ts", "start");
    out += T(186, 168, ["obu naraz nie widać"], "ts", "start");
    return { w: 340, h: 184, body: out };
  }

  function wjStalosc() {
    var out = L(8, 128, 332, 128);
    out += I("user", 18, 30, 96) + T(66, 146, "3 m", "tb");
    out += I("user", 268, 104, 24) + T(280, 146, "30 m", "tb");
    out += T(226, 22, "obraz na siatkówce:", "ts", "middle") + T(226, 38, ["duży ↔ ok. 10 razy", "mniejszy"], "ts", "middle");
    out += T(226, 72, "spostrzegamy:", "ts ta", "middle") + T(226, 88, ["obie osoby", "normalnego wzrostu"], "tb ta", "middle");
    out += T(170, 170, "stałość wielkości: wyuczona (Kenge jej nie miał)", "ts");
    return { w: 340, h: 180, body: out };
  }

  function wjSen() {
    var x0 = 54, x1 = 330, lv = { R: 24, 1: 46, 2: 66, 3: 86, 4: 106 };
    var X = function (h) { return r1(x0 + h * (x1 - x0) / 7); };
    var seq = [[0, 1], [0.15, 2], [0.35, 3], [0.55, 4], [1.0, 3], [1.15, 2], [1.35, "R"], [1.5, 2], [1.75, 3], [1.95, 4], [2.25, 3], [2.45, 2], [2.85, "R"], [3.15, 2], [3.45, 3], [3.75, 2], [4.2, "R"], [4.6, 2], [5.3, "R"], [5.85, 2], [6.3, "R"], [7, "R"]];
    var out = "";
    ["REM", "faza 1", "faza 2", "faza 3", "faza 4"].forEach(function (t, i) { out += T(x0 - 6, [24, 46, 66, 86, 106][i] + 4, t, i ? "ts" : "ts ta", "end"); });
    out += L(x0, 16, x0, 114) + L(x0, 114, x1, 114);
    var d = "M" + X(0) + "," + lv[1];
    for (var i = 1; i < seq.length; i++) d += " H" + X(seq[i][0]) + " V" + lv[seq[i][1]];
    out += '<path class="ln" d="' + d + '"/>';
    for (var j = 0; j < seq.length - 1; j++) if (seq[j][1] === "R") out += '<line class="ln ln-a" style="stroke-width:5" x1="' + X(seq[j][0]) + '" y1="24" x2="' + X(seq[j + 1][0]) + '" y2="24"/>';
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (h) { out += T(X(h), 128, String(h), "ts"); });
    out += T(192, 144, "godziny snu (schemat)", "ts");
    out += T(170, 162, "pierwszy REM po ok. 90 min · REM coraz dłuższy", "ts ta");
    return { w: 340, h: 170, body: out };
  }

  function wjDement() {
    var rows = [["noce wzorcowe", 80, "bx"], ["1. noc przywracania", 112, "bx-a"], ["bez badanych 3 i 7", 127, "bx-a"], ["kontrola (NREM)", 88, "bx-x"]];
    var out = T(8, 14, "minuty marzeń sennych na noc (średnio)", "tb", "start"), y = 28;
    rows.forEach(function (r) {
      var w = r[1] / 130 * 130;
      out += T(8, y + 14, r[0], "ts", "start");
      out += R(150, y, r1(w), 20, r[2]) + T(r1(156 + w), y + 14, r[1] + " min", "tb", "start");
      y += 30;
    });
    out += T(170, y + 10, "po pozbawieniu REM śnimy więcej: efekt odbicia", "ts ta");
    return { w: 340, h: y + 18, body: out };
  }

  function wjAktywacja() {
    var left = ["sen", "nieświadome pragnienia", "ego chce spać, lęk", "cenzor tworzy symbole", "treść jawna + utajona"];
    var right = ["sen", "most w pniu mózgu", "aktywacja: impulsy", "synteza z pamięcią", "marzenie senne"];
    var out = T(87, 14, "Freud", "tb") + T(253, 14, "Hobson i McCarley", "tb ta");
    [[left, 8, "bx-x"], [right, 174, "bx-a"]].forEach(function (c) {
      c[0].forEach(function (t, i) {
        var y = 24 + i * 40;
        out += R(c[1], y, 158, 28, i === 3 ? c[2] : "bx") + Tc(c[1] + 79, y + 14, t, "ts");
        if (i < c[0].length - 1) out += A(c[1] + 79, y + 28, c[1] + 79, y + 38);
      });
    });
    return { w: 340, h: 24 + 5 * 40, body: out };
  }

  function wjSpanos() {
    var p = wjPairs("ocena bólu w komorze zimna (ok., ryc. 2.3)", ["czuwanie", "hipnoza"],
      [["oczekiwali", 93, 25], ["nie oczekiwali", 50, 50]], 100, "");
    return { w: 340, h: p.y + 16, body: p.out + T(170, p.y + 6, "oczekiwanie hipnozy zmienia ocenę bólu w czuwaniu", "ts ta") };
  }

  W.registerFigs.push(function () {
    W.addFigs("wj-z4", {
      figura: { n: "s2", c: ["figura-tlo"], cap: "Podwójna figura (jak ryc. 2.1 u Hocka): jasny kielich albo dwa profile po bokach, zwrócone do siebie. Mózg zawsze wybiera jedną figurę i jedno tło.", fn: wjFigura },
      stalosc: { n: "s2", c: ["stalosc", "stalosc-wielkosci"], cap: "Stałość wielkości: osoba 30 m dalej daje dużo mniejszy obraz na siatkówce, a i tak widzimy ją jako normalnego wzrostu. Kenge, który całe życie widział najdalej na ok. 30 m, tej umiejętności nie miał.", fn: wjStalosc },
      sen: { n: "s5", c: ["rem", "nrem", "cykle"], cap: "Schemat jednej nocy (nie dane z badania). Schodzimy przez fazy 1–4, wracamy i wchodzimy w REM (grube odcinki). Głęboki sen jest głównie na początku nocy, a REM wydłuża się nad ranem.", fn: wjSen },
      dement: { n: "s6", c: ["efekt-odbicia", "wzorcowe", "kontrola-dement"], cap: "Wyniki Dementa (tab. 2.1 u Hocka). Po nocach pozbawiania REM czas snów rośnie; samo budzenie w NREM tego nie daje.", fn: wjDement },
      aktywacja: { n: "s9", c: ["aktywacja-synteza", "freud-sny", "cenzor"], cap: "Dwa modele snów (według ryc. 2.2 u Hocka). U Freuda sny ukrywają pragnienia, u Hobsona i McCarleya mózg nadaje sens przypadkowym impulsom.", fn: wjAktywacja },
      spanos: { n: "s12", c: ["komora-zimna", "oczekiwania"], cap: "Wyniki Spanosa (odczytane w przybliżeniu z ryc. 2.3 u Hocka). Ci, którzy oczekiwali hipnozy, w czuwaniu oceniali ból wysoko, a w hipnozie nisko. Ci, którzy jej nie oczekiwali, oceniali tak samo w obu warunkach.", fn: wjSpanos }
    });
  });

  /* ---------- MPT, wykład 3 ---------- */

  function mptw3Rola() {
    var out = "";
    out += B(8, 8, 140, 70, ["mistrz wiedzy", "obiektywnej"], ["zna jedyną", "poprawną odpowiedź"], "bx-x");
    out += A(152, 43, 186, 43, "ln-a");
    out += B(190, 8, 142, 70, ["partner", "w odkrywaniu"], ["odkrywa razem", "z dzieckiem"], "bx-a");
    out += B(8, 96, 324, 44, "twórczość to potencjał każdego", "nie elitarny dar dla wybranych", "bx");
    out += A(90, 140, 90, 162) + A(250, 140, 250, 162, "ln-a");
    out += B(8, 164, 150, 56, "źle traktowana", "gaśnie", "bx-r");
    out += B(166, 164, 166, 56, "mądrze wspierana", ["fundament dojrzałej,", "elastycznej osobowości"], "bx-a");
    return { w: 340, h: 228, body: out };
  }

  function mptw3Rozwoj() {
    var rows = [
      ["Piaget", "dziecko samo konstruuje wiedzę", "asymilacja, akomodacja, zachwiana równowaga"],
      ["Wygotski", "doświadczenie karmi wyobraźnię", "dorosły pyta, a nie podaje instrukcji"],
      ["Bruner", "uczenie się przez odkrywanie", "proces ważniejszy niż produkt, intuicja"]
    ];
    var out = "", rowH = 60;
    rows.forEach(function (r, i) {
      var y = 6 + i * rowH;
      out += R(8, y, 324, rowH - 8, i === 1 ? "bx-a" : "bx");
      out += T(20, y + 20, r[0], "tb", "start") + T(100, y + 20, r[1], "ts", "start");
      out += T(20, y + 38, r[2], "ts ta", "start");
    });
    return { w: 340, h: 6 + 3 * rowH, body: out };
  }

  function mptw3Necka() {
    var c = [["ludyczność", "humor, śmiech"], ["odroczone wartościowanie", "najpierw bez oceny"], ["racjonalna irracjonalność", "intuicja, nonsens"],
      ["kompetentna niekompetencja", "oczami laika"], ["aktualność", "tu i teraz"], ["różnorodność", "ilość rodzi jakość"]];
    var out = "";
    c.forEach(function (b, i) {
      var x = 8 + (i % 2) * 166, y = 6 + Math.floor(i / 2) * 58;
      out += R(x, y, 158, 50, i === 1 ? "bx-a" : "bx");
      out += '<circle class="acf" cx="' + (x + 18) + '" cy="' + (y + 25) + '" r="11"/>' + T(x + 18, y + 29.5, String(i + 1), "num");
      out += T(x + 36, b[0].length > 18 ? y + 21 : y + 21, b[0].length > 18 ? b[0].split(" ") : b[0], "tb", "start");
      if (b[0].length <= 18) out += T(x + 36, y + 38, b[1], "ts", "start");
    });
    return { w: 340, h: 6 + 3 * 58, body: out };
  }

  function mptw3Odroczone() {
    var out = "";
    out += B(8, 8, 130, 80, "1. generowanie", ["zbieramy wszystko,", "bez krytyki"], "bx-a");
    out += A(140, 48, 152, 48);
    out += R(154, 30, 64, 36, "bx-x") + Tc(186, 48, "przerwa", "ts");
    out += A(220, 48, 230, 48);
    out += B(232, 8, 100, 80, "2. ocena", ["wybór", "najlepszych"], "bx");
    out += T(8, 106, "zabijacze pomysłów w fazie 1:", "tb tr", "start");
    ["„To za drogie”", "„To głupi pomysł”", "„Tego się nie da zrobić”", "„Jak na to wpadłeś?”"].forEach(function (t, i) {
      out += R(8 + (i % 2) * 166, 116 + Math.floor(i / 2) * 36, 158, 28, "bx-r") + Tc(87 + (i % 2) * 166, 130 + Math.floor(i / 2) * 36, t, "ts");
    });
    return { w: 340, h: 192, body: out };
  }

  function mptw3Integracja() {
    var steps = [["widzę", "i myślę"], ["myślę", "i czuję"], ["czuję", "i działam"]];
    var out = "";
    steps.forEach(function (s, i) {
      var x = 8 + i * 112;
      out += B(x, 8, 100, 56, s[0], s[1], i === 2 ? "bx-a" : "bx");
      if (i < 2) out += A(x + 100, 36, x + 112, 36, "ln-a");
    });
    out += T(170, 88, "intelekt + emocje + ciało + wartości", "tb ta");
    out += T(170, 106, "twórczość połączona z samopoznaniem i empatią", "ts");
    return { w: 340, h: 114, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("mpt-w3", {
      rola: { n: "s1", c: ["reorientacja", "mistrz", "potencjal", "wygaszenie"], cap: "Teza wykładu (slajd 3): dorosły z mistrza staje się partnerem, a twórczość to potencjał każdego, który można zgasić albo rozwinąć.", fn: mptw3Rola },
      rozwoj: { n: "s3", c: ["piaget", "wygotski", "bruner", "osadzenie"], cap: "Trzech klasyków ze slajdu 6 i to, co z nich wynika dla zajęć twórczych.", fn: mptw3Rozwoj },
      necka: { n: "s5", c: ["necka", "zwyczajny-umysl"], cap: "Sześć zasad Nęcki ze slajdów 10–15.", fn: mptw3Necka },
      odroczone: { n: "s5", c: ["odroczone", "zabijacze"], cap: "Odroczone wartościowanie: najpierw zbieramy wszystko, oceniamy dopiero po przerwie. Zabijacze pomysłów ze slajdu 11 łamią tę zasadę.", fn: mptw3Odroczone },
      integracja: { n: "s9", c: ["integracja", "etapy"], cap: "Zasada integracji i wielopoziomowości Szmidta (slajd 19): angażujemy całego ucznia, nie tylko intelekt.", fn: mptw3Integracja }
    });
  });

  /* ---------- Ozga, czytanka 3 ---------- */

  function oz3Czopki() {
    var x0 = 40, x1 = 326, y0 = 20, y1 = 150;
    var X = function (nm) { return r1(x0 + (nm - 400) * (x1 - x0) / 250); };
    var Y = function (v) { return r1(y1 - v * (y1 - y0)); };
    var curve = function (peak, sd, cls, dash) {
      var pts = [];
      for (var nm = 400; nm <= 650; nm += 5) pts.push(X(nm) + "," + Y(Math.exp(-Math.pow(nm - peak, 2) / (2 * sd * sd))));
      return '<polyline class="ln ' + cls + (dash ? " ln-d" : "") + '" points="' + pts.join(" ") + '"/>';
    };
    var out = L(x0, y0, x0, y1) + L(x0, y1, x1, y1);
    out += T(x0 - 4, Y(1) + 4, "100%", "ts", "end") + T(x0 - 4, Y(0.5) + 4, "50%", "ts", "end") + T(x0 - 4, Y(0) + 4, "0", "ts", "end");
    [400, 450, 500, 550, 600, 650].forEach(function (nm) { out += T(X(nm), y1 + 14, String(nm), "ts"); });
    out += T(183, y1 + 28, "długość fali (nm), schemat", "ts");
    out += curve(500, 40, "", true);
    out += curve(440, 29, "ln-g") + curve(535, 37.7, "ln-a") + curve(565, 48, "");
    out += T(X(440), Y(1) - 4, "krótkie", "ts tr") + T(X(528), Y(1) - 4, "średnie", "ts ta", "end") + T(X(572), Y(1) - 4, "długie", "ts", "start");
    out += L(X(500), y0, X(500), y1, "ln-d");
    [[0.65, "65%"], [0.40, "40%"], [0.12, "12%"]].forEach(function (p) {
      out += '<circle class="acf" cx="' + X(500) + '" cy="' + Y(p[0]) + '" r="3.5"/>' + T(X(500) - 6, Y(p[0]) + 4, p[1], "tb", "end");
    });
    out += T(170, y1 + 46, "500 nm: proporcja 65/40/12 = niebieskozielony", "ts ta");
    return { w: 340, h: y1 + 54, body: out };
  }

  function oz3Para() {
    var pairs = [["#d33a2c", "czerwony", "#2e9e4f", "zielony"], ["#e7c21d", "żółty", "#2f6fd6", "niebieski"], ["#f4f4f4", "biały", "#1d1d1d", "czarny"]];
    var out = T(8, 14, "trzy pary przeciwieństw (Hering)", "tb", "start");
    pairs.forEach(function (p, i) {
      var y = 26 + i * 34;
      out += '<circle cx="24" cy="' + (y + 12) + '" r="11" fill="' + p[0] + '" stroke="#888"/>' + T(42, y + 16, p[1], "ts", "start");
      out += A(118, y + 12, 210, y + 12) + A(210, y + 12, 118, y + 12);
      out += '<circle cx="232" cy="' + (y + 12) + '" r="11" fill="' + p[2] + '" stroke="#888"/>' + T(250, y + 16, p[3], "ts", "start");
    });
    var yb = 136;
    out += B(8, yb, 324, 74, ["komórka dwubiegunowa", "„niebieskie–żółte”"], ["aktywność ↑ = niebieski, ↓ = żółty;", "zmęczona niebieskim przy białym świetle → żółty"], "bx-a");
    return { w: 340, h: yb + 80, body: out };
  }

  function oz3Strumienie() {
    var out = "";
    out += B(8, 8, 158, 56, "strumień brzuszny", ["kora skroniowa", "„CO to jest?”"], "bx-a");
    out += B(174, 8, 158, 56, "strumień grzbietowy", ["kora ciemieniowa", "„GDZIE to jest?”"], "bx-x");
    out += T(87, 84, "po uszkodzeniu:", "ts tr") + T(253, 84, "po uszkodzeniu:", "ts tr");
    out += B(8, 92, 158, 64, "nie opisze kształtu", ["ale sięgnie po kubek", "i ominie przeszkodę"], "bx");
    out += B(174, 92, 158, 64, "opisze dokładnie", ["ale nie chwyci", "precyzyjnie kubka"], "bx");
    out += T(170, 176, "identyfikacja ≠ położenie", "tb ta");
    return { w: 340, h: 184, body: out };
  }

  function oz3Komorki() {
    var out = "", top = 22, s = 92;
    var frame = function (x, title) { return R(x, top, s, s, "bx") + T(x + s / 2, 14, title, "tb"); };
    /* prosta: pobudzeniowy pas w środku, hamulcowe po bokach */
    out += frame(8, "prosta");
    out += '<rect class="bx-r" x="16" y="' + (top + 8) + '" width="24" height="76" rx="4"/><rect class="bx-a" x="42" y="' + (top + 8) + '" width="24" height="76" rx="4"/><rect class="bx-r" x="68" y="' + (top + 8) + '" width="24" height="76" rx="4"/>';
    out += T(28, top + 50, "−", "tb") + T(54, top + 50, "+", "tb") + T(80, top + 50, "−", "tb");
    out += T(54, top + s + 16, ["jedno miejsce,", "sztywne strefy"], "ts");
    /* złożona: pasek w dowolnym miejscu, ruch prostopadły */
    out += frame(124, "złożona");
    [146, 170, 194].forEach(function (x, i) { out += '<rect class="' + (i === 1 ? "acf" : "bx-x") + '" x="' + x + '" y="' + (top + 14) + '" width="8" height="64" rx="3"/>'; });
    out += A(150, top + 84, 206, top + 84, "ln-a");
    out += T(170, top + s + 16, ["dowolne miejsce,", "ruch w poprzek"], "ts");
    /* z hamulcowym brzegiem */
    out += frame(240, "hamulcowy brzeg");
    out += '<rect class="bx-r" x="248" y="' + (top + 6) + '" width="76" height="20" rx="4"/>' + T(286, top + 20, "− koniec", "ts");
    out += '<rect class="acf" x="282" y="' + (top + 30) + '" width="8" height="54" rx="3"/>';
    out += T(286, top + s + 16, ["za długi pasek", "→ hamowanie"], "ts");
    return { w: 340, h: top + s + 40, body: out };
  }

  function oz3Skroniowa() {
    var items = [["oryginał", true], ["odbicie lustrzane", true], ["obraz negatywowy", true], ["odwrócenie figury i tła", false]];
    var out = T(8, 14, "neuron dolnej kory skroniowej reaguje na…", "tb", "start");
    items.forEach(function (it, i) {
      var y = 26 + i * 38;
      out += R(8, y, 324, 30, it[1] ? "bx-a" : "bx-r");
      out += T(20, y + 20, it[0], "ts", "start") + T(320, y + 20, it[1] ? "tak, silnie" : "słabo", it[1] ? "tb ta" : "tb tr", "end");
    });
    out += T(170, 26 + 4 * 38 + 8, "rozpoznaje obiekt, a nie układ światła na siatkówce", "ts");
    return { w: 340, h: 26 + 4 * 38 + 16, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("oz-c3", {
      czopki: { n: "s2", c: ["trzy-czopki", "przyklad-500", "trichromatyczna"], cap: "Czułość trzech typów czopków (schemat według rys. 6.10 u Kalata; linia przerywana to pręciki). Każdy czopek reaguje na szeroki zakres fal. Przy 500 nm proporcja pobudzeń daje barwę niebieskozieloną.", fn: oz3Czopki },
      para: { n: "s4", c: ["hering", "dwubiegunowa-barwa", "zmeczenie", "powidok"], cap: "Teoria przeciwstawnych procesów: barwy kodowane w parach. Zmęczenie jednej strony pary daje powidok w kolorze przeciwnym.", fn: oz3Para },
      strumienie: { n: "s7", c: ["brzuszny", "grzbietowy", "co-gdzie"], cap: "Dwa strumienie analizy wzrokowej i skutki ich uszkodzenia (Kalat, s. 164).", fn: oz3Strumienie },
      komorki: { n: "s9", c: ["prosta", "zlozona", "hamulcowy", "jak-odroznic"], cap: "Trzy typy komórek kory wzrokowej. Prosta: pobudzeniowy pas (+) między hamulcowymi (−). Złożona: pasek w dowolnym miejscu, najlepiej w ruchu w poprzek. Z hamulcowym brzegiem: zbyt długi pasek trafia w hamujący koniec.", fn: oz3Komorki },
      skroniowa: { n: "s11", c: ["przeksztalcenia", "skroniowa", "stalosc-ksztaltu"], cap: "Reakcje neuronów dolnej kory skroniowej na przekształcenia kształtu (Baylis, Driver, 2001; rys. 6.27 u Kalata).", fn: oz3Skroniowa }
    });
  });

  /* ---------- Ozga, czytanka 2 ---------- */

  function oz2Lgn() {
    var rows = [[6, "P", "bx", "przeciwne"], [5, "P", "bx", "to samo"], [4, "P", "bx", "przeciwne"], [3, "P", "bx", "to samo"], ["K", "K", "bx-g", ""], [2, "M", "bx-a", "to samo"], [1, "M", "bx-a", "przeciwne"]];
    var out = T(64, 14, "warstwa", "tb") + T(178, 14, "szlak", "tb") + T(290, 14, "oko", "tb");
    var y = 22;
    rows.forEach(function (r) {
      var h = r[0] === "K" ? 18 : 26;
      out += R(16, y, 316, h - 4, r[2]);
      out += T(64, y + h / 2 + 2, r[0] === "K" ? "między 2 i 3" : String(r[0]), r[0] === "K" ? "ts" : "tb");
      out += T(178, y + h / 2 + 2, r[1] === "P" ? "drobnokomórkowy (P)" : r[1] === "M" ? "wielkokomórkowy (M)" : "pyłkowy (K), ok. 10%", r[0] === "K" ? "ts" : "ts");
      if (r[3]) out += T(290, y + h / 2 + 2, r[3], r[3] === "przeciwne" ? "ts ta" : "ts");
      y += h;
    });
    out += T(170, y + 14, ["M: szybki, ruch, bez barw", "P: wolniejszy, szczegóły, barwy"], "ts");
    return { w: 340, h: y + 36, body: out };
  }

  function oz2Onoff() {
    var rows = [["#f4f4f4", "#1d1d1d", "centrum jasne", "silna", "brak"], ["#1d1d1d", "#f4f4f4", "centrum ciemne", "brak", "silna"], ["#9a9a9a", "#9a9a9a", "pole jednolite", "umiarkowana", "umiarkowana"]];
    var out = T(100, 14, "bodziec", "tb") + T(206, 14, "ON", "tb") + T(294, 14, "OFF", "tb");
    rows.forEach(function (r, i) {
      var y = 24 + i * 52, cy = y + 22;
      out += '<circle cx="30" cy="' + cy + '" r="20" fill="' + r[1] + '" stroke="#888"/><circle cx="30" cy="' + cy + '" r="9" fill="' + r[0] + '" stroke="#888"/>';
      out += T(60, cy + 4, r[2], "ts", "start");
      [[206, r[3]], [294, r[4]]].forEach(function (c) {
        var cls = c[1] === "silna" ? "bx-a" : c[1] === "brak" ? "bx-r" : "bx";
        out += R(c[0] - 42, y + 6, 84, 32, cls) + T(c[0], cy + 4, c[1], "ts");
      });
    });
    out += T(170, 24 + 3 * 52 + 8, "ON = „tu jasno”, OFF = „tu ciemno”", "ts ta");
    return { w: 340, h: 24 + 3 * 52 + 16, body: out };
  }

  function oz2Hamowanie() {
    var inp = [100, 100, 100, 50, 50, 50], outv = [60, 60, 70, 20, 30, 30];
    var out = T(8, 14, "światło na wejściu", "tb", "start");
    var x0 = 14, w = 50, g = 2;
    inp.forEach(function (v, i) {
      var x = x0 + i * (w + g) + (i > 2 ? 6 : 0);
      out += '<rect x="' + x + '" y="22" width="' + w + '" height="34" rx="6" fill="' + (v === 100 ? "#f4f4f4" : "#7a7a7a") + '" stroke="#888"/>';
      out += '<text class="tb" x="' + (x + w / 2) + '" y="44" text-anchor="middle" style="fill:' + (v === 100 ? "#1d1d1d" : "#ffffff") + '">' + v + "</text>";
      out += A(x + w / 2, 60, x + w / 2, 84);
    });
    out += T(8, 104, "sygnał do komórki zwojowej", "tb", "start");
    outv.forEach(function (v, i) {
      var x = x0 + i * (w + g) + (i > 2 ? 6 : 0);
      var cls = v === 70 ? "bx-a" : v === 20 ? "bx-r" : "bx";
      out += R(x, 112, w, 34, cls) + T(x + w / 2, 134, String(v), "tb");
    });
    out += L(170, 20, 170, 58, "ln-d") + L(170, 110, 170, 150, "ln-d");
    out += T(164, 166, "jaśniejsze pasmo", "ts ta", "end") + T(176, 166, "ciemniejsze pasmo", "ts tr", "start");
    out += T(170, 188, ["hamowanie: 20% światła od każdego sąsiada", "100 − 20 − 10 = 70  ·  50 − 20 − 10 = 20"], "ts");
    return { w: 340, h: 210, body: out };
  }

  function oz2Wskazniki() {
    var g = [["relacje", ["interpozycja", "transpozycja", "perspektywa"], "bx-a"], ["zacieranie", ["gradient tekstury", "ostrość detali"], "bx"], ["luminancja", ["światłocień", "perspektywa", "powietrzna", "separacja barw"], "bx-g"]];
    var out = T(170, 14, "jednooczne wskaźniki głębi: 3 grupy", "tb");
    g.forEach(function (c, i) {
      var x = 8 + i * 110;
      out += R(x, 24, 104, 112, c[2]) + T(x + 52, 44, c[0], "tb") + T(x + 52, 66, c[1], "ts");
    });
    out += T(170, 156, ["dwuoczne (do ok. 6 m): rozbieżność dwuoczna,", "konwergencja i dywergencja"], "ts");
    return { w: 340, h: 180, body: out };
  }

  function oz2Skrzyzowania() {
    var out = "";
    /* T: przysłanianie */
    out += T(56, 14, "typ T", "tb");
    out += R(12, 30, 60, 50, "bx-g") + R(42, 54, 60, 50, "bx");
    out += '<circle class="acf" cx="72" cy="54" r="4"/><circle class="acf" cx="42" cy="80" r="4"/>';
    out += T(56, 124, ["przysłanianie:", "jeden obiekt", "przed drugim"], "ts");
    /* X: przezroczystość */
    out += T(170, 14, "typ X", "tb");
    out += '<rect x="126" y="30" width="60" height="50" rx="10" fill="none" class="ln"/><rect x="156" y="54" width="60" height="50" rx="10" fill="none" class="ln"/>';
    out += '<circle class="acf" cx="186" cy="54" r="4"/><circle class="acf" cx="156" cy="80" r="4"/>';
    out += T(170, 124, ["przezroczystość:", "brak", "interpozycji"], "ts");
    /* L: narożnik */
    out += T(286, 14, "typ L", "tb");
    out += '<rect class="bx" x="256" y="42" width="60" height="50" rx="2"/>';
    out += '<circle class="acf" cx="256" cy="42" r="4"/><circle class="acf" cx="316" cy="92" r="4"/>';
    out += T(286, 124, ["narożnik", "wewnątrz", "obiektu"], "ts");
    out += T(170, 178, "kluczowe: międzyobiektowe skrzyżowania T (Kanizsa)", "ts ta");
    return { w: 340, h: 186, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("oz-c2", {
      lgn: { n: "s1", c: ["lgn", "warstwy-m", "warstwy-p", "warstwa-k", "skrzyzowanie-lgn"], cap: "Warstwy ciała kolankowatego bocznego (schemat, ryc. 18 u Francuza): 1–2 wielkokomórkowe, 3–6 drobnokomórkowe, między nimi komórki pyłkowe. Kolumna „oko” mówi, z którego oka przychodzi sygnał względem strony LGN.", fn: oz2Lgn },
      onoff: { n: "s7", c: ["centrum-otoczka", "kanal-on", "kanal-off", "nieciekawe"], cap: "Reakcje komórek zwojowych ON i OFF na trzy układy światła w polu recepcyjnym (według ryc. 76 u Francuza).", fn: oz2Onoff },
      hamowanie: { n: "s8", c: ["hamowanie-oboczne", "rachunek", "amakrynowe", "pasma-macha"], cap: "Hamowanie oboczne w liczbach (ryc. 77 u Francuza). Daleko od krawędzi zostaje 60 i 30, a przy samej krawędzi 70 i 20: to pasma Macha.", fn: oz2Hamowanie },
      wskazniki: { n: "s9", c: ["jednooczne", "grupa1", "grupa2", "grupa3"], cap: "Trzy grupy jednoocznych wskaźników głębi u Francuza i wskaźniki dwuoczne.", fn: oz2Wskazniki },
      skrzyzowania: { n: "s12", c: ["skrzyzowania", "interpozycja"], cap: "Skrzyżowania konturów według Kanizsy (schemat, por. ryc. 153). Kropki zaznaczają miejsca, w których stykają się kontury.", fn: oz2Skrzyzowania }
    });
  });

  /* ---------- Wójcicka, zajęcia 5 ---------- */

  function wjCykl() {
    /* schemat poziomu pobudzenia w czterech fazach (nie dane z badania) */
    var x0 = 16, x1 = 330, yb = 150;
    var pts = [[16, 146], [60, 120], [96, 76], [130, 64], [166, 60], [192, 56], [204, 26], [214, 54], [240, 98], [280, 132], [330, 144]];
    var out = L(x0, yb, x1, yb);
    var bands = [[16, 96, "pobudzenie"], [96, 196, "plateau"], [196, 222, "orgazm"], [222, 330, "odprężenie"]];
    bands.forEach(function (b, i) {
      if (i) out += L(b[0], 20, b[0], yb, "ln-d");
      out += T((b[0] + b[1]) / 2, yb + 16, b[2], i === 2 ? "ts ta" : "ts");
    });
    out += '<polyline class="ln ln-a" points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '"/>';
    out += T(222, 34, "skurcze co 0,8 s", "ts ta", "start");
    out += T(276, 112, ["mężczyźni:", "okres refrakcji"], "ts", "start");
    out += T(8, 14, "poziom pobudzenia (schemat)", "tb", "start");
    return { w: 340, h: yb + 26, body: out };
  }

  function wjEkman() {
    var p = wjPairs("% prawidłowych wyborów fotografii", ["dorośli (z 3 zdjęć)", "dzieci (z 2 zdjęć)"],
      [["zadowolenie", 92.3, 92.8], ["gniew", 85.3, 85.3], ["smutek", 79, 81.5], ["obrzydzenie", 83, 86.5], ["zaskoczenie", 68, 98.3], ["strach", 80.5, 93.3]], 100, "%");
    var out = p.out + T(8, p.y + 6, ["przypadek: 33% u dorosłych, 50% u dzieci;", "strach odróżniany od zaskoczenia: tylko 42,7%"], "ts", "start");
    return { w: 340, h: p.y + 26, body: out };
  }

  function wjLcu() {
    var bars = [["150–199", 37], ["200–299", 51], ["ponad 300", 79]];
    var out = T(8, 14, "poważne zmiany stanu zdrowia (%)", "tb", "start"), yb = 160;
    out += L(40, 26, 40, yb) + L(40, yb, 330, yb);
    [0, 40, 80].forEach(function (v) { var y = yb - v * 1.6; out += T(34, y + 4, String(v), "ts", "end"); });
    bars.forEach(function (b, i) {
      var x = 70 + i * 90, h = b[1] * 1.6;
      out += '<rect class="' + (i === 2 ? "bx-a" : "bx") + '" x="' + x + '" y="' + r1(yb - h) + '" width="60" height="' + r1(h) + '" rx="4"/>';
      out += T(x + 30, yb - h - 6, "ok. " + b[1] + "%", "tb");
      out += T(x + 30, yb + 16, b[0], "ts");
    });
    out += T(185, yb + 32, "liczba LCU w ostatnim roku", "ts");
    return { w: 340, h: yb + 40, body: out };
  }

  function wjDysonans() {
    var out = "";
    [["mocne", ["uzasadnienie", "(20 $)"], "mały dysonans", "mała zmiana postaw", "bx"], ["słabe", ["uzasadnienie", "(1 $)"], "duży dysonans", "duża zmiana postaw", "bx-a"]].forEach(function (r, i) {
      var y = 10 + i * 78;
      out += B(4, y, 92, 60, ["zachowanie", "sprzeczne"], ["z postawami"], "bx");
      out += A(96, y + 30, 112, y + 30);
      out += B(112, y, 98, 60, r[0], r[1], r[4]);
      out += A(210, y + 30, 224, y + 30);
      out += B(224, y, 112, 60, r[2], r[3], r[4]);
    });
    return { w: 340, h: 166, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("wj-z5", {
      cykl: { n: "s3", c: ["cykl", "pobudzenie", "plateau", "orgazm", "odprezenie", "refrakcja"], cap: "Schemat czterech faz cyklu reakcji seksualnych (nie dane z badania). Sami autorzy przyznali, że podział na fazy jest arbitralny.", fn: wjCykl },
      ekman: { n: "s6", c: ["wyniki-ekman", "dzieci-lepiej", "strach-zaskoczenie"], cap: "Wyniki ludu Fore (tab. 6.4 i 6.5 u Hocka). Wszystkie wyniki są wyraźnie powyżej przypadku; dzieci miały łatwiej, bo wybierały z dwóch zdjęć.", fn: wjEkman },
      lcu: { n: "s8", c: ["lcu", "lcu-choroby"], cap: "Związek między liczbą jednostek zmian w życiu a chorobami (wartości odczytane w przybliżeniu z ryc. 6.1 u Hocka).", fn: wjLcu },
      dysonans: { n: "s10", c: ["wyjasnienie-fc", "uzasadnienie", "dysonans", "wyniki-fc"], cap: "Wyjaśnienie wyników Festingera i Carlsmitha (według schematu u Hocka, s. 230). Mocne uzasadnienie to u Hocka „wystarczające”, słabe to „niewystarczające”.", fn: wjDysonans }
    });
  });

  /* ---------- Dec, kolokwium 1 (percepcja) ---------- */

  function pcDroga() {
    var steps = ["siatkówka", "nerw wzrokowy", "skrzyżowanie wzrokowe", "pasmo wzrokowe", "LGN (wzgórze)", "promienistość wzrokowa", "V1 (bruzda ostrogowa)"];
    var out = "", y = 6;
    steps.forEach(function (s, i) {
      out += B(70, y, 200, 26, s, null, i === 2 || i === 6 ? "bx-a" : "bx");
      if (i < steps.length - 1) out += A(170, y + 26, 170, y + 36);
      y += 36;
    });
    out += T(278, 6 + 2 * 36 + 17, ["lewe pole →", "prawa V1"], "ts", "start");
    out += A(140, y - 10, 70, y + 18) + A(200, y - 10, 270, y + 18);
    out += B(4, y + 18, 160, 50, "szlak brzuszny „co?”", ["V2 → V4 → IT", "płat skroniowy"], "bx-g");
    out += B(176, y + 18, 160, 50, "szlak grzbietowy", ["V2 → V3, MT/V5", "płat ciemieniowy"], "bx-x");
    return { w: 340, h: y + 74, body: out };
  }

  function pcDunn() {
    var out = T(212, 14, "strategia samoregulacji", "tb");
    out += T(130, 32, "bierna", "ts") + T(270, 32, "aktywna", "ts");
    out += T(26, 82, ["wysoki", "próg"], "ts") + T(26, 156, ["niski", "próg"], "ts");
    out += B(62, 40, 136, 66, "słaba rejestracja", ["nie zauważa bodźców"], "bx");
    out += B(204, 40, 132, 66, "poszukiwanie", ["sam dostarcza wrażeń"], "bx-a");
    out += B(62, 112, 136, 66, "wrażliwość", ["szybko przebodźcowany"], "bx-g");
    out += B(204, 112, 132, 66, "unikanie", ["wycofuje się, rutyny"], "bx-x");
    return { w: 340, h: 186, body: out };
  }

  function pcSmaki() {
    var rows = [["słodki", "TAS1R2 + TAS1R3", "energia", "bx-a"], ["umami", "TAS1R1 + TAS1R3", "białko", "bx-a"], ["słony", "kanały jonowe (Na⁺)", "elektrolity", "bx-g"], ["kwaśny", "kanały jonowe (H⁺)", "zepsute, niedojrzałe", "bx-g"], ["gorzki", "receptory", "trucizny", "bx"]];
    var out = T(50, 14, "smak", "tb") + T(160, 14, "mechanizm", "tb") + T(280, 14, "funkcja", "tb");
    rows.forEach(function (r, i) {
      var y = 24 + i * 34;
      out += R(4, y, 332, 28, r[3]) + T(50, y + 18, r[0], "tb") + T(160, y + 18, r[1], "ts") + T(280, y + 18, r[2], "ts");
    });
    out += T(170, 24 + 5 * 34 + 12, "geny TAS1R: słodki i umami · kanały jonowe: słony i kwaśny", "ts");
    return { w: 340, h: 24 + 5 * 34 + 20, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("pc-k1", {
      droga: { n: "s6", c: ["droga-wzrokowa", "skrzyzowanie", "brzuszny", "grzbietowy"], cap: "Droga informacji wzrokowej i dwa szlaki korowe (według prezentacji o szlakach).", fn: pcDroga },
      dunn: { n: "s8", c: ["dunn", "poszukiwanie", "nadwrazliwosc", "podwrazliwosc"], cap: "Model przetwarzania sensorycznego Winnie Dunn: próg neurologiczny × strategia samoregulacji.", fn: pcDunn },
      smaki: { n: "s9", c: ["geny-smak", "kanaly", "f-slodki", "f-gorzki"], cap: "Pięć smaków: mechanizm odbioru i funkcja. Słodki i umami odbierają receptory z genów TAS1R, słony i kwaśny działają przez kanały jonowe.", fn: pcSmaki }
    });
  });

  /* ---------- Lektorat: angielski, kolokwium 1 ---------- */

  function angNs() {
    var out = B(95, 6, 150, 34, "nervous system", null, "bx-a");
    out += A(140, 40, 90, 58) + A(200, 40, 250, 58);
    out += B(8, 60, 158, 52, "central (CNS)", ["brain + spinal cord"], "bx");
    out += B(174, 60, 158, 52, "peripheral (PNS)", ["cranial + spinal nerves"], "bx");
    out += A(225, 112, 200, 130) + A(281, 112, 300, 130);
    out += B(120, 132, 100, 52, "somatic", ["senses, muscles", "voluntary"], "bx-g");
    out += B(228, 132, 104, 52, "autonomic", ["heart rate,", "digestion"], "bx-g");
    out += A(262, 184, 180, 202) + A(290, 184, 280, 202);
    out += B(96, 204, 106, 46, "sympathetic", ["active states"], "bx-r");
    out += B(208, 204, 126, 46, "parasympathetic", ["rest, digestion"], "bx-x");
    out += T(56, 140, ["grey matter:", "cell bodies", "white matter:", "axons"], "ts");
    return { w: 340, h: 258, body: out };
  }

  function angBrain() {
    var out = T(170, 14, "the brain = three main parts", "tb");
    out += B(8, 24, 104, 58, "cerebrum", ["higher mental", "functions"], "bx-a");
    out += B(118, 24, 104, 58, "cerebellum", ["movement,", "balance"], "bx-g");
    out += B(228, 24, 104, 58, "brainstem", ["midbrain, pons,", "medulla"], "bx");
    var rows = [["amygdala", "emotions"], ["hippocampus", "long-term memory"], ["thalamus", "relays sensory information"], ["hypothalamus", "hunger, thirst, temperature, sleep"], ["olfactory bulbs", "smell"], ["pons", "sleep-wake cycles"], ["medulla oblongata", "heart rate, breathing"]];
    rows.forEach(function (r, i) {
      var y = 94 + i * 26;
      out += R(8, y, 324, 22, i < 5 ? "bx-x" : "bx");
      out += T(18, y + 15, r[0], "tb", "start") + T(322, y + 15, r[1], "ts", "end");
    });
    return { w: 340, h: 94 + rows.length * 26 + 4, body: out };
  }

  W.registerFigs.push(function () {
    W.addFigs("ang-k1", {
      ns: { n: "s6", c: ["nervous-system", "cns", "pns", "somatic", "autonomic", "sympathetic", "parasympathetic"], cap: "Organisation of the nervous system (według Fig. 2 z worksheetu).", fn: angNs },
      brain: { n: "s7", c: ["cerebrum", "cerebellum", "brainstem", "amygdala", "hippocampus", "thalamus", "hypothalamus", "medulla"], cap: "Main parts of the brain and the functions of its structures (Psychology Vocabulary in Use). Pierwsze pięć wierszy to struktury podkorowe, dwa ostatnie należą do pnia mózgu.", fn: angBrain }
    });
  });

  /* Rysuje wszystkie schematy po załadowaniu modułów. */
  W.buildFigs = function () {
    W.registerFigs.forEach(function (fn) { fn(); });
    W.modules.forEach(function (m) {
      if (!m.figs) return;
      Object.keys(m.figs).forEach(function (k) {
        var f = m.figs[k], d = f.fn();
        f.w = d.w;
        f.h = d.h;
        f.body = d.body;
      });
    });
  };
  W.buildFigs();
})();

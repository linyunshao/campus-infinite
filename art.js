/* 内联 SVG 插画：无外部素材、离线可用 */
(function () {
  "use strict";

  var DEFS = [
    '<defs>',
    '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#040806"/><stop offset="0.55" stop-color="#0a1510"/><stop offset="1" stop-color="#040706"/>',
    "</linearGradient>",
    '<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#0b1711"/><stop offset="1" stop-color="#040706"/>',
    "</linearGradient>",
    '<radialGradient id="glow" cx="50%" cy="50%" r="50%">',
    '<stop offset="0" stop-color="#ff6b76" stop-opacity="0.55"/><stop offset="0.45" stop-color="#ff6b76" stop-opacity="0.14"/><stop offset="1" stop-color="#ff6b76" stop-opacity="0"/>',
    "</radialGradient>",
    '<radialGradient id="lamp" cx="50%" cy="50%" r="50%">',
    '<stop offset="0" stop-color="#dcffe8" stop-opacity="0.7"/><stop offset="1" stop-color="#dcffe8" stop-opacity="0"/>',
    "</radialGradient>",
    '<radialGradient id="vig" cx="50%" cy="46%" r="72%">',
    '<stop offset="0.45" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.78"/>',
    "</radialGradient>",
    '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch"/>',
    '<feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.075"/></feComponentTransfer></filter>',
    '<filter id="soft"><feGaussianBlur stdDeviation="22"/></filter>',
    "</defs>"
  ].join("");

  function svg(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" preserveAspectRatio="xMidYMid slice">' + DEFS + inner + "</svg>";
  }

  function grain() {
    return '<rect width="800" height="1100" filter="url(#grain)" opacity="0.85"/>' +
      '<rect width="800" height="1100" fill="url(#vig)"/>';
  }

  var ART = {};

  ART.corridor = svg(
    '<rect width="800" height="1100" fill="url(#bg)"/>' +
    '<polygon points="0,0 800,0 618,180 182,180" fill="#070d0a"/>' +
    '<polygon points="0,1100 800,1100 552,760 248,760" fill="url(#floor)"/>' +
    '<polygon points="0,0 182,180 248,760 0,1100" fill="#08100c"/>' +
    '<polygon points="800,0 618,180 552,760 800,1100" fill="#09120d"/>' +
    '<g stroke="#16261d" stroke-width="1" opacity="0.52">' +
    '<path d="M182 180 L248 760 M618 180 L552 760 M0 0 L182 180 M800 0 L618 180 M0 1100 L248 760 M800 1100 L552 760"/>' +
    '<path d="M80 260 L720 260 M60 380 L740 380 M30 520 L770 520 M10 660 L790 660"/>' +
    "</g>" +
    '<g fill="#0a120e" stroke="#1c2c23" stroke-width="2">' +
    '<rect x="96" y="330" width="126" height="360" rx="3"/>' +
    '<rect x="578" y="330" width="126" height="360" rx="3"/>' +
    '<rect x="122" y="740" width="92" height="240" rx="3"/>' +
    '<rect x="586" y="740" width="92" height="240" rx="3"/>' +
    "</g>" +
    '<g stroke="#2b4335" stroke-width="1" opacity="0.6">' +
    '<path d="M110 360 L110 660 M150 350 L150 670 M210 350 L210 670 M590 360 L590 660 M640 350 L640 670 M700 350 L700 670"/>' +
    "</g>" +
    '<ellipse cx="400" cy="455" rx="210" ry="230" fill="url(#glow)" opacity="0.65"/>' +
    '<rect x="330" y="250" width="140" height="430" rx="4" fill="#0d0809" stroke="#51242b" stroke-width="3"/>' +
    '<rect x="344" y="266" width="112" height="398" rx="2" fill="#080506" stroke="#2e161b"/>' +
    '<text x="400" y="318" text-anchor="middle" fill="#ff5b6a" font-family="Consolas, monospace" font-size="30" opacity="0.95">307</text>' +
    '<circle cx="400" cy="300" r="52" fill="none" stroke="#ff5b6a" stroke-width="1" opacity="0.4"/>' +
    '<g fill="url(#lamp)">' +
    '<ellipse cx="250" cy="118" rx="120" ry="44"/><ellipse cx="550" cy="118" rx="120" ry="44"/>' +
    '<ellipse cx="330" cy="212" rx="70" ry="26"/><ellipse cx="470" cy="212" rx="70" ry="26"/>' +
    "</g>" +
    '<g fill="#d8ffe4" opacity="0.8"><rect x="238" y="112" width="24" height="5" rx="2"/><rect x="538" y="112" width="24" height="5" rx="2"/><rect x="318" y="208" width="24" height="4" rx="2"/><rect x="458" y="208" width="24" height="4" rx="2"/></g>' +
    '<g fill="#9fb9a8" opacity="0.35"><circle cx="210" cy="420" r="2"/><circle cx="580" cy="500" r="1.6"/><circle cx="300" cy="700" r="1.4"/><circle cx="520" cy="650" r="2.2"/></g>' +
    '<rect x="0" y="1060" width="800" height="40" fill="#030504"/>' +
    grain()
  );

  ART.classroom = svg(
    '<rect width="800" height="1100" fill="url(#bg)"/>' +
    '<rect x="0" y="0" width="800" height="760" fill="#0a120e"/>' +
    '<polygon points="0,760 800,760 800,1100 0,1100" fill="#08100c"/>' +
    '<rect x="96" y="170" width="608" height="290" rx="6" fill="#0c1a13" stroke="#223a2d" stroke-width="4"/>' +
    '<text x="140" y="270" fill="#7d9989" font-family="SimSun, serif" font-size="30" opacity="0.85">22:30 后，本楼只有四层。</text>' +
    '<text x="140" y="330" fill="#ff5b6a" font-family="SimSun, serif" font-size="26" opacity="0.72">不要按第二次。</text>' +
    '<text x="140" y="410" fill="#425a4b" font-family="SimSun, serif" font-size="20">祝你晚安。</text>' +
    '<rect x="610" y="110" width="110" height="50" rx="8" fill="#0b1711" stroke="#223a2d"/>' +
    '<text x="665" y="143" text-anchor="middle" fill="#ff5b6a" font-family="Consolas, monospace" font-size="20">22:30</text>' +
    '<g fill="#0d1712" stroke="#1d3026" stroke-width="2">' +
    '<rect x="40" y="250" width="60" height="260"/><rect x="700" y="250" width="60" height="260"/>' +
    "</g>" +
    '<g stroke="#263d30" stroke-width="2" fill="#0b1410">' +
    '<polygon points="90,880 340,820 400,960 90,1040"/>' +
    '<polygon points="460,820 710,880 710,1040 400,960"/>' +
    '<polygon points="180,740 400,700 450,790 200,830"/>' +
    '<polygon points="400,700 620,740 600,830 450,790"/>' +
    '<polygon points="260,610 400,580 430,650 280,680"/>' +
    "</g>" +
    '<g fill="#101d16" stroke="#2b4637" stroke-width="2">' +
    '<rect x="80" y="760" width="240" height="20" rx="4"/><rect x="480" y="760" width="240" height="20" rx="4"/>' +
    '<rect x="150" y="640" width="220" height="18" rx="4"/>' +
    "</g>" +
    '<ellipse cx="486" cy="690" rx="170" ry="130" fill="url(#lamp)" opacity="0.55"/>' +
    '<rect x="440" y="720" width="90" height="24" rx="4" fill="#241417" stroke="#5b2a31" stroke-width="2"/>' +
    '<circle cx="485" cy="706" r="7" fill="#ff5b6a" opacity="0.85"/>' +
    '<rect x="0" y="1060" width="800" height="40" fill="#030504"/>' +
    grain()
  );

  ART.stairs = svg(
    '<rect width="800" height="1100" fill="url(#bg)"/>' +
    '<polygon points="0,0 800,0 800,1100 0,1100" fill="#050b08"/>' +
    '<g fill="#0b1510" stroke="#1c3025" stroke-width="2">' +
    '<polygon points="80,1100 720,1100 620,960 180,960"/>' +
    '<polygon points="180,960 620,960 548,840 252,840"/>' +
    '<polygon points="252,840 548,840 494,740 306,740"/>' +
    '<polygon points="306,740 494,740 454,660 346,660"/>' +
    '<polygon points="346,660 454,660 426,600 374,600"/>' +
    "</g>" +
    '<g stroke="#2a4736" stroke-width="1" opacity="0.6">' +
    '<path d="M80 1100 L720 1100 M180 960 L620 960 M252 840 L548 840 M306 740 L494 740 M346 660 L454 660"/>' +
    "</g>" +
    '<polygon points="700,1100 800,1100 800,200 720,300" fill="#07100b"/>' +
    '<path d="M710 1100 L740 320" stroke="#314c3c" stroke-width="5" opacity="0.5"/>' +
    '<path d="M690 880 L736 880 M700 700 L734 700 M712 530 L732 530" stroke="#263d30" stroke-width="4"/>' +
    '<rect x="510" y="320" width="170" height="90" rx="8" fill="#0d1210" stroke="#3b2226" stroke-width="2"/>' +
    '<text x="595" y="365" text-anchor="middle" fill="#ff5b6a" font-family="Consolas, monospace" font-size="30">B1</text>' +
    '<text x="595" y="393" text-anchor="middle" fill="#8c5a5f" font-family="SimSun, serif" font-size="15">按一次</text>' +
    '<ellipse cx="420" cy="180" rx="240" ry="180" fill="url(#glow)" opacity="0.35"/>' +
    '<rect x="0" y="0" width="800" height="260" fill="#020403" opacity="0.55"/>' +
    grain()
  );

  ART.mirror = svg(
    '<rect width="800" height="1100" fill="#07100f"/>' +
    '<rect x="110" y="150" width="580" height="700" rx="12" fill="#142421" stroke="#3b5a50" stroke-width="10"/>' +
    '<rect x="140" y="180" width="520" height="640" rx="6" fill="#0a1618"/>' +
    '<linearGradient id="mir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16302e"/><stop offset="0.5" stop-color="#0b1919"/><stop offset="1" stop-color="#1d3a36"/></linearGradient>' +
    '<rect x="140" y="180" width="520" height="640" rx="6" fill="url(#mir)" opacity="0.9"/>' +
    '<ellipse cx="400" cy="470" rx="130" ry="220" fill="#050b0a" opacity="0.72"/>' +
    '<path d="M300 640 Q400 520 500 640 L500 760 L300 760 Z" fill="#050b0a" opacity="0.85"/>' +
    '<circle cx="400" cy="340" r="80" fill="#050b0a" opacity="0.9"/>' +
    '<circle cx="372" cy="330" r="10" fill="#d9ffe5" opacity="0.4"/><circle cx="428" cy="330" r="10" fill="#d9ffe5" opacity="0.4"/>' +
    '<g stroke="#a8ded0" stroke-width="2" opacity="0.5">' +
    '<path d="M140 360 L660 360" stroke-opacity="0.2"/><path d="M140 560 L660 560" stroke-opacity="0.15"/>' +
    "</g>" +
    '<g stroke="#bfe9dd" stroke-width="3" opacity="0.5" fill="none">' +
    '<path d="M300 220 L380 380 L330 520 L430 640"/>' +
    '<path d="M380 380 L520 300 M330 520 L500 600 M430 640 L430 760"/>' +
    "</g>" +
    '<g fill="#bfe9dd" opacity="0.25">' +
    '<circle cx="250" cy="260" r="3"/><circle cx="520" cy="240" r="2"/><circle cx="560" cy="520" r="4"/><circle cx="210" cy="620" r="2"/>' +
    "</g>" +
    '<text x="400" y="960" text-anchor="middle" fill="#6f9587" font-family="SimSun, serif" font-size="28" letter-spacing="8">消 防 镜</text>' +
    '<ellipse cx="400" cy="500" rx="300" ry="360" fill="url(#vig)"/>' +
    grain()
  );

  ART.lobby = svg(
    '<rect width="800" height="1100" fill="url(#bg)"/>' +
    '<rect x="0" y="0" width="800" height="520" fill="#0a120e"/>' +
    '<rect x="0" y="520" width="800" height="580" fill="#08100c"/>' +
    '<polygon points="0,520 800,520 800,1100 0,1100" fill="url(#floor)"/>' +
    '<rect x="60" y="180" width="300" height="300" fill="#0b1712" stroke="#223a2d" stroke-width="4"/>' +
    '<rect x="80" y="200" width="260" height="260" fill="#050b08" stroke="#1b2e24"/>' +
    '<text x="210" y="345" text-anchor="middle" fill="#6d897a" font-family="SimSun, serif" font-size="24">保 安 室</text>' +
    '<rect x="420" y="200" width="300" height="220" fill="#0a1410" stroke="#223a2d" stroke-width="2"/>' +
    '<text x="570" y="250" text-anchor="middle" fill="#8aa898" font-family="SimSun, serif" font-size="20">夜间巡查记录</text>' +
    '<text x="570" y="300" text-anchor="middle" fill="#627c6d" font-family="SimSun, serif" font-size="14">22:30 后，请勿锁门</text>' +
    '<text x="570" y="330" text-anchor="middle" fill="#627c6d" font-family="SimSun, serif" font-size="14">等一个学生把话说完</text>' +
    '<rect x="430" y="350" width="80" height="110" fill="#2a1a1d" stroke="#5a2a31"/>' +
    '<text x="470" y="405" text-anchor="middle" fill="#ff5b6a" font-family="SimSun, serif" font-size="12">红笔</text>' +
    '<rect x="120" y="620" width="560" height="120" rx="6" fill="#0d1913" stroke="#2b4637" stroke-width="3"/>' +
    '<rect x="150" y="660" width="500" height="10" rx="4" fill="#16281f"/>' +
    '<rect x="250" y="500" width="300" height="130" fill="#09120d" stroke="#1c3025"/>' +
    '<text x="400" y="575" text-anchor="middle" fill="#486154" font-family="Consolas, monospace" font-size="18">22:07</text>' +
    '<rect x="140" y="120" width="520" height="300" fill="#040a07" opacity="0.4"/>' +
    '<g stroke="#4d7d6b" stroke-width="2" opacity="0.35">' +
    '<path d="M120 180 L200 300 M180 160 L260 300 M500 170 L430 290 M560 160 L490 300 M620 180 L550 300"/>' +
    "</g>" +
    '<ellipse cx="400" cy="380" rx="360" ry="220" fill="url(#lamp)" opacity="0.25"/>' +
    grain()
  );

  ART.rain = svg(
    '<rect width="800" height="1100" fill="#050a08"/>' +
    '<rect x="0" y="0" width="800" height="620" fill="#07100c"/>' +
    '<rect x="0" y="620" width="800" height="480" fill="#08110d"/>' +
    '<g fill="#0b1712" stroke="#1b3025" stroke-width="2">' +
    '<rect x="120" y="220" width="560" height="400" rx="6"/>' +
    '<rect x="150" y="250" width="500" height="340" rx="3" fill="#050b08"/>' +
    "</g>" +
    '<text x="400" y="330" text-anchor="middle" fill="#7c9c8a" font-family="SimSun, serif" font-size="27">第四教学楼</text>' +
    '<text x="400" y="380" text-anchor="middle" fill="#4e6b5b" font-family="SimSun, serif" font-size="15">晚自习结束后，请勿逗留</text>' +
    '<g stroke="#9fd7bd" stroke-width="1.5" opacity="0.28">' +
    '<path d="M80 60 L40 240 M180 40 L130 220 M280 70 L230 250 M380 30 L330 210 M480 60 L430 240 M580 40 L530 220 M680 80 L630 260"/>' +
    "</g>" +
    '<ellipse cx="210" cy="640" rx="140" ry="50" fill="#b8ffd8" opacity="0.08" filter="url(#soft)"/>' +
    '<path d="M300 1100 L340 760 L460 760 L520 1100 Z" fill="#08100b"/>' +
    '<ellipse cx="400" cy="920" rx="220" ry="90" fill="#5a8f78" opacity="0.08"/>' +
    grain()
  );

  ART.photoLinwan = svg(
    '<rect width="800" height="1100" fill="#141210"/>' +
    '<rect x="36" y="36" width="728" height="1028" fill="#1b1712" stroke="#b9b1a0" stroke-width="16"/>' +
    '<rect x="64" y="64" width="672" height="972" fill="#362f26"/>' +
    '<rect x="64" y="64" width="672" height="500" fill="#4b4436"/>' +
    '<rect x="64" y="564" width="672" height="472" fill="#2a2620"/>' +
    '<g fill="#171512">' +
    '<ellipse cx="340" cy="760" rx="54" ry="150"/>' +
    '<circle cx="340" cy="585" r="42"/>' +
    '<ellipse cx="462" cy="780" rx="48" ry="135"/>' +
    '<circle cx="462" cy="615" r="36"/>' +
    "</g>" +
    '<path d="M250 690 Q400 520 560 690 L560 730 Q400 640 250 730 Z" fill="#151311" opacity="0.9"/>' +
    '<path d="M400 600 L400 720" stroke="#151311" stroke-width="10"/>' +
    '<g stroke="#b8c9c0" stroke-width="2" opacity="0.3">' +
    '<path d="M100 100 L60 380 M200 80 L160 360 M300 110 L260 390 M500 90 L460 370 M620 120 L580 400 M700 100 L660 380"/>' +
    "</g>" +
    '<text x="650" y="1010" text-anchor="end" fill="#8c8272" font-family="SimSun, serif" font-size="20" opacity="0.8">雨夜 · 22:30</text>' +
    '<rect x="64" y="64" width="672" height="972" filter="url(#grain)" opacity="0.8"/>' +
    "</svg>"
  );

  ART.photo307 = svg(
    '<rect width="800" height="1100" fill="#0a0708"/>' +
    '<rect x="170" y="80" width="460" height="940" rx="5" fill="#1a1113" stroke="#4e2a2f" stroke-width="8"/>' +
    '<rect x="200" y="110" width="400" height="880" fill="#0e0a0b"/>' +
    '<text x="400" y="350" text-anchor="middle" fill="#ff5b6a" font-family="Consolas, monospace" font-size="120" opacity="0.9">307</text>' +
    '<circle cx="400" cy="480" r="58" fill="#7e222c" stroke="#ff5b6a" stroke-width="3"/>' +
    '<text x="400" y="490" text-anchor="middle" fill="#ffc7cc" font-family="SimSun, serif" font-size="26">307</text>' +
    '<rect x="200" y="930" width="400" height="60" fill="#2a0c10" opacity="0.8"/>' +
    '<ellipse cx="400" cy="960" rx="220" ry="46" fill="url(#glow)"/>' +
    '<g stroke="#9b6a70" stroke-width="1" opacity="0.3">' +
    '<path d="M250 180 L340 520 M300 130 L260 900 M560 200 L500 600 M600 160 L560 940"/>' +
    "</g>" +
    grain()
  );

  ART.ending = svg(
    '<rect width="800" height="1100" fill="#050b08"/>' +
    '<rect x="0" y="0" width="800" height="560" fill="#08110d"/>' +
    '<rect x="0" y="560" width="800" height="540" fill="#030707"/>' +
    '<path d="M0 620 L800 620" stroke="#294235" stroke-width="2" opacity="0.5"/>' +
    '<g stroke="#b7ffcb" stroke-width="1.5" opacity="0.22">' +
    '<path d="M80 30 L30 330 M170 10 L120 310 M260 40 L210 320 M350 20 L300 300 M440 50 L390 330 M530 20 L480 300 M620 40 L570 320 M710 20 L660 300"/>' +
    "</g>" +
    '<ellipse cx="400" cy="700" rx="260" ry="80" fill="#b7ffcb" opacity="0.06" filter="url(#soft)"/>' +
    '<path d="M330 1100 L360 820 L440 820 L470 1100 Z" fill="#0a1510"/>' +
    '<text x="400" y="1000" text-anchor="middle" fill="#6f9587" font-family="SimSun, serif" font-size="22" opacity="0.7">雨会停的。</text>' +
    grain()
  );

  ART.wallpaper = svg(
    '<defs>' +
    '<linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#31445f"/><stop offset="0.38" stop-color="#687d99"/><stop offset="0.65" stop-color="#c9a295"/><stop offset="0.82" stop-color="#efd0af"/><stop offset="1" stop-color="#f6e2c8"/>' +
    "</linearGradient>" +
    '<linearGradient id="wm1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#415269"/><stop offset="1" stop-color="#263545"/></linearGradient>' +
    '<linearGradient id="wm2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3d50"/><stop offset="1" stop-color="#1a2836"/></linearGradient>' +
    '<linearGradient id="wm3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2c3b"/><stop offset="1" stop-color="#101b26"/></linearGradient>' +
    "</defs>" +
    '<rect width="800" height="1100" fill="url(#wsky)"/>' +
    '<circle cx="560" cy="690" r="120" fill="#ffe7c7" opacity="0.32" filter="url(#soft)"/>' +
    '<circle cx="560" cy="690" r="52" fill="#fff0d8" opacity="0.85"/>' +
    '<g fill="#fff4e5" opacity="0.26">' +
    '<ellipse cx="210" cy="300" rx="120" ry="26"/><ellipse cx="300" cy="330" rx="80" ry="18"/>' +
    '<ellipse cx="590" cy="250" rx="145" ry="24"/><ellipse cx="500" cy="280" rx="80" ry="16"/>' +
    "</g>" +
    '<g fill="#ffe9d1" opacity="0.8"><circle cx="130" cy="120" r="1.6"/><circle cx="250" cy="80" r="1.2"/><circle cx="420" cy="150" r="1.4"/><circle cx="620" cy="110" r="1.1"/><circle cx="710" cy="220" r="1.6"/><circle cx="90" cy="250" r="1.2"/></g>' +
    '<g stroke="#36485c" stroke-width="2" fill="none" opacity="0.55"><path d="M150 500 q10 -8 20 0 q10 -8 20 0"/><path d="M230 540 q8 -6 16 0 q8 -6 16 0"/></g>' +
    '<path d="M0 760 L120 650 L220 700 L330 610 L440 700 L540 660 L660 720 L800 650 L800 1100 L0 1100 Z" fill="url(#wm1)" opacity="0.92"/>' +
    '<path d="M0 850 L150 760 L260 810 L380 730 L500 800 L620 760 L760 820 L800 800 L800 1100 L0 1100 Z" fill="url(#wm2)"/>' +
    '<path d="M0 980 L140 900 L280 950 L420 880 L560 940 L700 890 L800 930 L800 1100 L0 1100 Z" fill="url(#wm3)"/>' +
    '<path d="M0 1040 Q200 1000 400 1015 T800 1030 L800 1100 L0 1100 Z" fill="#0d1720"/>' +
    '<rect width="800" height="1100" filter="url(#grain)" opacity="0.28"/>' +
    '<rect width="800" height="1100" fill="url(#vig)" opacity="0.45"/>'
  );

  /* 手机拍下的“307 教室门”：教学楼走廊 + 门 + 夜拍颗粒 */
  ART.photoDoor307 = svg(
    '<defs>' +
    '<linearGradient id="pwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5045"/><stop offset="0.55" stop-color="#353a31"/><stop offset="1" stop-color="#20251f"/></linearGradient>' +
    '<linearGradient id="pfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4c40"/><stop offset="1" stop-color="#1c1f1a"/></linearGradient>' +
    '<linearGradient id="pdoor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b5139"/><stop offset="0.5" stop-color="#4b3928"/><stop offset="1" stop-color="#2c2118"/></linearGradient>' +
    '<linearGradient id="pglass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26342d"/><stop offset="0.45" stop-color="#101815"/><stop offset="1" stop-color="#080d0a"/></linearGradient>' +
    '<radialGradient id="plight"><stop offset="0" stop-color="#eaffd9" stop-opacity="0.65"/><stop offset="1" stop-color="#eaffd9" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="pvig" cx="50%" cy="45%" r="72%"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>' +
    "</defs>" +
    '<rect width="800" height="1100" fill="#181d18"/>' +
    '<polygon points="0,0 800,0 600,190 200,190" fill="#121712"/>' +
    '<polygon points="0,1100 800,1100 570,760 230,760" fill="url(#pfloor)"/>' +
    '<polygon points="0,0 200,190 230,760 0,1100" fill="#3b3f35"/>' +
    '<polygon points="800,0 600,190 570,760 800,1100" fill="#343930"/>' +
    '<polygon points="200,190 600,190 570,760 230,760" fill="url(#pwall)"/>' +
    '<g stroke="#1d231d" stroke-width="1.5" opacity="0.5">' +
    '<path d="M200 190 L230 760 M600 190 L570 760 M0 0 L200 190 M800 0 L600 190 M0 1100 L230 760 M800 1100 L570 760"/>' +
    '<path d="M60 300 L740 300 M40 470 L760 470 M20 640 L780 640"/>' +
    "</g>" +
    /* left / right classroom doors */
    '<g fill="#2b3129" stroke="#171d17" stroke-width="3">' +
    '<rect x="30" y="330" width="150" height="360" rx="3"/><rect x="620" y="330" width="150" height="360" rx="3"/>' +
    "</g>" +
    '<g fill="#0c110d" stroke="#444b3e" stroke-width="2">' +
    '<rect x="50" y="350" width="110" height="150" rx="2"/><rect x="640" y="350" width="110" height="150" rx="2"/>' +
    "</g>" +
    '<g fill="#586050" opacity="0.7"><rect x="62" y="512" width="88" height="4"/><rect x="650" y="512" width="88" height="4"/><rect x="62" y="530" width="62" height="4"/><rect x="650" y="530" width="62" height="4"/></g>' +
    /* floor tiles + reflections */
    '<g stroke="#5b5d4d" stroke-width="1" opacity="0.25">' +
    '<path d="M230 760 L570 760 M210 830 L590 830 M190 910 L610 910 M170 1000 L630 1000 M150 1100 L650 1100"/>' +
    '<path d="M300 760 L270 1100 M400 760 L400 1100 M500 760 L530 1100 M350 760 L330 1100 M450 760 L470 1100"/>' +
    "</g>" +
    '<ellipse cx="400" cy="860" rx="190" ry="80" fill="#c7d9b5" opacity="0.06" filter="url(#soft)"/>' +
    /* fluorescent lights */
    '<g fill="url(#plight)" filter="url(#soft)">' +
    '<ellipse cx="230" cy="110" rx="140" ry="48"/><ellipse cx="570" cy="110" rx="140" ry="48"/>' +
    '<ellipse cx="300" cy="210" rx="80" ry="26"/><ellipse cx="500" cy="210" rx="80" ry="26"/>' +
    "</g>" +
    '<g fill="#f2ffe8" opacity="0.85"><rect x="210" y="104" width="40" height="7" rx="3"/><rect x="550" y="104" width="40" height="7" rx="3"/><rect x="286" y="206" width="28" height="5" rx="2"/><rect x="486" y="206" width="28" height="5" rx="2"/></g>' +
    /* the 307 door */
    '<ellipse cx="400" cy="490" rx="180" ry="240" fill="url(#plight)" opacity="0.45"/>' +
    '<rect x="312" y="242" width="176" height="520" rx="4" fill="#2d241b" stroke="#786044" stroke-width="5"/>' +
    '<rect x="330" y="260" width="140" height="484" rx="2" fill="url(#pdoor)" stroke="#211a13" stroke-width="3"/>' +
    '<rect x="348" y="286" width="104" height="128" rx="2" fill="url(#pglass)" stroke="#1c1711" stroke-width="3"/>' +
    '<rect x="348" y="436" width="104" height="250" rx="2" fill="#3b2d22" stroke="#241b14" stroke-width="2"/>' +
    '<rect x="362" y="452" width="76" height="6" rx="3" fill="#6a5139" opacity="0.55"/>' +
    '<rect x="362" y="476" width="76" height="6" rx="3" fill="#6a5139" opacity="0.45"/>' +
    '<rect x="362" y="510" width="76" height="6" rx="3" fill="#6a5139" opacity="0.4"/>' +
    '<rect x="362" y="544" width="76" height="6" rx="3" fill="#6a5139" opacity="0.35"/>' +
    '<circle cx="446" cy="452" r="5" fill="#b9a37b"/><rect x="438" y="452" width="16" height="3" rx="1" fill="#a9946c"/>' +
    '<rect x="330" y="776" width="140" height="8" fill="#ffd9a1" opacity="0.5"/>' +
    /* 307 plate */
    '<rect x="352" y="300" width="96" height="42" rx="4" fill="#141816" stroke="#6f7a65" stroke-width="2"/>' +
    '<text x="400" y="331" text-anchor="middle" fill="#d9e5cf" font-family="Consolas, monospace" font-size="28" letter-spacing="3">307</text>' +
    /* taped red rule paper */
    '<g transform="rotate(-1.5 472 520)">' +
    '<rect x="430" y="500" width="96" height="120" rx="2" fill="#d8c7ad" opacity="0.92"/>' +
    '<g stroke="#8d2b31" stroke-width="1.6" opacity="0.85"><path d="M442 520 h72 M442 538 h64 M442 556 h72 M442 574 h58 M442 592 h66"/></g>' +
    '<rect x="438" y="514" width="18" height="4" fill="#8d2b31" opacity="0.7"/>' +
    '</g>' +
    /* frame + exposure */
    '<rect x="0" y="0" width="800" height="1100" fill="url(#pvig)"/>' +
    '<rect width="800" height="1100" filter="url(#grain)" opacity="0.62"/>' +
    '<text x="748" y="1040" text-anchor="end" fill="#f2c98e" opacity="0.85" font-family="Consolas, monospace" font-size="22" letter-spacing="2">22:07</text>' +
    '<text x="748" y="1068" text-anchor="end" fill="#d7c6a7" opacity="0.6" font-family="Consolas, monospace" font-size="14" letter-spacing="1">F/1.8 · ISO 1600</text>'
  );

  /* 手机拍下的同学录：309 靠窗座 */
  ART.notebook = svg(
    '<defs>' +
    '<linearGradient id="ndesk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#171a15"/><stop offset="1" stop-color="#080b08"/></linearGradient>' +
    '<linearGradient id="npaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d0bd"/><stop offset="1" stop-color="#b8ab94"/></linearGradient>' +
    "</defs>" +
    '<rect width="800" height="1100" fill="url(#ndesk)"/>' +
    '<ellipse cx="400" cy="540" rx="300" ry="380" fill="#e8ddbf" opacity="0.04" filter="url(#soft)"/>' +
    '<g transform="rotate(-4 400 560)">' +
    '<rect x="130" y="210" width="540" height="700" rx="4" fill="#8a7d69" opacity="0.4"/>' +
    '<rect x="118" y="196" width="540" height="700" rx="3" fill="url(#npaper)"/>' +
    '<rect x="118" y="196" width="540" height="700" rx="3" fill="none" stroke="#6e6251" stroke-width="2"/>' +
    '<g stroke="#938974" stroke-width="1.2" opacity="0.55">' +
    '<path d="M160 300 h456 M160 340 h456 M160 380 h456 M160 420 h456 M160 460 h456 M160 500 h456 M160 540 h456 M160 580 h456 M160 620 h456 M160 660 h456 M160 700 h456 M160 740 h456 M160 780 h456"/>' +
    "</g>" +
    '<text x="180" y="282" fill="#5c5142" font-family="SimSun, serif" font-size="20" letter-spacing="2">同学录</text>' +
    '<text x="180" y="640" fill="#3f3a32" font-family="SimSun, serif" font-size="22">结果出来那天，309 靠窗座。</text>' +
    '<text x="180" y="686" fill="#3f3a32" font-family="SimSun, serif" font-size="22">谁先到谁占位。</text>' +
    '<text x="180" y="732" fill="#3f3a32" font-family="SimSun, serif" font-size="22">材料带上，没过也带上。</text>' +
    '<text x="180" y="796" fill="#7c4a45" font-family="SimSun, serif" font-size="18">——林晚</text>' +
    '<path d="M164 260 C 230 240, 300 250, 360 238" stroke="#b8a98d" stroke-width="2" fill="none" opacity="0.7"/>' +
    "</g>" +
    '<rect width="800" height="1100" filter="url(#grain)" opacity="0.55"/>' +
    '<rect width="800" height="1100" fill="url(#vig)"/>' +
    '<text x="748" y="1040" text-anchor="end" fill="#f2c98e" opacity="0.8" font-family="Consolas, monospace" font-size="20">22:11</text>'
  );

  window.ART = ART;
})();


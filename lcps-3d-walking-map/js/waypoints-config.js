/* ============================================================================
   站點照片與動線設定檔 (Waypoints & Real Photo Configuration)
   ----------------------------------------------------------------------------
   【如何替換為您的實拍照片？】
   只要將實拍照片放入 assets/photos/ 資料夾並依下列檔名命名：
     - 01-gate.jpg          (站點 1：校門口入口)
     - 02-breezeway.jpg     (站點 2：鷺江樓 1F 穿堂)
     - 03-track.jpg         (站點 3：穿出穿堂看見操場與研究大樓)
     - 04-walkway.jpg       (站點 4：沿途步道／轉彎處)
     - 05-research-1f.jpg   (站點 5：研究大樓 1F 入口／司令台／健康中心)
     - 06-elevator.jpg      (站點 6：研究大樓 1F 電梯口)
     - 07-bade-elevator.jpg (選用：八德樓透明無障礙電梯與風雨走廊)
   若某張照片尚未放入，系統會自動顯示內建地標示意圖，不會出現破圖！
   ============================================================================ */

window.LCPSConfig = (function () {
  function makeSvgUrl(svgBody) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">${svgBody}</svg>`
    );
  }

  const FALLBACK_SVGS = {
    gate: makeSvgUrl(`
      <rect width="640" height="400" fill="#64748b"/>
      <rect y="260" width="640" height="140" fill="#475569"/>
      <rect x="60" y="60" width="520" height="200" fill="#b8cbc2"/>
      <rect x="190" y="155" width="260" height="105" fill="#1e293b"/>
      <rect x="460" y="185" width="150" height="65" fill="#5a2d1b"/>
      <text x="535" y="222" fill="#f8d675" font-size="14" font-family="sans-serif" font-weight="bold" text-anchor="middle">鷺江國民小學</text>
      <text x="320" y="360" fill="#ffffff" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">民族路 7 號校門口（可放入 assets/photos/01-gate.jpg）</text>
    `),
    breezeway: makeSvgUrl(`
      <rect width="640" height="400" fill="#1e293b"/>
      <polygon points="0,0 640,0 560,110 80,110" fill="#94a3b8"/>
      <polygon points="0,400 640,400 540,220 100,220" fill="#7c2d3a"/>
      <g stroke="#ffffff" stroke-width="3" opacity="0.85">
        <line x1="160" y1="220" x2="90" y2="400"/><line x1="240" y1="220" x2="210" y2="400"/>
        <line x1="320" y1="220" x2="320" y2="400"/><line x1="400" y1="220" x2="430" y2="400"/>
        <line x1="480" y1="220" x2="550" y2="400"/>
      </g>
      <rect x="80" y="110" width="480" height="110" fill="#bae6fd"/>
      <rect x="275" y="110" width="90" height="230" rx="18" fill="#2e8b47"/>
      <ellipse cx="315" cy="215" rx="26" ry="10" fill="#fff"/>
      <rect x="235" y="118" width="170" height="72" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="5"/>
      <rect x="245" y="128" width="150" height="52" fill="#0f4c5c"/>
      <text x="320" y="150" fill="#fef08a" font-size="14" font-family="sans-serif" font-weight="bold" text-anchor="middle">歡迎蒞臨鷺江國小研習</text>
      <text x="320" y="170" fill="#e2e8f0" font-size="11" font-family="sans-serif" text-anchor="middle">直行穿過操場前往研究大樓</text>
      <text x="320" y="380" fill="#fde68a" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">鷺江樓 1F 穿堂：酒紅六道室內跑道・白鷺鷥馬賽克柱</text>
    `),
    track: makeSvgUrl(`
      <rect width="640" height="400" fill="#38bdf8"/>
      <rect y="200" width="640" height="200" fill="#1b6dc1"/>
      <ellipse cx="320" cy="325" rx="295" ry="90" fill="#4fb3df" stroke="#fff" stroke-width="4"/>
      <rect x="210" y="275" width="220" height="80" fill="#c86764" stroke="#fff" stroke-width="3"/>
      <rect x="130" y="55" width="380" height="150" fill="#ebd7d7" stroke="#9f7a7a" stroke-width="2"/>
      <g fill="#d8a8a8">
        <rect x="158" y="55" width="62" height="46"/><rect x="242" y="55" width="62" height="46"/>
        <rect x="326" y="55" width="62" height="46"/><rect x="410" y="55" width="62" height="46"/>
      </g>
      <g fill="#334155" stroke="#fff" stroke-width="3">
        <circle cx="189" cy="78" r="14"/><circle cx="273" cy="78" r="14"/>
        <circle cx="357" cy="78" r="14"/><circle cx="441" cy="78" r="14"/>
      </g>
      <text x="320" y="132" fill="#4a3535" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle" letter-spacing="28">研究大樓</text>
      <text x="320" y="382" fill="#ffffff" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">藍色六道操場正對面即為 7F 粉白色「研究大樓」</text>
    `),
    walkway: makeSvgUrl(`
      <rect width="640" height="400" fill="#60a5fa"/>
      <rect y="210" width="640" height="190" fill="#b87966"/>
      <polygon points="0,210 260,210 140,400 0,400" fill="#1b6dc1"/>
      <rect x="420" y="80" width="200" height="160" fill="#e2c3a4"/>
      <rect x="150" y="45" width="240" height="175" fill="#ebd7d7"/>
      <path d="M 330 370 Q 340 290 310 230" fill="none" stroke="#34d399" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 10"/>
      <polygon points="310,215 296,242 324,242" fill="#34d399"/>
      <text x="320" y="382" fill="#ffffff" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">沿操場東側紅磚步道前行，右為耘愛樓、正前為研究大樓</text>
    `),
    research1f: makeSvgUrl(`
      <rect width="640" height="400" fill="#ebd7d7"/>
      <rect y="290" width="640" height="110" fill="#1b6dc1"/>
      <rect x="30" y="95" width="350" height="195" fill="#3f3a40"/>
      <g fill="#d8a8a8">
        <rect x="30" y="95" width="22" height="195"/><rect x="140" y="95" width="22" height="195"/>
        <rect x="250" y="95" width="22" height="195"/><rect x="360" y="95" width="22" height="195"/>
      </g>
      <rect x="172" y="106" width="66" height="26" rx="4" fill="#111827"/>
      <text x="205" y="125" fill="#ff3b3b" font-size="16" font-family="monospace" font-weight="bold" text-anchor="middle">09:30</text>
      <rect x="392" y="95" width="135" height="195" fill="#f1ece6" stroke="#94a3b8" stroke-width="2"/>
      <rect x="415" y="140" width="90" height="34" rx="5" fill="#047857"/>
      <text x="460" y="163" fill="#fff" font-size="15" font-family="sans-serif" font-weight="bold" text-anchor="middle">健康中心</text>
      <rect x="536" y="105" width="84" height="185" fill="#1e293b"/>
      <rect x="530" y="75" width="96" height="30" rx="5" fill="#0f766e"/>
      <text x="578" y="95" fill="#fde68a" font-size="13" font-family="sans-serif" font-weight="bold" text-anchor="middle">1F 電梯入口</text>
      <text x="320" y="370" fill="#ffffff" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">研究大樓 1F：司令台（紅時鐘）→ 健康中心 → 右側電梯廳</text>
    `),
    elevator: makeSvgUrl(`
      <rect width="640" height="400" fill="#1e293b"/>
      <rect x="180" y="70" width="280" height="270" rx="8" fill="#64748b"/>
      <rect x="205" y="115" width="112" height="225" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>
      <rect x="323" y="115" width="112" height="225" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>
      <rect x="275" y="78" width="90" height="28" rx="5" fill="#090d16"/>
      <text x="320" y="98" fill="#34d399" font-size="18" font-family="monospace" font-weight="bold" text-anchor="middle">1F ▲</text>
      <rect x="480" y="120" width="135" height="185" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <text x="547" y="148" fill="#7dd3fc" font-size="13" font-family="sans-serif" font-weight="bold" text-anchor="middle">研習常用樓層</text>
      <text x="547" y="176" fill="#fff" font-size="12" font-family="sans-serif" text-anchor="middle">7F 多功能會議室</text>
      <text x="547" y="202" fill="#fff" font-size="12" font-family="sans-serif" text-anchor="middle">6F 視聽・資訊教室</text>
      <text x="547" y="228" fill="#fff" font-size="12" font-family="sans-serif" text-anchor="middle">5F 輔導室・資訊</text>
      <text x="547" y="254" fill="#fff" font-size="12" font-family="sans-serif" text-anchor="middle">2F 英語情境教室</text>
      <text x="547" y="286" fill="#fde68a" font-size="11" font-family="sans-serif" text-anchor="middle">另可經風雨走廊往八德樓</text>
      <text x="320" y="378" fill="#6ee7b7" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">抵達研究大樓 1F 電梯口！歡迎參加研習</text>
    `),
    bade: makeSvgUrl(`
      <rect width="640" height="400" fill="#38bdf8"/>
      <rect y="260" width="640" height="140" fill="#1b6dc1"/>
      <rect x="80" y="70" width="310" height="190" fill="#edf1f5" stroke="#94a3b8" stroke-width="2"/>
      <rect x="330" y="55" width="68" height="205" fill="#56a3c9" fill-opacity="0.65" stroke="#334155" stroke-width="4"/>
      <rect x="342" y="150" width="44" height="50" fill="#fef08a" stroke="#f59e0b" stroke-width="2"/>
      <polygon points="398,175 620,175 620,192 398,192" fill="#d4b96a"/>
      <rect x="440" y="192" width="12" height="68" fill="#d4b96a"/>
      <rect x="540" y="192" width="12" height="68" fill="#d4b96a"/>
      <text x="210" y="115" fill="#1e3a5f" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle">八德樓</text>
      <text x="320" y="368" fill="#ffffff" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">黃色風雨走廊連接研究大樓左側與八德樓透明無障礙電梯</text>
    `)
  };

  // 優先嘗試載入 assets/photos/ 內的實拍照片，若檔案尚未上傳則自動退回內建示意圖
  const PHOTO_SLOTS = {
    gate: { primary: './assets/photos/01-gate.jpg', alt: './assets/photos/streetview.jpg', fallback: FALLBACK_SVGS.gate },
    breezeway: { primary: './assets/photos/02-breezeway.jpg', fallback: FALLBACK_SVGS.breezeway },
    track: { primary: './assets/photos/03-track.jpg', fallback: FALLBACK_SVGS.track },
    walkway: { primary: './assets/photos/04-walkway.jpg', fallback: FALLBACK_SVGS.walkway },
    research1f: { primary: './assets/photos/05-research-1f.jpg', fallback: FALLBACK_SVGS.research1f },
    elevator: { primary: './assets/photos/06-elevator.jpg', fallback: FALLBACK_SVGS.elevator },
    bade: { primary: './assets/photos/07-bade-elevator.jpg', fallback: FALLBACK_SVGS.bade }
  };

  function setImgWithFallback(imgEl, slotKey) {
    const slot = PHOTO_SLOTS[slotKey];
    if (!slot) return;
    const candidates = [slot.primary, slot.alt, slot.fallback].filter(Boolean);
    let idx = 0;
    imgEl.onerror = function () {
      idx++;
      if (idx < candidates.length) {
        imgEl.src = candidates[idx];
      } else {
        imgEl.onerror = null;
      }
    };
    imgEl.src = candidates[0];
  }

  const ROUTES = {
    standard: {
      id: 'standard',
      name: '路線 A：晴天快捷動線（繞行操場東側）',
      totalDist: 115,
      estTime: '約 1.5 分鐘',
      points: [
        [0, 1.7, 48.2],
        [0, 1.85, 42.2],
        [2.6, 2.0, 35.8],
        [2.9, 2.0, 29.0],
        [3.6, 1.7, 22.8],
        [15.0, 1.7, 21.5],
        [25.5, 1.7, 15.0],
        [28.5, 1.7, 1.0],
        [27.0, 1.7, -15.5],
        [21.0, 1.7, -24.5],
        [16.2, 1.7, -25.6],
        [23.2, 1.7, -26.5],
        [23.4, 1.7, -30.5],
        [23.4, 1.7, -33.0]
      ],
      waypoints: [
        {
          t: 0.0,
          num: '1',
          short: '民族路 7 號大門',
          dist: '0 m',
          title: '抵達鷺江國小校門口（民族路 7 號）',
          desc: '左側為警衛室（研習來賓可在此登記／洽詢），右側為「新北市蘆洲區鷺江國民小學」校名牆與彩虹彩繪牆。請由中央大門階梯步入鷺江樓 1F 穿堂。',
          photoSlot: 'gate',
          imgSource: '實景參考：Google 街景／assets/photos/01-gate.jpg',
          lookAt: [0, 2.4, 34]
        },
        {
          t: 0.16,
          num: '2',
          short: '鷺江樓 1F 穿堂',
          dist: '16 m',
          title: '直行穿過鷺江樓 1F 穿堂（酒紅室內跑道）',
          desc: '地板為六道酒紅色室內跑道，中央有「白鷺鷥綠林馬賽克圓柱」與懸掛式「歡迎研習電視牆」，左側牆柱設有校園導覽圖。順著紅跑道直行即可步出操場。',
          photoSlot: 'breezeway',
          imgSource: '實景參考：assets/photos/02-breezeway.jpg（未放圖時顯示示意圖）',
          lookAt: [0.5, 2.1, 24]
        },
        {
          t: 0.28,
          num: '3',
          short: '藍色操場入口',
          dist: '30 m',
          title: '步出穿堂・確認正對面 7F「研究大樓」',
          desc: '眼前即為藍色六道操場與中央紅藍彩繪籃球場。正對面 7 層樓高、頂樓帶有四個圓形窗孔的粉白色建築就是「研究大樓」。接下來向右微轉，沿操場東側步道繞行。',
          photoSlot: 'track',
          imgSource: '實景參考：assets/photos/03-track.jpg（未放圖時顯示示意圖）',
          lookAt: [8, 9.5, -30]
        },
        {
          t: 0.54,
          num: '4',
          short: '操場東側步道',
          dist: '64 m',
          title: '沿操場東側步道直行（避開球場活動區）',
          desc: '沿著操場外緣步道往北直行，左手邊為藍色操場，右手邊為中庭綠地與 5F 耘愛樓。順著步道轉進北側即抵達研究大樓一樓正面。',
          photoSlot: 'walkway',
          imgSource: '實景參考：assets/photos/04-walkway.jpg（未放圖時顯示示意圖）',
          lookAt: [14, 7.5, -32]
        },
        {
          t: 0.80,
          num: '5',
          short: '研究大樓 1F 樓下',
          dist: '98 m',
          title: '抵達研究大樓樓下（司令台・健康中心）',
          desc: '眼前為研究大樓 1F 司令台（上方有紅色 LED 數位時鐘）與無障礙斜坡。往右經過「健康中心」玻璃門，前方雨遮下（紅色消防栓旁）即為研究大樓 1F 電梯廳入口。',
          photoSlot: 'research1f',
          imgSource: '實景參考：assets/photos/05-research-1f.jpg（未放圖時顯示示意圖）',
          lookAt: [21.5, 2.2, -31]
        },
        {
          t: 1.0,
          num: '6',
          short: '研究大樓 1F 電梯口',
          dist: '115 m',
          title: '抵達研究大樓 1F 電梯口！準備上樓參加研習',
          desc: '您已順利抵達研究大樓樓下電梯口！常見研習場地：2F 英語情境教室、5F 輔導室／資訊教室、6F 視聽與資訊教室、7F 多功能會議室。右側已為您展開各樓層導覽。',
          photoSlot: 'elevator',
          imgSource: '實景參考：assets/photos/06-elevator.jpg（未放圖時顯示示意圖）',
          lookAt: [23.4, 1.85, -37.0]
        }
      ]
    },
    accessible: {
      id: 'accessible',
      name: '路線 B：無障礙／景觀電梯導覽動線（含八德樓電梯）',
      totalDist: 132,
      estTime: '約 2 分鐘',
      points: [
        [0, 1.7, 48.2],
        [0, 1.85, 42.2],
        [-2.8, 2.0, 35.8],
        [-2.8, 2.0, 28.8],
        [-3.0, 1.7, 22.8],
        [-6.5, 1.7, 13.0],
        [-9.5, 1.7, -5.0],
        [-14.5, 1.7, -21.5],
        [-18.8, 1.7, -23.5],
        [-11.5, 1.7, -24.4],
        [2.0, 1.7, -25.2],
        [16.0, 1.7, -25.4],
        [23.2, 1.7, -26.5],
        [23.4, 1.7, -33.0]
      ],
      waypoints: [
        {
          t: 0.0,
          num: '1',
          short: '民族路 7 號大門',
          dist: '0 m',
          title: '民族路 7 號校門口（警衛室側）',
          desc: '從警衛室旁步入鷺江樓 1F 穿堂，若推嬰兒車或輪椅可使用穿堂左側無障礙坡道進出。',
          photoSlot: 'gate',
          imgSource: '實景參考：Google 街景／assets/photos/01-gate.jpg',
          lookAt: [0, 2.4, 34]
        },
        {
          t: 0.16,
          num: '2',
          short: '鷺江樓 1F 穿堂',
          dist: '16 m',
          title: '穿過酒紅色 1F 穿堂（白鷺鷥馬賽克柱）',
          desc: '沿穿堂左側直行，可先參考柱上「校園導覽圖」確認研究大樓與八德樓位置。',
          photoSlot: 'breezeway',
          imgSource: '實景參考：assets/photos/02-breezeway.jpg',
          lookAt: [-1, 2.1, 22]
        },
        {
          t: 0.34,
          num: '3',
          short: '操場西側直行',
          dist: '45 m',
          title: '沿操場西側直往研究大樓與八德樓方向',
          desc: '向左前方前進，正前方白色大樓為「八德樓」（右側附設全透明無障礙電梯），右前方 7F 粉白大樓即為「研究大樓」。',
          photoSlot: 'track',
          imgSource: '實景參考：assets/photos/03-track.jpg',
          lookAt: [-14, 7.5, -29]
        },
        {
          t: 0.56,
          num: '4',
          short: '八德樓透明電梯',
          dist: '74 m',
          title: '八德樓透明無障礙電梯與黃色風雨走廊',
          desc: '此處為 2024 年完工之八德樓外部透明無障礙電梯（可達八德樓 1–5F），並設有黃色鋼架風雨走廊直接連接至研究大樓左側升旗台旁。',
          photoSlot: 'bade',
          imgSource: '實景參考：assets/photos/07-bade-elevator.jpg',
          lookAt: [-19.8, 4.5, -26.5]
        },
        {
          t: 0.80,
          num: '5',
          short: '研究大樓 1F 司令台',
          dist: '108 m',
          title: '穿過風雨走廊進入研究大樓 1F',
          desc: '經過升旗台與研究大樓 1F 司令台（上方有紅色 LED 數位時鐘），沿無障礙斜坡與健康中心前廊繼續往右行。',
          photoSlot: 'research1f',
          imgSource: '實景參考：assets/photos/05-research-1f.jpg',
          lookAt: [18, 2.5, -29]
        },
        {
          t: 1.0,
          num: '6',
          short: '研究大樓 1F 電梯口',
          dist: '132 m',
          title: '抵達研究大樓 1F 電梯口！',
          desc: '到達研究大樓樓下 1F 電梯廳！請參考右側樓層導覽搭乘電梯前往研習教室（2F 英語情境、5F 輔導室、6F 視聽資訊、7F 多功能會議室）。',
          photoSlot: 'elevator',
          imgSource: '實景參考：assets/photos/06-elevator.jpg',
          lookAt: [23.4, 1.85, -37.0]
        }
      ]
    }
  };

  return { ROUTES, PHOTO_SLOTS, setImgWithFallback };
})();

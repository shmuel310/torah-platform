// ============================================================================
// STUDIES/JEWISH-CALENDAR.JS — Native Unified Jewish Calendar & Agricultural Cycle
// 100% Bilingual (繁體中文 / English) · Unified Archival Tokens · Exegesis Bridges
// ============================================================================

window.StudyJewishCalendar = (function () {
  let activeFestId = 'pesach';

  const MONTHS = [
    { deg: 0,   greg_zh: '4月',  greg_en: 'Apr', he_zh: '尼散月',   he_en: 'Nisan',    season_zh: '',     season_en: '' },
    { deg: 30,  greg_zh: '5月',  greg_en: 'May', he_zh: '以珥月',   he_en: 'Iyar',     season_zh: '春季', season_en: 'Spring' },
    { deg: 60,  greg_zh: '6月',  greg_en: 'Jun', he_zh: '西彎月',   he_en: 'Sivan',    season_zh: '',     season_en: '' },
    { deg: 90,  greg_zh: '7月',  greg_en: 'Jul', he_zh: '搭模斯月', he_en: 'Tammuz',   season_zh: '',     season_en: '' },
    { deg: 120, greg_zh: '8月',  greg_en: 'Aug', he_zh: '埃波月',   he_en: 'Av',       season_zh: '夏季', season_en: 'Summer' },
    { deg: 150, greg_zh: '9月',  greg_en: 'Sep', he_zh: '以祿月',   he_en: 'Elul',     season_zh: '',     season_en: '' },
    { deg: 180, greg_zh: '10月', greg_en: 'Oct', he_zh: '提斯利月', he_en: 'Tishrei',  season_zh: '',     season_en: '' },
    { deg: 210, greg_zh: '11月', greg_en: 'Nov', he_zh: '瑪西班月', he_en: 'Cheshvan', season_zh: '秋季', season_en: 'Autumn' },
    { deg: 240, greg_zh: '12月', greg_en: 'Dec', he_zh: '基斯流月', he_en: 'Kislev',   season_zh: '',     season_en: '' },
    { deg: 270, greg_zh: '1月',  greg_en: 'Jan', he_zh: '提別月',   he_en: 'Tevet',    season_zh: '',     season_en: '' },
    { deg: 300, greg_zh: '2月',  greg_en: 'Feb', he_zh: '細罷特月', he_en: 'Shevat',   season_zh: '冬季', season_en: 'Winter' },
    { deg: 330, greg_zh: '3月',  greg_en: 'Mar', he_zh: '亞達月',   he_en: 'Adar',     season_zh: '',     season_en: '' }
  ];

  const FESTIVALS = {
    pesach: {
      id: 'pesach', deg: 0, vk: 'EXO:12:17',
      short_zh: '逾越節', short_en: 'Pesach',
      name_zh: '逾越節 (Pesach)', name_en: 'Passover (Pesach)',
      month_zh: '尼散月 (Nisan) · 春季', month_en: 'Nisan · Spring',
      agri_zh: '大麥初熟與收割 (Barley Harvest)。標誌著春季農業週期的開始，人們將初熟的大麥一捆（Omer）獻給神，祈求新一季的豐收。',
      agri_en: 'Barley Harvest & First Sheaf (Omer). Marks the start of the spring agricultural cycle, offering the first sheaf of barley to God in gratitude and prayer for harvest.',
      theo_zh: '救贖與自由 (Redemption)。紀念上帝將以色列人從埃及的奴役中拯救出來，是民族誕生的歷史標記。無酵餅象徵著匆忙逃離埃及的歷史，也代表純潔無罪。',
      theo_en: 'Redemption & Liberation. Commemorates God’s deliverance of Israel from Egyptian bondage—the birth of the covenant people. Unleavened bread recalls the haste of the Exodus and symbolizes purity.',
      customs_zh: '舉行逾越節家宴 (Seder)、進食無酵餅 (Matzah) 及苦菜 (Maror)、講述出埃及的故事 (Haggadah)、徹底清除家中酵母 (Chametz)。',
      customs_en: 'Seder meal, eating unleavened bread (Matzah) and bitter herbs (Maror), retelling the Exodus narrative (Haggadah), and removing all leaven (Chametz) from the home.',
      scripture_zh: '「你們要守無酵節，因為我正當這日把你們的軍隊從埃及地領出來。所以，你們要守這日，作為世世代代永遠的定例。」（出埃及記 12:17）',
      scripture_en: '“You shall observe the Feast of Unleavened Bread, for on this very day I brought your ranks out of the land of Egypt; you shall observe this day throughout the ages as an institution for all time.” (Exodus 12:17)',
      dates: {
        2024: { zh: '4月23日 – 4月30日', en: 'Apr 23 – Apr 30' },
        2025: { zh: '4月13日 – 4月20日', en: 'Apr 13 – Apr 20' },
        2026: { zh: '4月2日 – 4月9日',   en: 'Apr 2 – Apr 9' },
        2027: { zh: '4月22日 – 4月29日', en: 'Apr 22 – Apr 29' },
        2028: { zh: '4月11日 – 4月18日', en: 'Apr 11 – Apr 18' }
      }
    },
    shavuot: {
      id: 'shavuot', deg: 60, vk: 'EXO:34:22',
      short_zh: '七七節', short_en: 'Shavuot',
      name_zh: '七七節 (Shavuot)', name_en: 'Feast of Weeks (Shavuot)',
      month_zh: '西彎月 (Sivan) · 夏季', month_en: 'Sivan · Early Summer',
      agri_zh: '夏季小麥收割與獻初熟之物 (Wheat Harvest & First Fruits)。農民將最早成熟的農作物與初熟果實帶到聖殿獻上。',
      agri_en: 'Wheat Harvest & First Fruits (Bikkurim). Farmers brought the earliest ripened wheat and first fruits of the land to the Sanctuary.',
      theo_zh: '啟示與聖約。紀念在西奈山領受《妥拉》(Torah)，猶太神學上常被描繪為上帝與以色列民締結神聖婚姻（Chuppah）的日子。',
      theo_en: 'Revelation & Covenant. Commemorates the giving of the Torah at Mount Sinai—often portrayed in Jewish theology as the sacred covenant marriage between God and Israel.',
      customs_zh: '徹夜研讀《妥拉》(Tikkun Leil Shavuot)、進食乳製品（象徵妥拉如奶與蜜般滋養甜美）、會堂誦讀《路得記》。',
      customs_en: 'All-night Torah study (Tikkun Leil Shavuot), eating dairy foods (symbolizing Torah as milk and honey), and reading the Book of Ruth.',
      scripture_zh: '「在收割初熟麥子的時候要守七七節；又在年底要守收藏節。」（出埃及記 34:22）',
      scripture_en: '“You shall observe the Feast of Weeks, of the first fruits of the wheat harvest; and the Feast of Ingathering at the turn of the year.” (Exodus 34:22)',
      dates: {
        2024: { zh: '6月12日 – 6月13日', en: 'Jun 12 – Jun 13' },
        2025: { zh: '6月2日 – 6月3日',   en: 'Jun 2 – Jun 3' },
        2026: { zh: '5月22日 – 5月23日', en: 'May 22 – May 23' },
        2027: { zh: '6月11日 – 6月12日', en: 'Jun 11 – Jun 12' },
        2028: { zh: '5月31日 – 6月1日',  en: 'May 31 – Jun 1' }
      }
    },
    highholidays: {
      id: 'highholidays', deg: 165, vk: 'LEV:23:24',
      short_zh: '新年/贖罪', short_en: 'High Holidays',
      name_zh: '秋季新年與贖罪日 (Rosh Hashanah & Yom Kippur)', name_en: 'Rosh Hashanah & Yom Kippur',
      month_zh: '提斯利月 (Tishrei) · 秋季', month_en: 'Tishrei · Autumn',
      agri_zh: '進入新的農業週期，即將迎來雨季的開始，人們迫切祈求來年雨水充足與豐收。',
      agri_en: 'Turn of the agricultural year before the autumn rains, marked by earnest prayers for rainfall and sustenance.',
      theo_zh: '創造、審判與悔改。新年慶祝世界的創造並承認上帝的主權；緊接的贖罪日則是徹底的悔改 (Teshuvah) 與尋求赦免，是猶太曆中最莊嚴神聖的日子。',
      theo_en: 'Creation, Sovereignty & Atonement. Rosh Hashanah celebrates Creation and God’s kingship; Yom Kippur centers on repentance (Teshuvah), purification, and atonement—the most solemn day of the calendar.',
      customs_zh: '新年：吹響羊角號 (Shofar) 喚醒靈魂反省、吃蘋果沾蜂蜜。贖罪日：25 小時完全禁食、全日祈禱、穿著白衣 (Kittel)。',
      customs_en: 'Rosh Hashanah: sounding the Shofar to awaken the soul, apples dipped in honey. Yom Kippur: 25-hour fast, full-day prayer, wearing white (Kittel).',
      scripture_zh: '「七月初一，你們要守為聖安息日，要吹角作紀念，當有聖會……七月初十是贖罪日，因在這日要為你們贖罪，使你們潔淨。」（利未記 23:24, 27; 16:30）',
      scripture_en: '“In the seventh month, on the first day of the month, you shall observe complete rest, a sacred occasion commemorated with loud blasts… The tenth day is the Day of Atonement; atonement shall be made for you to cleanse you.” (Leviticus 23:24, 27; 16:30)',
      dates: {
        2024: { zh: '新年 10/3–4 · 贖罪日 10/12', en: 'RH Oct 3–4 · YK Oct 12' },
        2025: { zh: '新年 9/23–24 · 贖罪日 10/2', en: 'RH Sep 23–24 · YK Oct 2' },
        2026: { zh: '新年 9/12–13 · 贖罪日 9/21', en: 'RH Sep 12–13 · YK Sep 21' },
        2027: { zh: '新年 10/2–3 · 贖罪日 10/11', en: 'RH Oct 2–3 · YK Oct 11' },
        2028: { zh: '新年 9/21–22 · 贖罪日 9/30', en: 'RH Sep 21–22 · YK Sep 30' }
      }
    },
    sukkot: {
      id: 'sukkot', deg: 195, vk: 'LEV:23:42',
      short_zh: '住棚節', short_en: 'Sukkot',
      name_zh: '住棚節 (Sukkot)', name_en: 'Feast of Booths (Sukkot)',
      month_zh: '提斯利月 (Tishrei) · 秋季', month_en: 'Tishrei · Autumn',
      agri_zh: '秋季最後的收穫與收藏 (Final Harvest / Ingathering)，為一年的農業勞動畫上句號，充滿歡慶與感恩。',
      agri_en: 'Final Autumn Ingathering. Concludes the annual agricultural labor with rejoicing and thanksgiving.',
      theo_zh: '神聖庇護與信靠。紀念以色列人在曠野漂流時上帝賜下的護理與庇護，同時也預表末世萬民的敬拜與終極的和平。',
      theo_en: 'Divine Shelter & Trust. Recalls God’s faithful protection of Israel in wilderness booths, while anticipating the eschatological worship of all nations.',
      customs_zh: '搭建並居住在臨時的住棚 (Sukkah) 中、每日搖動四樣植物 (Lulav and Etrog：棕樹枝、香桃木、柳枝、香櫞)。',
      customs_en: 'Dwelling in temporary booths (Sukkah) for seven days and waving the Four Species (Lulav & Etrog: palm, myrtle, willow, citron).',
      scripture_zh: '「你們要住在棚裏七日……好叫你們世世代代知道，我領以色列人出埃及地的時候，曾使他們住在棚裏。」（利未記 23:42–43）',
      scripture_en: '“You shall live in booths seven days… in order that future generations may know that I made the Israelite people live in booths when I brought them out of the land of Egypt.” (Leviticus 23:42–43)',
      dates: {
        2024: { zh: '10月17日 – 10月23日', en: 'Oct 17 – Oct 23' },
        2025: { zh: '10月7日 – 10月13日',  en: 'Oct 7 – Oct 13' },
        2026: { zh: '9月26日 – 10月2日',   en: 'Sep 26 – Oct 2' },
        2027: { zh: '10月16日 – 10月22日', en: 'Oct 16 – Oct 22' },
        2028: { zh: '10月5日 – 10月11日',  en: 'Oct 5 – Oct 11' }
      }
    },
    hanukkah: {
      id: 'hanukkah', deg: 240, vk: null,
      short_zh: '修殿節', short_en: 'Hanukkah',
      name_zh: '修殿節 / 光明節 (Hanukkah)', name_en: 'Festival of Dedication (Hanukkah)',
      month_zh: '基斯流月 (Kislev) · 冬季', month_en: 'Kislev · Winter',
      agri_zh: '處於冬季最寒冷黑暗、日照最短的時期，節慶中點亮燈火的習俗對應了人類對光明的自然渴望。',
      agri_en: 'Falls near the winter solstice—the darkest, shortest days of the year—answering winter darkness with kindled light.',
      theo_zh: '奇蹟與信仰的堅持。紀念馬加比家族反抗希臘化壓迫，重新潔淨並奉獻耶路撒冷聖殿的歷史事件，以及一日聖油燃燒八天的奇蹟。',
      theo_en: 'Perseverance & Rededication. Commemorates the Maccabean rededication of the Jerusalem Temple after Hellenistic persecution and the miracle of the cruse of oil burning eight days.',
      customs_zh: '連續八天點燃九燈燭台 (Hanukkiah)、玩傳統陀螺 (Dreidel)、進食油炸食品（馬鈴薯餅 Latkes 與果醬甜甜圈）。',
      customs_en: 'Kindling the eight-branched Hanukkiah over eight nights, playing Dreidel, and eating oil-fried foods (Latkes and Sufganiyot).',
      scripture_zh: '「在耶路撒冷有修殿節，是冬天的時候。耶穌在殿裏所羅門的廊下行走。」（約翰福音 10:22–23）*後期歷史節期，非摩西五經原定。',
      scripture_en: '“At that time the Festival of the Dedication took place in Jerusalem. It was winter, and Jesus was walking in the temple, in the portico of Solomon.” (John 10:22–23) *Post-Pentateuchal historical festival.',
      dates: {
        2024: { zh: '12月26日 – 1月2日',  en: 'Dec 26 – Jan 2' },
        2025: { zh: '12月15日 – 12月22日', en: 'Dec 15 – Dec 22' },
        2026: { zh: '12月5日 – 12月12日',  en: 'Dec 5 – Dec 12' },
        2027: { zh: '12月25日 – 1月1日',  en: 'Dec 25 – Jan 1' },
        2028: { zh: '12月13日 – 12月20日', en: 'Dec 13 – Dec 20' }
      }
    },
    purim: {
      id: 'purim', deg: 330, vk: null,
      short_zh: '普珥節', short_en: 'Purim',
      name_zh: '普珥節 (Purim)', name_en: 'Feast of Lots (Purim)',
      month_zh: '亞達月 (Adar) · 晚冬/初春', month_en: 'Adar · Late Winter / Early Spring',
      agri_zh: '冬末春初，大地即將迎來新的生命循環與春季生機之前。',
      agri_en: 'Late winter on the threshold of spring renewal, just before the month of Nisan begins the festival cycle anew.',
      theo_zh: '隱藏的護理與命運逆轉。紀念《以斯帖記》中猶太人免於被哈曼滅族的故事。上帝的名字在書卷中雖未出現，但其護理無處不在，逆轉絕望命運。',
      theo_en: 'Hidden Providence & Reversal. Celebrates deliverance from Haman’s decree in the Book of Esther—though God’s name is unmentioned, divine providence reverses the fate of the people.',
      customs_zh: '會堂誦讀《以斯帖記》、變裝遊行、互贈食物 (Mishloach Manot)、施捨窮人、吃哈曼耳朵餅乾 (Hamantaschen)。',
      customs_en: 'Public reading of the Megillah (Esther), festive gifts of food (Mishloach Manot), charity to the poor, and Hamantaschen pastries.',
      scripture_zh: '「囑咐他們每年守亞達月十四、十五兩日，以這月的兩日為猶太人脫離仇敵得平安、轉憂為喜、轉悲為樂的吉日。」（以斯帖記 9:21–22）',
      scripture_en: '“Enjoining them to observe the fourteenth and fifteenth days of Adar every year as days on which the Jews enjoyed relief from their foes, a month transformed from grief to gladness.” (Esther 9:21–22)',
      dates: {
        2024: { zh: '3月24日', en: 'Mar 24' },
        2025: { zh: '3月14日', en: 'Mar 14' },
        2026: { zh: '3月3日',  en: 'Mar 3' },
        2027: { zh: '3月23日', en: 'Mar 23' },
        2028: { zh: '3月12日', en: 'Mar 12' }
      }
    }
  };

  function polar(cx, cy, r, deg) {
    const rad = (deg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function render(mountEl) {
    if (!mountEl) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const year = new Date().getFullYear();
    const fest = FESTIVALS[activeFestId] || FESTIVALS.pesach;
    const dateEntry = fest.dates[year] || fest.dates[2026];
    const dateStr = dateEntry ? (lang === 'zh' ? dateEntry.zh : dateEntry.en) : '';

    // Build crisp SVG concentric wheel (viewBox 0 0 480 480)
    const cx = 240, cy = 240;
    const spokes = [15, 45, 75, 105, 135, 165].map(d => {
      const p1 = polar(cx, cy, 200, d);
      const p2 = polar(cx, cy, 200, d + 180);
      return `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />`;
    }).join('');

    const monthLabels = MONTHS.map(m => {
      const pg = polar(cx, cy, 178, m.deg);
      const ph = polar(cx, cy, 136, m.deg);
      const ps = m.season_zh ? polar(cx, cy, 88, m.deg) : null;
      return `
        <text x="${pg.x.toFixed(1)}" y="${pg.y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="var(--muted)" font-size="11" font-family="var(--font-mono)">${lang === 'zh' ? m.greg_zh : m.greg_en}</text>
        <text x="${ph.x.toFixed(1)}" y="${ph.y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="var(--ink)" font-size="${lang === 'zh' ? '12' : '10.5'}" font-weight="600">${lang === 'zh' ? m.he_zh : m.he_en}</text>
        ${ps ? `<text x="${ps.x.toFixed(1)}" y="${ps.y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="var(--lev)" font-size="11" font-weight="700">${lang === 'zh' ? m.season_zh : m.season_en}</text>` : ''}
      `;
    }).join('');

    const festNodes = Object.values(FESTIVALS).map(f => {
      const p = polar(cx, cy, 208, f.deg);
      const isAct = f.id === activeFestId;
      return `
        <g class="jc-node ${isAct ? 'active' : ''}" data-fest="${f.id}" role="button" tabindex="0" style="cursor:pointer;">
          <rect x="${(p.x - 42).toFixed(1)}" y="${(p.y - 14).toFixed(1)}" width="84" height="28" rx="14"
            fill="${isAct ? 'var(--exo)' : 'var(--card)'}" stroke="${isAct ? 'var(--exo)' : 'var(--border)'}" stroke-width="1.5" />
          <text x="${p.x.toFixed(1)}" y="${(p.y + 1).toFixed(1)}" text-anchor="middle" dominant-baseline="middle"
            fill="${isAct ? '#FFFFFF' : 'var(--ink)'}" font-size="11" font-weight="600">${lang === 'zh' ? f.short_zh : f.short_en}</text>
        </g>
      `;
    }).join('');

    const festPills = Object.values(FESTIVALS).map(f => `
      <button type="button" class="study-pill ${f.id === activeFestId ? 'active' : ''}" data-fest="${f.id}">
        ${lang === 'zh' ? f.short_zh : f.short_en}
      </button>
    `).join('');

    mountEl.innerHTML = `
      <div class="study-page">
        <header class="study-header">
          <div>
            <div class="study-kicker">${lang === 'zh' ? '專題互動研究 · 陰陽曆法與農耕神學' : 'THEMATIC STUDY · LUNISOLAR CALENDAR & MOEDIM'}</div>
            <h2>${lang === 'zh' ? '猶太節期與農業循環' : 'Jewish Calendar & Agricultural Cycle'}</h2>
            <p class="study-lead">${lang === 'zh'
              ? '猶太曆法以月亮盈虧計算月份、以太陽季節同步農耕收割。點擊輪盤或節期按鈕，對照自然農時、救贖神學與摩西五經原文釋經。'
              : 'The Hebrew lunisolar calendar aligns lunar months with the solar agricultural seasons of the Land of Israel. Select any festival to examine its harvest context, covenant theology, and Torah exegesis.'}</p>
          </div>
          <div class="study-meta-chip">${lang === 'zh' ? `計算年份：西曆 ${year} 年` : `Reference Year: ${year}`}</div>
        </header>

        <div class="study-fest-pills">${festPills}</div>

        <div class="jc-grid">
          <div class="study-card jc-wheel-card">
            <svg viewBox="0 0 480 480" class="jc-svg" role="img" aria-label="${lang === 'zh' ? '猶太節期年度循環圖' : 'Annual Jewish Calendar Cycle'}">
              <circle cx="${cx}" cy="${cy}" r="200" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2" />
              <circle cx="${cx}" cy="${cy}" r="158" fill="var(--card)" stroke="var(--border)" stroke-width="1" />
              <circle cx="${cx}" cy="${cy}" r="110" fill="var(--surface)" stroke="var(--border)" stroke-width="1" />
              <circle cx="${cx}" cy="${cy}" r="58" fill="var(--card)" stroke="var(--hair-strong)" stroke-width="1.5" />
              ${spokes}
              ${monthLabels}
              <text x="${cx}" y="${cy - 7}" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700" font-family="var(--font-display)">${lang === 'zh' ? '年度循環' : 'ANNUAL'}</text>
              <text x="${cx}" y="${cy + 11}" text-anchor="middle" fill="var(--muted)" font-size="10.5" font-family="var(--font-mono)">${lang === 'zh' ? 'Moedim' : 'CYCLE'}</text>
              ${festNodes}
            </svg>
          </div>

          <div class="study-card jc-detail-card">
            <div class="jc-detail-top">
              <span class="comm-stat-chip">${lang === 'zh' ? `西曆 ${year}：${dateStr}` : `${year}: ${dateStr}`}</span>
              <span class="comm-stat-chip">${lang === 'zh' ? fest.month_zh : fest.month_en}</span>
            </div>
            <h3 class="jc-detail-title">${lang === 'zh' ? fest.name_zh : fest.name_en}</h3>

            <div class="jc-two-col">
              <div class="jc-info-box">
                <h4>${lang === 'zh' ? '自然與農業季節' : 'Agricultural Season'}</h4>
                <p>${lang === 'zh' ? fest.agri_zh : fest.agri_en}</p>
              </div>
              <div class="jc-info-box">
                <h4>${lang === 'zh' ? '神學核心與歷史意義' : 'Theological Core'}</h4>
                <p>${lang === 'zh' ? fest.theo_zh : fest.theo_en}</p>
              </div>
            </div>

            <div class="jc-info-box" style="margin-top:12px;">
              <h4>${lang === 'zh' ? '傳統禮儀與習俗' : 'Traditional Observance & Customs'}</h4>
              <p>${lang === 'zh' ? fest.customs_zh : fest.customs_en}</p>
            </div>

            <blockquote class="jc-quote">${lang === 'zh' ? fest.scripture_zh : fest.scripture_en}</blockquote>

            ${fest.vk ? `
            <div class="jc-actions">
              <button type="button" class="btn-primary" data-open-vk="${fest.vk}">
                ${lang === 'zh' ? `開啟相關經文原文釋經 (${fest.vk}) →` : `Open Masoretic Exegesis (${fest.vk}) →`}
              </button>
            </div>` : `
            <div class="jc-actions">
              <span class="comm-stat-chip">${lang === 'zh' ? '後期歷史節期 · 非摩西五經律法節期' : 'Post-Pentateuchal Historical Festival'}</span>
            </div>`}
          </div>
        </div>
      </div>
    `;

    mountEl.querySelectorAll('[data-fest]').forEach(el => {
      el.addEventListener('click', () => {
        activeFestId = el.dataset.fest;
        render(mountEl);
      });
    });

    mountEl.querySelectorAll('[data-open-vk]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.ExegesisDrawer) window.ExegesisDrawer.openForVerse(btn.dataset.openVk);
      });
    });
  }

  return { render };
})();

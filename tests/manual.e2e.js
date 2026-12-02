// 손으로 입력: ✏️ 버튼 → 금액 버튼 → 내용 입력 시 분류 자동 → 저장
const { chromium, devices } = require('playwright');
(async () => {
  const shot = process.argv[2];
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(() => { window.SpeechRecognition = window.webkitSpeechRecognition = class { start() {} stop() {} abort() {} }; });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/');
  await p.click('#penFab');
  await p.click('[data-add="10000"]'); await p.click('[data-add="5000"]'); await p.click('[data-add="1000"]');
  await p.fill('#ef [name=title]', '택시');
  const cat = await p.inputValue('#ef [name=category]');
  await p.selectOption('#ef [name=cardId]', 'shinhan');
  if (shot) await p.screenshot({ path: shot });
  await p.click('#saveE');
  let S = await p.evaluate(() => window.__app.S().entries);
  console.log('1)', S.map(e => [e.type, e.amount, e.title, e.category, e.cardId]));
  // 2) 지출할 것 + 다른 날짜
  await p.click('#penFab'); await p.click('.type-seg [data-v=planned]');
  await p.fill('#ef [name=amount]', '150000'); await p.fill('#ef [name=title]', '관리비'); await p.fill('#ef [name=date]', '2026-12-25');
  await p.click('#saveE');
  // 3) 음성 시트 → 직접 입력 버튼
  await p.click('#micFab'); await p.click('#toManual'); await p.fill('#ef [name=amount]', '4500'); await p.fill('#ef [name=title]', '커피'); await p.click('#saveE');
  // 4) 다이어리 '이날 손으로 추가'
  await p.click('[data-manual]'); await p.fill('#ef [name=amount]', '3000'); await p.click('#saveE');
  S = await p.evaluate(() => window.__app.S().entries);
  console.log('all', S.map(e => [e.type, e.amount, e.title, e.category, e.date]));
  const ok = cat === '교통' && S.length === 4 && S[0].amount === 16000 && S[1].type === 'planned' && S[1].date === '2026-12-25' && S[2].category === '카페·간식';
  console.log('errors', errs, ok ? 'PASS' : 'FAIL'); await b.close(); process.exit(ok ? 0 : 1);
})();

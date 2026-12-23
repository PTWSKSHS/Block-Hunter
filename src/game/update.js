// 新版本偵測：GitHub Pages 每次發布，首頁的 Last-Modified 都會改變。
// 進遊戲時發現版本不同，就把用過的檔案重新確認一次再重新載入，避免新舊檔案混用。
const KEY = 'bh_build';
let current = null;
let told = false;

async function serverBuild(ms = 3000) {
  try {
    const r = await fetch(`index.html?v=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(ms) });
    return r.ok ? r.headers.get('Last-Modified') : null;
  } catch (e) { return null; }   // 沒有網路就照常玩
}
const stored = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
const store = (v) => { try { localStorage.setItem(KEY, v); return localStorage.getItem(KEY) === v; } catch (e) { return false; } };

// 回傳 true 表示正在重新載入，呼叫的地方不要再往下做
export async function updateOnStart(onMsg) {
  const now = await serverBuild();
  if (!now) return false;
  current = now;
  const old = stored();
  if (old === now) return false;
  if (!old) { store(now); return false; }
  onMsg && onMsg('發現新版本，更新中……');
  const urls = [...new Set(performance.getEntriesByType('resource').map((e) => e.name.split('?')[0]))]
    .filter((u) => u.startsWith(location.origin) && /\.(js|css|json)$/.test(u));
  const got = await Promise.all([location.href.split(/[?#]/)[0], ...urls].map((u) =>
    fetch(u, { cache: 'no-cache', signal: AbortSignal.timeout(15000) }).then((r) => r.arrayBuffer()).then(() => true, () => false)));
  // 沒有全部抓到、或記不住版本，就不重新載入（避免一直重來），下次再試
  if (got.includes(false) || !store(now)) return false;
  location.reload();
  return true;
}

// 遊戲中只提醒，不打斷
export function watchUpdate(game) {
  const check = async () => {
    if (told || !current || document.hidden) return;
    const now = await serverBuild(8000);
    if (!now || now === current || !game.running) return;
    told = true;
    game.hud.toast('遊戲有新版本！玩到一個段落時，按「回到標題畫面」就會自動更新（會先存檔）', 'big');
  };
  setInterval(check, 10 * 60 * 1000);
  return check;
}

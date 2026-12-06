const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const kok = path.join(__dirname, '..');

// Kabuktan birebir kopyalanan dosyalar (§3A kopya kuralı): elle değiştirilmez, uygulama kurallarıyla taranmaz.
const KIT_KOPYALARI = [
  path.join('src', 'styles') + path.sep + 'tailwind.css',
  path.join('src', 'components', 'ayarlar') + path.sep,
  path.join('src', 'components', 'ui', 'Combobox.tsx'),
  path.join('src', 'utils', 'turkce.ts'),
];
const kitMi = (p) => KIT_KOPYALARI.some((k) => path.relative(kok, p).startsWith(k));

function kaynaklar(dir, desen = /\.tsx?$/) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return kaynaklar(p, desen);
    return desen.test(e.name) && !kitMi(p) ? [p] : [];
  });
}

test('arayüzde yerel select, alert ve confirm kullanılmaz', () => {
  const kaba = [];
  for (const f of kaynaklar(path.join(kok, 'src'))) {
    const s = fs.readFileSync(f, 'utf8');
    if (/<select[\s>]/.test(s)) kaba.push(`${f}: <select>`);
    if (/\b(window\.)?(alert|confirm)\(/.test(s)) kaba.push(`${f}: alert/confirm`);
  }
  assert.deepEqual(kaba, []);
});

test('modal perdesi sabit bg-black yerine --perde token\'ından gelir', () => {
  const kaba = [];
  for (const f of kaynaklar(path.join(kok, 'src', 'components'))) {
    const s = fs.readFileSync(f, 'utf8');
    if (/fixed inset-0[^"`']*\bbg-black\//.test(s)) kaba.push(`${f}: bg-black perde`);
  }
  assert.deepEqual(kaba, []);
  const css = fs.readFileSync(path.join(kok, 'src', 'app.css'), 'utf8');
  assert.match(css, /\.modal-perde\s*{[^}]*var\(--bg\)/);
});

test('arayüz metninde uzun tire, büyük harf CSS ve gizli satır işlemi yok', () => {
  const kaba = [];
  for (const f of kaynaklar(path.join(kok, 'src'))) {
    const s = fs.readFileSync(f, 'utf8');
    if (/—/.test(s)) kaba.push(`${f}: uzun tire`);
    if (/\buppercase\b/.test(s)) kaba.push(`${f}: uppercase`);
    if (/opacity-0[^"`']*group-hover:opacity-100/.test(s)) kaba.push(`${f}: satır işlemi gizli`);
  }
  assert.deepEqual(kaba, []);
});

test('arayüzde "tarus" yazmaz; başlık ve ikon seti yerinde', () => {
  const html = fs.readFileSync(path.join(kok, 'index.html'), 'utf8');
  assert.match(html, /<title>Sıkıştırma Yöneticisi<\/title>/);
  const kaba = [];
  for (const f of [...kaynaklar(path.join(kok, 'src')), path.join(kok, 'index.html')]) {
    const s = fs.readFileSync(f, 'utf8').replace(/tarusatolye|tarus(?:-[\w-]+|\.css)/g, ''); // org name and shared CSS class/file names (tarus-*) are not UI text
    if (/\btarus\b/i.test(s)) kaba.push(f);
  }
  assert.deepEqual(kaba, []);
  const ikonlar = [
    [/<link rel="icon" href="\/favicon\.ico" sizes="48x48"/, 'favicon.ico'],
    [/<link rel="icon" type="image\/svg\+xml" sizes="any" href="\/favicon\.svg"/, 'favicon.svg'],
    [/<link rel="icon" type="image\/png" sizes="32x32" href="\/favicon-32\.png"/, 'favicon-32.png'],
    [/<link rel="apple-touch-icon" sizes="180x180" href="\/apple-touch-icon\.png"/, 'apple-touch-icon.png'],
  ];
  for (const [desen, dosya] of ikonlar) {
    assert.match(html, desen);
    assert.ok(fs.existsSync(path.join(kok, 'public', dosya)), `public/${dosya} yok`);
  }
  for (const f of ['icon.svg', 'icon.png', 'icon.ico', 'icon.icns']) {
    assert.ok(fs.existsSync(path.join(kok, 'docs', f)), `docs/${f} yok`);
  }
});

test('sürüm numarası yalnız package.json\'da yazılır', () => {
  const kaba = [];
  for (const f of [...kaynaklar(path.join(kok, 'src')), ...kaynaklar(path.join(kok, 'electron'), /\.cjs$/)]) {
    if (/['"`>]v?\.?\d+\.\d+\.\d+['"`<]/.test(fs.readFileSync(f, 'utf8'))) kaba.push(f);
  }
  assert.deepEqual(kaba, []);
});

test('lisans telif satırını korur', () => {
  const lic = fs.readFileSync(path.join(kok, 'LICENSE'), 'utf8');
  assert.match(lic, /Copyright \(c\) 2026 tarusatolye/);
});

test('Ayarlar: modal yok, kit sayfası ana pencerede, anında kayıt', () => {
  assert.ok(!fs.existsSync(path.join(kok, 'src', 'components', 'SettingsModal.tsx')), 'SettingsModal kaldırılmalı');
  const sayfa = fs.readFileSync(path.join(kok, 'src', 'SettingsPage.tsx'), 'utf8');
  assert.match(sayfa, /<AyarlarSayfasi/);
  assert.match(sayfa, /<TemaBolumu/);
  assert.match(sayfa, /<GenelBolumu/);
  assert.match(sayfa, /<HakkindaSayfasi/);
  assert.doesNotMatch(sayfa, /hakkinda=\{/, 'Hakkında Ayarlar sekmesi değil');
  assert.match(sayfa, /<GuncellemeKarti/);
  assert.match(sayfa, /tur: "sikistirma"/);
  assert.doesNotMatch(sayfa, /<button|<select|className="[^"]*\b(bg|px|py|text)-/, 'Tailwind düğme/select yok');
  assert.doesNotMatch(sayfa, /onSave|Kaydet|Vazgeç|\.save\b|\.cancel\b/);
  assert.ok(!fs.existsSync(path.join(kok, 'ayarlar.html')), 'Ayarlar ayrı pencere değil: ayarlar.html yok');
  const main = fs.readFileSync(path.join(kok, 'electron', 'main.cjs'), 'utf8');
  assert.doesNotMatch(main, /openSettingsWindow|open_settings/);
  const app = fs.readFileSync(path.join(kok, 'src', 'App.tsx'), 'utf8');
  assert.match(app, /<SettingsPage sayfa=/, 'Ayarlar ve Hakkında ana pencerede sayfa olarak açılır');
  assert.match(app, /<YanMenu/, 'sol menü kitin YanMenu bileşeni');
});

test('Hakkında: «v»siz sürüm, MacRAR/Mesut atfı yok', () => {
  const kaynak = [path.join(kok, 'src', 'SettingsPage.tsx'), path.join(kok, 'src', 'i18n.ts')]
    .map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  assert.doesNotMatch(kaynak, /MacRAR|Mesut/i);
});

test('kit dosyaları kabuktaki kaynakla birebir aynı', (t) => {
  const kabuk = path.join(kok, '..', '..', '_ozluk', 'ozluk', 'tarus-kabuk');
  if (!fs.existsSync(kabuk)) return t.skip('kabuk bu makinede yok');
  const ciftler = [];
  const kit = path.join(kabuk, 'masaustu', 'ayarlar');
  for (const f of fs.readdirSync(kit)) {
    if (f === 'README.md') continue;
    ciftler.push([path.join(kit, f), path.join(kok, 'src', f.endsWith('.css') ? 'styles' : path.join('components', 'ayarlar'), f)]);
  }
  ciftler.push([path.join(kabuk, 'web', 'components', 'ui', 'Combobox.tsx'), path.join(kok, 'src', 'components', 'ui', 'Combobox.tsx')]);
  ciftler.push([path.join(kabuk, 'web', 'utils', 'turkce.ts'), path.join(kok, 'src', 'utils', 'turkce.ts')]);
  for (const f of ['tarus-taban', 'tarus', 'tarus-bilesen', 'tarus-tema-yamasi', 'tarus-atomik']) {
    ciftler.push([path.join(kabuk, 'web', 'css', f + '.css'), path.join(kok, 'src', 'styles', f + '.css')]);
  }
  const farkli = ciftler.filter(([a, b]) => !fs.existsSync(b) || !fs.readFileSync(a).equals(fs.readFileSync(b))).map(([, b]) => b);
  assert.deepEqual(farkli, []);
});

test('ana pencere ortak kabukta: UygulamaKabugu, BosDurum, uygulama rengi', () => {
  const app = fs.readFileSync(path.join(kok, 'src', 'App.tsx'), 'utf8');
  assert.match(app, /<UygulamaKabugu/);
  assert.match(app, /<BosDurum/);
  assert.doesNotMatch(app, /<header|<footer/, 'elle yazılmış başlık/alt çubuk yok');
  assert.doesNotMatch(app, /bg-violet-[67]00|BrandMark/, 'sabit mor birincil düğme yok');
  const css = fs.readFileSync(path.join(kok, 'src', 'app.css'), 'utf8');
  assert.match(css, /:root\s*{\s*--uygulama-renk:\s*#[0-9a-fA-F]{6}/);
  assert.doesNotMatch(css, /--accent\s*:/, 'ana pencerede --accent yazılmaz');
  const giris = fs.readFileSync(path.join(kok, 'src', 'main.tsx'), 'utf8');
  assert.ok(giris.indexOf('tarus-masaustu-ayarlar.css') < giris.indexOf('./app.css'), 'kit CSS app.css\'ten önce');
});

test('yazı: yalnız --fs-* token köprüsü; sabit px / text-xs|sm / text-[Npx] yok', () => {
  const dosyalar = [];
  const gez = (d) => { for (const a of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, a.name);
    if (a.isDirectory()) gez(p); else if (/\.(tsx?|css)$/.test(a.name) && !kitMi(p) && !/[\\/]styles[\\/](tarus|tailwind)/.test(p)) dosyalar.push(p);
  } };
  gez(path.join(kok, 'src'));
  const kotu = [];
  for (const p of dosyalar) {
    const m = fs.readFileSync(p, 'utf8').match(/\btext-(?:xs|sm|base|lg|xl|[2-9]xl|\[\d[^\]]*px\])|font-size:\s*\d+px|fontSize/g);
    if (m) kotu.push(path.relative(kok, p) + ': ' + m.join(','));
  }
  assert.deepEqual(kotu, []);
  const tw = fs.readFileSync(path.join(kok, 'tailwind.config.js'), 'utf8');
  assert.match(tw, /"fs-sm":\s*"var\(--fs-sm\)"/);
});

test('ana pencere tek boyut 780×600, en az 680×480, ortada', () => {
  const m = fs.readFileSync(path.join(kok, 'electron', 'main.cjs'), 'utf8');
  assert.match(m, /width:\s*780,\s*height:\s*600,\s*minWidth:\s*680,\s*minHeight:\s*480,\s*center:\s*true/);
});

test('tema: kit dışı dosyalarda sabit renk yok (yalnız tema token\'ları)', () => {
  const dosyalar = [path.join(kok, 'index.html')];
  const gez = (d) => { for (const a of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, a.name);
    if (a.isDirectory()) gez(p); else if (/\.(tsx?|css)$/.test(a.name) && !kitMi(p) && !/[\\/]styles[\\/](tarus|tailwind)/.test(p)) dosyalar.push(p);
  } };
  gez(path.join(kok, 'src'));
  const kotu = [];
  for (const p of dosyalar) {
    const s = fs.readFileSync(p, 'utf8').replace(/--uygulama-renk:\s*#[0-9a-fA-F]{6}/, '');
    const m = s.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\b(?:text|bg|border|ring|divide|fill|stroke)-(?:white|black|red|amber|green|emerald|yellow|blue|gray|slate|zinc|neutral|orange|sky)\b/g);
    if (m) kotu.push(path.relative(kok, p) + ': ' + [...new Set(m)].join(','));
  }
  // BrandMark: uygulama simgesinin kendi renkleri (marka), tema rengi değil.
  assert.deepEqual(kotu.filter((k) => !k.startsWith(path.join('src', 'components', 'BrandMark.tsx'))), []);
});

test('tek başlık satırı: macOS\'ta yerel çubuk gizli, kabuk başlığı sürükleme alanı', () => {
  const m = fs.readFileSync(path.join(kok, 'electron', 'main.cjs'), 'utf8');
  assert.match(m, /titleBarStyle:\s*'hiddenInset'/);
  const css = fs.readFileSync(path.join(kok, 'src', 'app.css'), 'utf8');
  assert.match(css, /\.tarus-kabuk-baslik\s*{[^}]*-webkit-app-region:\s*drag/);
});

/**
 * Single source for the static public topic landing pages.
 * Run `npm run pages:generate` after editing; tests verify the committed HTML matches this template.
 */
const SITE_URL = 'https://serula.site';

const PAGE_STYLES = ':root{color-scheme:light;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#162a3b;background:#f5f8fa}*{box-sizing:border-box}body{margin:0;line-height:1.65}a{color:#005b9f}a:focus-visible{outline:3px solid #2c7db7;outline-offset:3px}header,main,footer{max-width:1000px;margin:auto;padding:22px 24px}header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:18px}nav{display:flex;flex-wrap:wrap;gap:14px}nav a{text-decoration:none;font-weight:600}main{padding-top:35px;padding-bottom:70px}h1{font-size:clamp(2rem,5vw,3.3rem);line-height:1.16;max-width:780px}h2{font-size:1.45rem;margin-top:2.2em}p,li{max-width:75ch}p.lead{font-size:1.2rem;color:#41586b}.hero{padding:25px 0 40px;border-bottom:1px solid #dae4eb}.button{display:inline-block;background:#0965a1;color:white;padding:13px 20px;border-radius:9px;text-decoration:none;font-weight:700;margin:10px 0}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:16px;margin:25px 0}.card{border:1px solid #d7e1ea;border-radius:12px;padding:18px;background:white}.card h2{margin:0 0 8px;font-size:1.15rem}footer{border-top:1px solid #dae4eb;color:#455766}small{font-size:.9rem}@media(max-width:600px){header,main,footer{padding-left:18px;padding-right:18px}}';

const MORE_INFO = "Web tabanlı nesting uygulamasında DXF, SVG ve PLT dosyalarıyla çalışabilir, rulo malzeme üzerindeki yerleşimleri değerlendirebilirsiniz. İş akışına başlamadan önce çizimlerinizi ve üretim şartlarını doğrulayın.";
const CARD_DESCRIPTION = 'Yerleşim ve üretim hazırlığı hakkında bilgi edinin.';

export const TOPIC_PAGES = [
  {
    slug: 'dxf-nesting',
    label: 'DXF nesting',
    title: 'DXF Nesting Programı | Otomatik Parça Yerleştirme – Serula',
    description: 'DXF, SVG ve PLT çizimlerini nesting için hazırlayın. Serula ile rulo malzeme üzerinde parça yerleştirme, kontrol ve DXF dışa aktarma sürecini keşfedin.',
    h1: 'DXF nesting ve otomatik parça yerleştirme',
    lead: 'DXF çizimlerini kesim öncesi rulo malzeme üzerinde düzenlemek için kullanılan web tabanlı nesting iş akışı.',
    sections: [
      ['DXF nesting nedir?', "Nesting, kesilecek parçaları belirli bir malzeme alanına yerleştirme işlemidir. Amaç, parça yönleri, kesim boşlukları ve üretim kısıtlarını dikkate alarak malzemeyi daha verimli kullanmaktır. Farklı parça şekilleri için otomatik yerleştirme, elle düzenlemeye kıyasla daha sistematik alternatifler değerlendirebilir."],
      ['Serula ile nasıl çalışılır?', "Serula Nesting Pro'da DXF, SVG ve PLT çizimlerini içe aktarabilir; parça adetlerini, döndürme seçeneklerini, malzeme genişliğini ve kesim aralığını ayarlayabilirsiniz. Çözüm sırasında yerleşim önizlemesini izleyebilir, sonuçları kontrol edip DXF çıktısı hazırlayabilirsiniz."],
      ['Üretim için nelere dikkat edilmeli?', "İçe aktarılan çizimin ölçü birimini ve kapalı konturlarını doğrulayın. Deliklerin, iç konturların, döndürmelerin ve ayna dönüşümlerinin beklenen şekilde işlendiğini kontrol edin. Kesim öncesinde oluşan DXF'yi üretim yazılımınızda tekrar açıp ölçüleri inceleyin."],
      ['Rulo malzeme kullanımı', 'Rulo malzemede genişlik sabittir ve yerleşimin kullanılan uzunluğu üretim hesabı için önemlidir. Malzeme genişliğini ve parça aralığını işe uygun seçmek gerekir.'],
    ],
  },
  {
    slug: 'lazer-kesim-nesting',
    label: 'Lazer kesim',
    title: 'Lazer Kesim Nesting | DXF Parça Yerleştirme – Serula',
    description: 'Lazer kesim için DXF parçalarını otomatik yerleştirin. Parça aralığı, delikler, döndürme, malzeme genişliği ve kesim öncesi kontrol hakkında bilgi alın.',
    h1: 'Lazer kesimde nesting ve rulo yerleşimi',
    lead: 'Lazer kesimde DXF parçalarını malzeme genişliğine uygun planlamak için malzeme ve kontur doğrulama adımları.',
    sections: [
      ['Lazer kesim için nesting neden önemlidir?', 'Bir rulo malzeme üzerinde çok sayıda farklı parça kesildiğinde, parçaların sıralanışı ve yönü kullanılan uzunluğu etkileyebilir. Nesting, parçaların belirlenen genişlik, uzunluk ve aralık kuralları içinde yerleşmesini değerlendirmeye yardımcı olur.'],
      ['Parça aralıkları ve konturlar', "Parça-parça mesafesi, kerf ve makinenizin teknik koşulları ayrı kavramlardır. Serula'daki aralık ayarını üretim hattınızın gerektirdiği güvenlik boşluğuna göre belirleyin. Delik ve iç konturların çizimle tutarlı kaldığını kesimden önce kontrol edin."],
      ['Malzeme genişliği ve döndürme', 'Farklı yönlere döndürülebilen parçalar daha fazla yerleşim seçeneği oluşturabilir. Yalnızca imalat koşullarının izin verdiği açılara izin verin; malzeme yönü veya yüzey işlemi varsa bunu dikkate alın.'],
      ['DXF çıktısını gözden geçirin', "Nesting sonucundan çıkan DXF'yi kesim yazılımında açarak mm ölçülerini, iç konturları ve parçaların malzeme üzerindeki yerleşimini inceleyin. Serula, makineye doğrudan kesim komutu gönderdiğini iddia etmez."],
    ],
  },
  {
    slug: 'cnc-nesting',
    label: 'CNC nesting',
    title: 'CNC Nesting Yazılımı | DXF Yerleşim Hazırlığı – Serula',
    description: 'CNC ve düzlemsel malzeme kesimi için DXF, SVG, PLT parçalarını yerleştirme, yönlendirme, kopya adedi ve DXF çıktı kontrolü hakkında bilgi edinin.',
    h1: 'CNC kesim için DXF nesting iş akışı',
    lead: 'CNC üretiminde parçaları malzeme alanına yerleştirmek ve DXF çizimlerini kesime hazırlamak için pratik bir yaklaşım.',
    sections: [
      ['CNC nesting nedir?', 'İki boyutlu CNC işlerinde parçaların rulo malzeme alanına sığdırılması yerleşim planının önemli bir bölümüdür. Nesting, farklı kopya adetlerini ve parçaların uygun yönlerini dikkate alarak aday düzenler oluşturur.'],
      ['Malzeme sınırları ve toleranslar', "Gerçek malzeme genişlikleri, kenar boşlukları ve parça aralıkları iş emrindeki değerlerle uyumlu olmalıdır. Freze uç çapı, bağlama elemanları, tutucu payları ve takım yolları nesting'ten ayrı olarak CAM tarafında doğrulanmalıdır."],
      ['Dosya hazırlama', 'DXF çizimindeki açık kontur, çift çizgi veya beklenmeyen ölçek yerleşim sonucunu etkileyebilir. İçe aktarma sonrası geometriyi kontrol edin ve kopya adetleri ile döndürme seçeneklerini doğrulayın.'],
      ['Nesting ile CAM arasındaki fark', 'Serula parçaların geometrik yerleşimini ve DXF çıktısını hazırlar; makineye özel G-code oluşturma, takım yolu seçimi veya kesim parametresi ayarlama yerine geçmez.'],
    ],
  },
];

function navLinks(currentSlug) {
  const links = [{ slug: '', label: 'Ana sayfa', href: '/' }, ...TOPIC_PAGES.map(page => ({ slug: page.slug, label: page.label, href: `/${page.slug}/` })), { slug: 'nesting-rehberi', label: 'Nesting rehberi', href: '/nesting-rehberi/' }];
  return links.map(link => `<a href="${link.href}"${link.slug === currentSlug ? ' aria-current="page"' : ''}>${link.label}</a>`).join('');
}

function cards(currentSlug) {
  const cards = [['/', 'Ana sayfa', 'Nesting editörünü açın ve dosyalarınızı hazırlayın.'], ...TOPIC_PAGES.filter(page => page.slug !== currentSlug).map(page => [`/${page.slug}/`, page.label, CARD_DESCRIPTION])];
  return cards.map(([href, label, description]) => `<div class="card"><h2><a href="${href}">${label}</a></h2><p>${description}</p></div>`).join('');
}

export function renderTopicPage(page) {
  const url = `${SITE_URL}/${page.slug}/`;
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url,
    inLanguage: 'tr',
    isPartOf: { '@type': 'WebSite', name: 'Serula Nesting Pro', url: `${SITE_URL}/` },
  });
  return [
    '<!doctype html>',
    '<html lang="tr">',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width,initial-scale=1">',
    `  <title>${page.title}</title>`,
    `  <meta name="description" content="${page.description}">`,
    '  <meta name="robots" content="index,follow">',
    `  <link rel="canonical" href="${url}">`,
    '  <meta property="og:type" content="article">',
    '  <meta property="og:site_name" content="Serula Nesting Pro">',
    `  <meta property="og:title" content="${page.title}">`,
    `  <meta property="og:description" content="${page.description}">`,
    `  <meta property="og:url" content="${url}">`,
    '  <meta property="og:image" content="https://serula.site/sparrow-studio-social.png">',
    '  <meta name="twitter:card" content="summary_large_image">',
    '  <link rel="icon" type="image/svg+xml" href="/serula-logo.svg">',
    `  <style>${PAGE_STYLES}</style>`,
    `  <script type="application/ld+json">${schema}</script>`,
    '</head>',
    '<body>',
    `  <header><a href="/" aria-label="Serula Nesting ana sayfa"><strong>Serula Nesting Pro</strong></a><nav aria-label="Sayfalar">${navLinks(page.slug)}</nav></header>`,
    `  <main><div class="hero"><h1>${page.h1}</h1><p class="lead">${page.lead}</p><a class="button" href="/">Nesting uygulamasını aç</a></div>`,
    ...page.sections.map(([heading, body]) => `    <section><h2>${heading}</h2><p>${body}</p></section>`),
    `    <section><h2>Serula hakkında daha fazla bilgi</h2><p>${MORE_INFO}</p><div class="cards">${cards(page.slug)}</div></section>`,
    '  </main>',
    '  <footer><small>© Serula Nesting Pro · <a href="/">Nesting uygulaması</a> · <a href="https://github.com/M93hasan/nesting">Kaynak kodu</a></small></footer>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

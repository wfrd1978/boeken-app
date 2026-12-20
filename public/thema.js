// Licht of donker, al vóór de rest van de app laadt (zodat het scherm niet eerst wit oplicht).
// Keuzes: 'avond' (standaard: donker van 20:00 tot 7:00, en altijd als de iPhone donker staat),
// 'iphone' (precies zoals de iPhone), 'licht' en 'donker'.
(function () {
  var AVOND_VAN = 20;
  var OCHTEND_TOT = 7;

  function keuze() {
    try {
      return localStorage.getItem('weergave') || 'avond';
    } catch (e) {
      return 'avond';
    }
  }

  function toepassen() {
    var k = keuze();
    var uur = new Date().getHours();
    var avond = uur >= AVOND_VAN || uur < OCHTEND_TOT;
    var thema = k === 'licht' ? 'licht' : k === 'donker' || (k === 'avond' && avond) ? 'donker' : '';
    var root = document.documentElement;
    if (thema) root.setAttribute('data-thema', thema);
    else root.removeAttribute('data-thema');
    // De balk van de iPhone bovenin in dezelfde kleur als de achtergrond.
    var donker = thema === 'donker' || (!thema && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', donker ? '#121413' : '#f6f6f4');
  }

  toepassen();

  // Het ontwerp 'Uitgelezen': de klasse 'proef' zet het aan (de naam stamt uit de proefperiode).
  document.documentElement.classList.add('proef');
  // Het startscherm met de animatie één keer per dag: daarna opent de app meteen.
  try {
    var nu = new Date();
    var dag = nu.getFullYear() + '-' + (nu.getMonth() + 1) + '-' + nu.getDate();
    if (localStorage.getItem('startschermDag') === dag) document.documentElement.classList.add('zonder-start');
    else localStorage.setItem('startschermDag', dag);
  } catch (e) {
    // Geen opslag: dan gewoon elke keer het startscherm.
  }
  // De letter alvast ophalen, voor het startscherm.
  var l = document.createElement('link');
  l.rel = 'preload';
  l.as = 'font';
  l.type = 'font/woff2';
  l.crossOrigin = 'anonymous';
  l.href = 'fonts/archivo.woff2';
  document.head.appendChild(l);
  try {
    localStorage.removeItem('proefOntwerp');
  } catch (e) {
    // Geen opslag: niet erg.
  }
  // Elke minuut even kijken, en als de app weer in beeld komt: zo wisselt hij vanzelf om 20:00 en 7:00.
  setInterval(toepassen, 60000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) toepassen();
  });
  window.boekenThema = { toepassen: toepassen };
})();

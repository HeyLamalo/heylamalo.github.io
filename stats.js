// Visitor counts for every page: https://heylamalo.goatcounter.com
// Bio and post links end in ?ref=instagram, ?ref=x-howto and so on. That name shows as the source.
window.goatcounter = {
  path: location.pathname,
  referrer: new URLSearchParams(location.search).get('ref') || document.referrer,
};

const BUTTONS = { go: 'play', toy: 'play', wa: 'share-whatsapp', copy: 'copy', friend: 'share-tool' };
document.addEventListener('click', e => {
  const el = e.target.closest('a, button, #toy');
  if (!el) return;
  let name = BUTTONS[el.id];
  if (!name && el.hasAttribute('download')) name = 'download';
  if (!name && el.href && el.host !== location.host) name = 'open-' + el.hostname.replace('www.', '');
  if (!name) return;
  const page = location.pathname.split('/').filter(Boolean).join('-') || 'home';
  window.goatcounter.count?.({ path: page + ': ' + name, title: name, event: true });
});

const s = document.createElement('script');
s.async = true;
s.src = 'https://gc.zgo.at/count.js';
s.dataset.goatcounter = 'https://heylamalo.goatcounter.com/count';
document.head.append(s);

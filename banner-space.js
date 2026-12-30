// A fixed banner can appear after load, grow, or be folded away. Its visible
// height can differ from the padding reserved by the ad service.
const root = document.documentElement;
let banners = [];

function measure() {
  let bottom = 0;
  for (const banner of banners) {
    const rect = banner.getBoundingClientRect();
    if (rect.top > 0 && rect.top < innerHeight && rect.bottom >= innerHeight - 1 &&
        getComputedStyle(banner).position === 'fixed') {
      bottom = Math.max(bottom, Math.ceil(innerHeight - rect.top));
    }
  }
  root.style.setProperty('--banner-height', bottom + 'px');
}

const sizes = new ResizeObserver(measure);
const changes = new MutationObserver(measure);
function watch() {
  banners = document.querySelectorAll('ins.adsbygoogle');
  sizes.disconnect();
  changes.disconnect();
  for (const banner of banners) {
    sizes.observe(banner);
    changes.observe(banner, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  measure();
}

const inserts = new MutationObserver(watch);
inserts.observe(root, { childList: true });
inserts.observe(document.body, { childList: true });
watch();
window.addEventListener('resize', measure);
document.addEventListener('transitionend', event => {
  if (event.target.matches('ins.adsbygoogle')) measure();
});

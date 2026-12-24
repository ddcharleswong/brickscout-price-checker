// Opens set photos at full size. Without JavaScript the same links open the image file.
const intro = document.querySelector('.static-set-intro');
const mainLink = intro.querySelector('.set-photo-zoom');
const thumbnails = [...intro.querySelectorAll('.set-gallery-thumbnails a')];
const photos = (thumbnails.length ? thumbnails : [mainLink])
  .map((link) => ({ src: link.href, alt: link.querySelector('img').alt }));
let dialog;
let current = 0;

function show(index) {
  current = (index + photos.length) % photos.length;
  const image = dialog.querySelector('img');
  image.style.maxWidth = '';
  image.src = photos[current].src;
  image.alt = photos[current].alt;
  dialog.querySelector('.set-photo-count').textContent = `${current + 1} / ${photos.length}`;
}

function createDialog() {
  dialog = document.createElement('dialog');
  dialog.className = 'set-photo-dialog';
  dialog.setAttribute('aria-label', 'Enlarged set photo');
  dialog.innerHTML = `<img alt="">
<button type="button" class="set-photo-close" aria-label="Close photo">×</button>
<button type="button" class="set-photo-previous" aria-label="Previous photo">‹</button>
<button type="button" class="set-photo-next" aria-label="Next photo">›</button>
<p class="set-photo-count" aria-live="polite"></p>`;
  const image = dialog.querySelector('img');
  // Enlarge small photos only as far as they stay reasonably sharp.
  image.addEventListener('load', () => { image.style.maxWidth = `${image.naturalWidth * 1.75}px`; });
  for (const selector of ['.set-photo-previous', '.set-photo-next', '.set-photo-count']) {
    dialog.querySelector(selector).hidden = photos.length < 2;
  }
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('.set-photo-previous')) show(current - 1);
    else if (event.target.closest('.set-photo-next')) show(current + 1);
    else if (event.target !== image) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (photos.length < 2) return;
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  document.body.append(dialog);
}

intro.addEventListener('click', (event) => {
  const link = event.target.closest('.set-photo-zoom, .set-gallery-thumbnails a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  event.preventDefault();
  if (!dialog) createDialog();
  const selected = link === mainLink
    ? thumbnails.findIndex((thumbnail) => thumbnail.hasAttribute('aria-current')) : thumbnails.indexOf(link);
  show(Math.max(selected, 0));
  dialog.showModal();
});

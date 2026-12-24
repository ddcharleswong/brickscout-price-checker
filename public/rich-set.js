const gallery = document.querySelector('.set-gallery');
gallery.addEventListener('click', (event) => {
  const thumbnail = event.target.closest('.set-gallery-thumbnails a');
  if (!thumbnail || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  event.preventDefault();
  const main = gallery.querySelector('.set-gallery-main img');
  const preview = thumbnail.querySelector('img');
  main.alt = preview.alt;
  main.width = preview.width;
  main.height = preview.height;
  main.src = thumbnail.href;
  gallery.querySelector('.set-photo-zoom').href = thumbnail.href;
  gallery.querySelector('[aria-current]')?.removeAttribute('aria-current');
  thumbnail.setAttribute('aria-current', 'true');
});

for (const button of document.querySelectorAll('[data-youtube-embed]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.title = button.dataset.title;
    player.src = button.dataset.youtubeEmbed + '?autoplay=1';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    button.closest('.set-video-player').replaceChildren(player);
    player.focus();
  });
}

let instagramScript;
for (const button of document.querySelectorAll('[data-instagram-load]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    button.after(button.parentElement.querySelector('template').content.cloneNode(true));
    button.parentElement.querySelector('figcaption a').focus();
    button.remove();

    if (window.instgrm?.Embeds) {
      window.instgrm.Embeds.process();
    } else if (!instagramScript) {
      instagramScript = document.createElement('script');
      instagramScript.src = 'https://www.instagram.com/embed.js';
      instagramScript.async = true;
      instagramScript.addEventListener('error', () => {
        instagramScript.remove();
        instagramScript = undefined;
      });
      document.head.append(instagramScript);
    }
  });
}

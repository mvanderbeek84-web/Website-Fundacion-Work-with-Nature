Fundación Work with Nature · website
=====================================

Open index.html in your browser to see the site.
Add ?review to the end of the address (index.html?review) to see every
draft text and placeholder outlined.

Pages
  index.html     the one-page website
  videos.html    All videos (trail cameras + research films)
  photos.html    All photos (gallery + photos of the four goals)
  library.html   Full library
  privacy.html   Privacy & disclaimer

Folders
  content\content.js  ALL texts in English and Spanish, plus settings. Edit texts here.
  css\style.css       styles
  js\main.js          behaviour (language switch, rows, pop-ups, contact form)
  js\early.js         one line that runs first (kept separate for the security policy)
  assets\             photos, videos, logos and fonts (fonts are stored here, not loaded from Google)

Security
  - No server, database, login, cookies or statistics. The contact form only opens the
    visitor's own email app. Donations happen on the Adopt Rainforest website.
  - _headers adds security headers on Cloudflare. Every page also has a
    Content-Security-Policy line in its <head>: it allows only this site's own files and
    the Google Maps embed. When you add an outside service (for example YouTube or Vimeo
    video embeds), its address must be added there, or the browser blocks it.
  - Keep every video file under 25 MB (Cloudflare limit).

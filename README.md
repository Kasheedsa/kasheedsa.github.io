# Kasheed كشيد — Official Website

الموقع الرسمي لـ **كشيد** · صخمات مفصّلة يدويًا من الشرقية إلى العالم.
The official website of **Kasheed**, handcrafted waistcoats from the Eastern Province.

Static site (plain HTML/CSS, a few lines of JS). No build step.

## Structure

```
index.html            The whole site: pages Home, Kanaf, Collection, Story, Ordering (#kanaf, #collection, #story, #order)
assets/site.css       Colours, type, layout and animation
assets/site.js        Language, page menu, scroll reveals, Kanaf colour/size picker
404.html              Not-found page
img/                  Product, lookbook, box and logo images; og-image.jpg for link previews
favicon.ico, favicon-32.png, apple-touch-icon.png, site.webmanifest
robots.txt, sitemap.xml, .nojekyll
BRAND.md              Confirmed brand facts: names, colours, sizes, policies
.github/workflows/pages.yml   Auto-deploy to GitHub Pages on push to main
```

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000   (add ?lang=en for English)
```

## Publish (GitHub Pages)

Live at **https://kasheedsa.github.io/**. Settings → Pages → Source is **GitHub Actions**;
every push to `main` deploys automatically.

### Custom domain (e.g. kasheed.sa)

1. Settings → Pages → Custom domain → enter the domain, tick *Enforce HTTPS*.
2. At your DNS provider: `CNAME www → kasheedsa.github.io`, and for the apex add the four
   GitHub Pages `A` records (185.199.108.153, .109.153, .110.153, .111.153).
3. Add a `CNAME` file containing the domain, and replace `https://kasheedsa.github.io`
   with the new domain in `index.html`, `robots.txt` and `sitemap.xml`.

The site also works as-is on Netlify, Cloudflare Pages or Vercel (publish directory: repo root).

## Editing

- **WhatsApp number**: search `966511858997` in `index.html`.
- **Kanaf price**: add it on the Kanaf page next to the colour picker (search `السعر يُعلن قريبًا`).
- **Samt and Shahm**: shown as "coming soon" with pre-blurred images `img/soon-*.jpg`; swap in the real images when they launch.
- **Language**: visitor choice is remembered; `?lang=en` / `?lang=ar` forces one.

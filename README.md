# Vantix Radio

A static radio site made with HTML, CSS, and browser JavaScript. There is no Vite, Node build, package manager, PHP runtime, or server-side code. GitHub Pages can publish the repository as-is.

## Customize

Edit [`config.js`](config.js) to change the station name, subtitle, stream URL, AzuraCast host and station shortcode, logo, Discord invite, refresh interval, colors, and page title. The same file holds GhostDaKid's profile image and Linktree destinations. Replace `assets/logo.png` or `assets/ghostdakid.jpg` to update the artwork.

The player reads AzuraCast's documented static now-playing endpoint, `/api/nowplaying_static/{station}.json`. It shows the current song, listener count, and recently played tracks. Starting playback opens a dedicated player tab or window; that tab owns the stream and remains open while you navigate between station pages. The dock on each page and supported lock screens control that shared session. On iPhone, use Safari's **Share ? Add to Home Screen** to install the site, then tap play to start the stream.

## Publish with GitHub Pages

1. Push this repository to GitHub.
2. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select your publishing branch (usually `main`) and the `/(root)` folder, then save.
3. GitHub Pages will publish the files directly and redeploy when you push commits. No build command or workflow is needed. `.nojekyll` is included so GitHub Pages serves the repository as static files.

The included `CNAME` sets `vantixradio.online` as the intended custom domain. Configure that domain under GitHub Pages and point its DNS to GitHub Pages. To use only the default `github.io` address, remove `CNAME` and update the sitemap and `robots.txt` to that address.

All site links are relative, so the site also works when GitHub serves it under a repository path. The live stream and metadata still depend on the radio host being online; metadata also requires that host to allow cross-origin browser requests.

For the data format, see the [AzuraCast now-playing API guide](https://www.azuracast.com/docs/developers/now-playing-data/). For GitHub Pages branch publishing, see [GitHub's Pages documentation](https://docs.github.com/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

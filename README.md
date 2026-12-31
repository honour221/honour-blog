# Honour's Blog 📰

My own little corner of the internet — a personal blog with a vintage newspaper soul. No build tools, no frameworks, no algorithm. Just HTML, CSS and JavaScript.

**Live site:** [honour221.github.io/honour-blog](https://honour221.github.io/honour-blog/)

## What's inside

- **Home feed** with a featured post, post grid, and the latest stories
- **Search** across titles, excerpts and full post content (`/` focuses the search box)
- **Category filters** — filter from the chips or the sidebar; links are shareable (`?category=Opinion`)
- **Full post pages** with reading progress bar, prev/next navigation, related posts and a copy-link button
- **About section**, **Snapshots** gallery and **Elsewhere on the Web** links
- **Guestbook** that saves notes in the browser (`localStorage`)
- **Visitor counter** that counts visits per browser
- Fully **responsive**, keyboard-friendly, with reduced-motion support
- Custom **404 page** for GitHub Pages

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: feed, filters, about, gallery, links, guestbook |
| `post.html` | Single post view — reads the `?slug=` query parameter |
| `404.html` | Friendly "page not found" page |
| `assets/posts.js` | All blog posts (title, category, date, body) |
| `assets/app.js` | Search, filters, guestbook, counter, post rendering |
| `assets/style.css` | The newspaper look |

## Run it locally

No install needed. Either:

1. Double-click `index.html`, or
2. Use VS Code **Live Server** (port `5501` is already configured in `.vscode/settings.json`), or
3. Run a tiny server:

```powershell
python -m http.server 5501
```

Then open <http://localhost:5501>.

## Writing a new post

Open `assets/posts.js` and add an object to the `BLOG_POSTS` array:

```js
{
  slug: 'my-new-post',              // used in the URL: post.html?slug=my-new-post
  title: 'My New Post',
  category: 'Life & Musings',       // or Everyday Life, Opinion, Reflections, Just For Fun
  date: '2025-06-01',               // YYYY-MM-DD, newest first on the home page
  readTime: 3,
  cover: '📰',
  excerpt: 'One or two sentences shown on the cards.',
  body: `
    <p>Your post goes here.</p>
    <h3>A subheading</h3>
    <p>More words.</p>
  `
}
```

That's it — the feed, sidebar, category counts, search and post pages update automatically.

## Notes

- **Guestbook & visitor counter** are stored in each visitor's browser (`localStorage`). There's no server or database, so notes are visible on the device they were written on. If you ever want a shared guestbook, a small backend or a service like Supabase/Firebase would do it.
- The gallery currently uses decorative snapshot cards as placeholders — swap in real photos whenever you like.
- Fonts (all via Google Fonts): **Abril Fatface**, **Special Elite**, **Courier Prime**.

## Deploying

The site is deployed with **GitHub Pages** straight from the `main` branch of this repo. Push to `main` and the live site updates automatically.

Made with 💛 by [Honour](https://github.com/honour221).

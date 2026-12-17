# Portfolio

A dark, minimal portfolio site with a numbered project showcase. Built with Next.js (App Router), Tailwind CSS v4, Motion, and three.js.

## Run it

```bash
npm run dev
```

Then open http://localhost:3000.

## Make it yours

**Everything on the site is driven by one file: [`lib/data.ts`](lib/data.ts).**

- `site` — your name, role, tagline, location, email, and social links
- `about` — bio paragraphs and skill tags
- `projects` — the project showcase. Each entry has a title, tags, description,
  year, tech list, and optional `live` / `source` links. Set `featured: true`
  to show it on the home page; every entry appears on `/projects`.
- `experience` — work history for the timeline section

### The chocolate box (`/art`)

The top of the Art page is a box of chocolates. Each chocolate opens one
artwork from `artGallery` in [`lib/data.ts`](lib/data.ts), so adding, removing
or reordering art there changes the box as well.

- [`lib/chocolates.ts`](lib/chocolates.ts) sets which chocolate each piece gets
  (`assortment`), how many sit in a row (`BOX_COLUMNS`), and has an `extras`
  list for anything that is not in the gallery.
- The 3D models are in `components/chocolate-box/confections.ts`, the box, lid
  and lighting in `scene.ts`, and the sounds in `sound.ts`.

### Project preview images

Each project card shows a generated gradient panel by default (colors come from
the `gradient` field). To use a real screenshot instead, drop an image into
`public/` and set `image: "/my-screenshot.png"` on the project.

## Structure

- `app/page.tsx` — home: hero, about, selected projects, experience, contact
- `app/projects/page.tsx` — full numbered project archive (01–NN)
- `components/ProjectCard.tsx` — the numbered project card
- `app/globals.css` — theme tokens (change `--accent` to re-color the site)

## Deploy

Push to GitHub and import into [Vercel](https://vercel.com/new) — zero config needed.

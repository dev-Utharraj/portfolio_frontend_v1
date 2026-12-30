# Portfolio frontend

Next.js 16 app with three parts: the public portfolio (`/`), the admin dashboard (`/admin`) and a
chat assistant on every public page. All content comes from the portfolio backend; its endpoints
are described in [docs/api-endpoints.md](../docs/api-endpoints.md).

## Run it

```sh
cp .env.example .env.local   # then adjust the addresses
npm install
npm run dev
```

The backend must list this app's origin in `CORS_ORIGINS` (`http://localhost:3000` by default).
If the app runs on another port, sign-in, the contact form and the assistant are blocked until that
origin is added.

On a new installation, open `/admin/setup` once to create the administrator.

`npm run lint` and `npm run build` check the code. `NEXT_PUBLIC_*` values are fixed at build time,
so rebuild after changing them.

## Structure

| Path | Contents |
| --- | --- |
| `src/app` | Routes: `(site)` is public, `admin/(panel)` needs a signed-in administrator |
| `src/components` | `site`: the public pages, `site/motion`: their animations, `ui`: shared controls, `brand`: icons and the admin's tile graphics |
| `src/app/site.css` | Colours, effects and animations of the public pages, all scoped to `.site` |
| `src/features/admin` | Dashboard. `resources/index.ts` defines every list, form and filter |
| `src/features/chat` | Assistant |
| `src/lib/api` | `http.ts` (requests, errors), `public*.ts` (public) and `admin.ts` (authenticated) |
| `src/types/api.ts` | API response types |

## Things to know

- **Caching:** public pages are cached and refreshed at most a minute after a change. Changes made
  in the dashboard clear that cache, so they appear at once.
- **Empty sections:** a section without content is left out of the page and the navigation.
- **Sign-in:** the access token is kept in memory and renewed with the backend's HttpOnly cookie.
- **Icons** come from `react-icons`. `src/lib/areas.ts` sets the icon and colour of each subject.
  Skills, technologies, services and social links get a logo that matches their name
  (`src/components/brand/BrandIcon.tsx`) unless an icon is uploaded.
- **Images** can come from any address entered in the dashboard, so they are not resized by Next.js.
  Upload them at a sensible size.
- **Theme:** public pages start dark with a crimson main colour. The public `theme` setting
  (`primary_color`, `dark_mode`) changes both. The exact pair `#2d3bf0` with `dark_mode: false`,
  which the settings page suggested before the redesign, counts as not set.
- **Introduction:** the first sentence of the short bio appears beside the portrait and the rest as
  the large text below it. A portrait with a transparent background shows the coloured arch behind it.
- **Skill bars** appear for skills with a level (such as "Advanced" or "80%") or years of
  experience. Other skills are listed without a bar.
- **Animations** are switched off for visitors who prefer reduced motion.

## The assistant

`src/features/chat` talks to the chatbot service in [ai-chatbot](../ai-chatbot/README.md), whose
address is `NEXT_PUBLIC_CHAT_API_URL`. The service holds the AI key and enforces the daily limit;
the chat window only shows what is left. History is kept in the browser tab only. Without the
service the rest of the site works and the chat shows an error.

# WEBVEXA — Digital Invitation Studio

A responsive digital invitation builder starter project for `https://webvexa.netlify.app`.

## Included
- Luxury/minimal responsive landing page
- Invitation builder with live preview and 4 visual themes
- Draft creation with a private, unguessable edit link
- Netlify Function backend using Netlify Blobs
- Unique public invitation URL: `/p/<slug>`
- **Published invitations are permanently locked** in the normal app workflow
- About, Contact, Privacy Policy and Terms pages
- SEO metadata, canonical URLs, robots.txt and sitemap.xml
- Instagram contact link: `@pratik_singh443`

## Deploy to Netlify
1. Upload this project folder to a Git-connected Netlify site or deploy it using Netlify Drop/CLI.
2. Make sure the site name/domain is `webvexa.netlify.app`.
3. Netlify Functions are configured in `netlify.toml`.
4. Netlify Blobs is used as persistent storage. It requires a deployed Netlify site/context; local development should use `netlify dev`.
5. Install dependencies with `npm install` if deploying through a local build workflow.
6. Test creating a draft, opening its private edit link, saving, publishing, then visiting its public `/p/...` URL.

## Important product behaviour
- Visitors do not need an account.
- Draft editing is available only through the secret edit URL.
- Publishing permanently locks the invitation. The public invitation cannot be updated through the app.
- Public pages are marked `noindex` in this starter because event invitations may include personal details. This is safer for privacy, but means they are not intended to appear in Google results.
- The privacy policy and terms are starter templates. Review and adapt them before launch.
- No AdSense code is included. Apply for AdSense only after the site has substantial original public content, clear navigation, and all policies/contact information are accurate. Approval is not guaranteed.
- Free service tiers have limits and can change. Check Netlify's current limits before public launch.

## Security notes / production checklist
- Keep private edit links secret. Anyone who has the link can edit an unpublished draft.
- Add rate limiting and bot protection before broad public launch.
- Add a deletion/support workflow before accepting real users' personal event information.
- Consider stricter image validation and malware scanning if image uploads become a major feature.
- Do not promise permanent storage or availability.
- A slug is public and guessable; private draft tokens are separate from public links.

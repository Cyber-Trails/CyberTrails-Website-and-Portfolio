# CyberTrails: Website and Portfolio

The website and portfolio of **Mildred Owens**, cybersecurity professional and independent AI systems builder. Publishes as CyberTrails, "Chronicles of a Cybersecurity Enthusiast".

**Live site: https://cybertrails.tech**

## What is on the site
- **About**: background, milestones and how I work.
- **Portfolio and Projects**: course and lab projects with write-ups, plus the CIPHER presentation.
- **CIPHER**: my AI assistant project, with its story, a security-first presentation, and dated test results.
- **Credentials**: certifications, training, job simulations and competition results.
- **Publications**: articles and writing.
- **Resume**: the current resume page.
- **Connectome**: an interactive map of the site's topics.
- **Contact**.

## How it's built
A real-time 3D site. It's designed phone first, with a calmer version for visitors who prefer reduced motion. It's hand-built, static and hosted on Cloudflare Pages.

## Folder guide
- `*.html`: the pages. `src/`: page code, scenes and shaders. `assets/`: approved images, video and decks.
- `data/`: public data only. `connectome/`: the interactive map.
- `vendor/`: self-hosted libraries, pinned. `_headers`: security headers (strict Content Security Policy, HSTS, no framing).

## Security notes
- Every script is served from this site. There are no inline scripts, so the Content Security Policy needs no `unsafe-inline` for scripts.
- Nothing private is published here. CIPHER's implementation is maintained privately and is not part of this repository.

## Who did what
I set the requirements, make the design and security decisions, and test and approve the result. AI coding agents write the code and automated tests under my direction.

## Status and accuracy
Test results and claims on the site are dated and limited to what has been tested. See the site itself for the latest.

&copy; Mildred Owens. All rights reserved. The code and content are shared here for viewing as part of my portfolio.

# CMS User & Editorial Guide

## Accessing CMS Studio

Navigate to **`/cms-studio`** (or `/admin`, which redirects to `/cms-studio`) and sign in with your institutional credentials.

---

## Publishing Workflow

All editorial collections (`pages`, `products`, `technologies`, `research`, `articles`, `news`, `careers`) follow a four-stage workflow:

1. **Draft (`draft`)**: Initial authoring state. Visible only to authenticated staff inside CMS Studio.
2. **In Review (`review`)**: Submitted by an Author for editorial or technical verification.
3. **Approved (`approved`)**: Cleared by an Editor or Admin, ready for release.
4. **Published (`published`)**: Live on the public corporate website and included in `/sitemap.xml` and `/api/v1/search`.

> **Important Policy:** Flagship product **MIRACLE LAMP** must retain `developmentStatus: "in_development"` until formally authorized for release by leadership.

---

## Managing Key Content

- **Site Settings (`site-settings`)**: Controls homepage hero headline, supporting copy, slogan, closing statement, and social media URLs.
- **Navigation (`navigation`)**: Manage `header`, `footer_corporate`, `footer_technology`, `footer_products`, `footer_resources`, and `footer_legal` menus with nested dropdown items.
- **Media (`media`)**: Accepts validated image and document MIME types; automatically generates `thumbnail`, `card`, and `hero` responsive variants.
- **Enquiries (`enquiries`)**: View and triage inbound contact submissions submitted via `/contact`.

# API Documentation

## 1. Custom Application APIs (`/api/v1/*`)

### `POST /api/v1/enquiries`
Submits a corporate enquiry from the `/contact` page.
- **Rate Limit:** 5 requests/hour per client IP
- **Validation:** Zod schema (`fullName`, `email`, `organization`, `subject`, `enquiryType`, `message`)
- **Response (`201 Created`):**
  ```json
  { "success": true, "message": "Enquiry received." }
  ```

### `GET /api/v1/search?q=<query>`
Searches across published `pages`, `products`, `technologies`, `research`, `articles`, `news`, and `careers`.
- **Rate Limit:** 60 requests/minute per client IP
- **Response (`200 OK`):**
  ```json
  {
    "query": "miracle",
    "results": [
      { "type": "product", "title": "MIRACLE LAMP", "href": "/products/miracle-lamp", "summary": "..." }
    ]
  }
  ```

### `GET /api/v1/admin/dashboard-stats`
Returns collection counts for authenticated CMS administrators. Requires an authenticated Payload session.

---

## 2. Observability & Discovery Endpoints

- **`GET /api/metrics`**: Exposes Prometheus metrics (`prom-client`) when called with `Authorization: Bearer <METRICS_AUTH_TOKEN>`.
- **`GET /sitemap.xml`**: Dynamically generated XML sitemap including static corporate routes and all published CMS slugs.
- **`GET /robots.txt`**: Search engine crawl rules (disallows `/cms-studio` and `/api/`).

---

## 3. Payload CMS Auto-Generated APIs

- **REST API:** `/api/cms/<collection>` (e.g. `/api/cms/products`)
- **GraphQL API:** `/api/graphql`

Both enforce collection-level `access` rules so unauthenticated callers can only read `published` content.

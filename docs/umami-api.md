# Umami API Notes For This Repo

This document summarizes the Umami API surface used by this MCP server so future work can start from repo-local documentation instead of re-reading the official docs every time.

## API Base URL

- Self-hosted: use the API base, usually `https://your-umami-host/api`
- Umami Cloud: use `https://api.umami.is/v1`

This repo assumes `UMAMI_API_URL` already points at the API base.

## Authentication

### 1. API key mode

- Env: `UMAMI_API_KEY`
- Header: `x-umami-api-key: <key>`
- Intended for Umami Cloud, but works anywhere the key is supported

### 2. Username/password mode

- Env: `UMAMI_USERNAME`, `UMAMI_PASSWORD`
- Login endpoint: `POST /auth/login`
- Request body:

```json
{
  "username": "admin",
  "password": "secret"
}
```

- Response includes a bearer `token`
- This repo caches the token in memory
- If a normal API request returns `401`, the repo clears the token, logs in again once, and retries once

### Current user lookup

- Endpoint: `GET /me`
- Used by `umami_ping`
- Expected shape:

```json
{
  "user": {
    "id": "user-id",
    "username": "admin"
  }
}
```

Other fields may also appear. This repo only depends on `user`.

## Website Discovery

### `GET /websites`

Used by:

- `umami_list_websites`
- `umami_find_website`

Query params used here:

- `page`
- `pageSize`
- `search`
- `includeTeams=true`

Expected response shape:

```json
{
  "data": [
    {
      "id": "website-id",
      "name": "My Site",
      "domain": "example.com",
      "createdAt": "..."
    }
  ],
  "count": 1
}
```

## Analytics Endpoints

All website-scoped endpoints use:

- `websiteId`
- `startAt`
- `endAt`

This repo accepts ISO strings or millisecond timestamps, then normalizes them to milliseconds before calling Umami.

### `GET /websites/:websiteId/stats`

Used by `umami_get_stats`

Important response fields:

- `pageviews`
- `visitors`
- `visits`
- `bounces`
- `totaltime`
- `comparison`

### `GET /websites/:websiteId/pageviews`

Used by `umami_get_pageviews`

Query params used:

- `startAt`
- `endAt`
- `unit`
- `timezone`
- `compare`
- shared filters

Important response fields:

- `pageviews`
- `sessions`

`compare` values used here:

- `prev`
- `yoy`

### `GET /websites/:websiteId/metrics`

Used by `umami_get_breakdown` when `expanded=false`

Query params used:

- `startAt`
- `endAt`
- `type`
- `limit`
- `offset`
- shared filters

Expected row shape:

```json
{
  "x": "/pricing",
  "y": 123
}
```

### `GET /websites/:websiteId/metrics/expanded`

Used by `umami_get_breakdown` when `expanded=true`

Expected row shape:

```json
{
  "name": "/pricing",
  "pageviews": 123,
  "visitors": 100,
  "visits": 110,
  "bounces": 12,
  "totaltime": 3456
}
```

Supported `type` values used by this repo:

- `path`
- `entry`
- `exit`
- `title`
- `query`
- `referrer`
- `channel`
- `domain`
- `country`
- `region`
- `city`
- `browser`
- `os`
- `device`
- `language`
- `screen`
- `event`
- `hostname`
- `tag`
- `distinctId`

### `GET /websites/:websiteId/active`

Used by `umami_get_active`

Expected response shape:

```json
{
  "visitors": 3
}
```

### `GET /websites/:websiteId/events/series`

Used by `umami_get_events_series`

Query params used:

- `startAt`
- `endAt`
- `unit`
- `timezone`
- shared filters

Expected row shape:

```json
{
  "x": "signup",
  "t": "2026-04-23T01:00:00.000Z",
  "y": 12
}
```

## Shared Filters

This repo reuses the same filter object across stats-like tools:

- `path`
- `referrer`
- `title`
- `query`
- `browser`
- `os`
- `device`
- `country`
- `region`
- `city`
- `hostname`

Filters are flattened into Umami query params, for example:

```json
{
  "filters": {
    "path": "/pricing",
    "country": "China"
  }
}
```

becomes:

```text
?path=/pricing&country=China
```

## Error Mapping In This Repo

- Missing env or invalid base URL/timezone -> `config_missing`
- Bad login or rejected API key/token -> `auth_failed`
- Website endpoint `404` -> `website_not_found`
- Other Umami `4xx` / `5xx` -> `umami_http_error`
- Request timeout -> `network_timeout`
- Other fetch failures -> `network_error`
- Bad timestamps or invalid arguments -> `invalid_input`

## Explicitly Out Of Scope

- User management
- Website creation, update, or deletion
- Event writes
- Browser automation
- DOM scraping

## Official Sources

- [Umami API Authentication](https://docs.umami.is/docs/api/authentication)
- [Umami Website Stats API](https://docs.umami.is/docs/api/website-stats)
- [Umami Websites API](https://docs.umami.is/docs/api/websites)
- [Umami Me API](https://docs.umami.is/docs/api/me)
- [Umami Cloud API Key](https://docs.umami.is/docs/cloud/api-key)
- [Umami API Client](https://docs.umami.is/docs/api/api-client)

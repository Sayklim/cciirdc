# 02 - Existing Architecture (as implemented)

Legend: dashed or "UNVERIFIED" items cannot be confirmed from source.

## System context
```mermaid
flowchart LR
  V[Public visitors] -->|HTTPS| S[cciirc.gov.et - Plesk]
  A[Admins / editors] -->|HTTPS /admin| S
  S --> DB[(MySQL)]
  S -.-> G[Google Fonts]
  S -.-> U[Unsplash images]
  S -.-> UI[ui-avatars.com]
  S -.->|UNVERIFIED| M[Mailboxes @cciirc.gov.et]
```

## Application architecture
```mermaid
flowchart TB
  subgraph Browser [React SPA - Vite build]
    P[Pages] --> SV[services/*.ts] --> API[lib/apiConfig fetch]
    P --> I18[i18next: am/en JSON]
    AU[AuthContext + localStorage JWT]
  end
  subgraph Node [server/index.js - Express 5]
    ST[express.static dist] --- R[Routes: auth, news, services, gallery, resources, content, feedback]
    R --> MW[authenticateToken / authorizeRoles]
    R --> POOL[mysql2 pool]
  end
  API -->|/api JSON| R
  POOL --> DB[(MySQL: 7 tables)]
```

## Frontend/backend communication and request lifecycle
```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Express
  participant D as MySQL
  B->>N: GET /news (SPA route)
  N-->>B: index.html (catch-all)
  B->>N: GET /locales/am/translation.json
  B->>N: GET /api/news
  N->>D: SELECT * FROM news ORDER BY created_at DESC
  D-->>N: rows (incl. base64 images)
  N-->>B: JSON (no pagination/cache headers)
```

## Entity-relationship (no foreign keys exist)
```mermaid
erDiagram
  users { varchar id PK
    varchar username UK
    varchar email
    varchar password_hash
    enum role }
  news { varchar id PK
    text title
    text title_am
    longtext content
    longtext content_am
    varchar date
    longtext image_url }
  services { varchar id PK
    text title
    text title_am
    longtext details
    longtext image_url }
  gallery { varchar id PK
    text title
    varchar date
    longtext image_url }
  resources { varchar id PK
    text title
    varchar type
    text url }
  site_content { varchar content_key PK
    json content_data }
  feedback { varchar id PK
    varchar email
    text message
    int rating }
```
`site_content` holds home, about, contact, footer and `users_list` JSON blobs keyed by name.

## Authentication and authorization
```mermaid
sequenceDiagram
  participant U as Admin
  participant B as SPA
  participant N as API
  participant D as DB
  U->>B: username + password
  B->>N: POST /api/auth/login
  N->>D: SELECT user
  N->>N: bcrypt.compare, jwt.sign(8h)
  N-->>B: user + token
  B->>B: localStorage etidi_session
  B->>N: write request + Bearer token
  N->>N: verify JWT, check role list
  N->>D: INSERT/UPDATE/DELETE
```
Roles: admin (all, including delete and set_password for anyone), editor (create/update content), guest (read-only in practice).

## Content publishing workflow (current)
```mermaid
flowchart LR
  E[Editor fills form] --> V{Client-side checks only}
  V --> W[POST/PUT with JWT] --> L[Live immediately]
```
No draft, review, schedule, history, or undo. Delete is permanent.

## Deployment architecture
```mermaid
flowchart LR
  Dev[Developer PC: npm run build to server/dist] -->|manual upload, UNVERIFIED| Plesk
  subgraph Plesk [Plesk host - UNVERIFIED details]
    Prox[Apache/Nginx] -.-> Node[Node app: server/index.js]
    Node --> DBH[(MySQL - UNVERIFIED host)]
  end
```
The source implies a manual workflow: build locally, then zip or copy `server/` (evidence: `server.zip`, `server_good.zip`, `dist_good*`). No pipeline, staging environment, or rollback tooling was found.

## Initial observations
Strengths: small and understandable, lazy-loaded routes, bcrypt hashing, parameterized queries throughout (no SQL injection pattern seen in `index.js`), per-route role checks, an error boundary, and a JSON-based translation setup with Amharic font loaded.
Main gaps are in `findings-register.md` (F-001 to F-019).

# Security Policy

## Supported scope

Aida Dev Hub is currently designed as a single-user application running on the local machine. The development entry point binds to `127.0.0.1` and does not provide user authentication or multi-user authorization.

Do not change the host to `0.0.0.0` or expose this application to a public network without first implementing authentication, authorization, CSRF protections appropriate to the deployment, HTTPS, and production server configuration.

## Reporting a vulnerability

Please do not publish secrets, personal data, database files, or exploit details in a public issue. For a private project, contact the repository owner directly with a concise description, impact, and reproduction steps.

## Current protections

- API fields and value ranges are validated server-side.
- SQL values are passed through parameterized queries.
- Dynamic UI content is inserted with DOM APIs and `textContent` rather than HTML string injection.
- Request bodies are limited to 64 KiB.
- Basic browser security headers are added to responses.
- Local database files, environment files, and backups are excluded from Git by `.gitignore`.

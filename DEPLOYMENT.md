# Enterprise Production Deployment Guide - CivicVision AI

This guide details the steps required to deploy **CivicVision AI** to an enterprise cloud or containerized production environment (Docker / Kubernetes).

---

## 🐋 Docker Containerization

The repository contains container configurations for all microservices in [docker-compose.yml](file:///d:/self_learing/docker-compose.yml).

### Docker Compose Quick Start
```bash
docker-compose up --build -d
```

### Services Breakdown

| Container | Base Image | Internal Port | Host Port | Environment Config |
|---|---|---|---|---|
| `db` | `postgres:15-alpine` | 5432 | 5432 | `POSTGRES_DB=civicvision`, `POSTGRES_USER=postgres` |
| `ai-service` | `python:3.11-slim` | 8001 | 8001 | `WORKERS_COUNT=4`, `USE_GPU=false` |
| `backend` | `eclipse-temurin:21-jre` | 8080 | 8080 | `SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/civicvision` |
| `frontend` | `nginx:alpine` | 80 | 80 / 3000 | Static SPA served via Nginx |

---

## 🔒 Production Security Checklist

1. **JWT Secret Key**: Change `civicvision.jwt.secret` in `application.yml` to a cryptographically secure 512-bit Base64 encoded string.
2. **Database Credentials**: Pass database password via environment variable `SPRING_DATASOURCE_PASSWORD` instead of plain text.
3. **CORS Restrictions**: Update `SecurityConfig.java` and FastAPI `CORSMiddleware` `allow_origins` to explicit production domain names (e.g. `https://civicvision.city.gov`).
4. **SSL/TLS Termination**: Configure Nginx reverse proxy to terminate HTTPS traffic with valid TLS certificates (Let's Encrypt / Cert-Manager).

---

## 📈 Monitoring & Health Checks

- **Spring Boot Actuator**: `GET http://localhost:8080/actuator/health`
- **FastAPI Health Check**: `GET http://localhost:8001/`
- **PostgreSQL Connection Pool**: Monitor HikariCP connection metrics via `/actuator/metrics/hikaricp.connections.active`.

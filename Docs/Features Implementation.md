# Vectra Features & Implementation Progress

## ✅ Phase 1: Core Backend & Auth (In Progress)

### **1. Infrastructure**
- [x] Initialized Next.js 16 project in `apps/web`.
- [x] Configured MongoDB Atlas integration via `lib/mongodb.ts`.
- [x] Established `.env.local` template for secrets (MongoDB, JWT, Telegram).

### **2. Database Models (Mongoose)**
- [x] **User Model:** Stores username, hashed password, and Telegram ID.
- [x] **Block Model:** Stores metadata for files, notes, and tags with linking capabilities.

### **3. Authentication (JWT)**
- [x] Implemented JWT-based session management using `jose`.
- [x] Cookie-based auth with automatic session updates.
- [x] Auth Middleware to protect `/dashboard`, `/heap`, and `/settings` routes.

### **4. Storage (Next Steps)**
- [ ] Implement Telegram Bot API service.
- [ ] Create Upload/Download API routes.
- [ ] Client-side file hashing (SHA-256).

## 🛠 Project Structure

- `apps/web/lib`: Shared utilities (db, auth, telegram).
- `apps/web/models`: Mongoose schemas.
- `apps/web/app/api`: API endpoints for storage and blocks.
- `apps/web/middleware.ts`: Route protection.

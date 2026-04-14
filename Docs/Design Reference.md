# Vectra Design Reference (Web Prototype)

Vectra is a link-based file management system using Telegram for unlimited storage. This design focuses on a **Web-First Prototype** using Next.js and MongoDB.

## 1. Foundational Principles (Prototype Phase)

1.  **Web-First:** Optimized for browser access with a cloud-synced backend.
2.  **Everything is a Block:** Files, notes, and tags are stored as "Blocks" in MongoDB.
3.  **Linking Over Folders:** Navigation via `@mentions` and `#tags`.
4.  **Telegram Storage:** Leverages Telegram Bot API for storage (20MB limit for standard, 2GB via Local Bot Server).
5.  **Future-Proofing:** Data structures are designed to be compatible with future Local-First (SQLite/CRDT) requirements.

## 2. Technical Stack (Phase 1)

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js (App Router) |
| **Language** | TypeScript |
| **Database** | MongoDB Atlas (Free Tier) |
| **Storage** | Telegram Bot API |
| **Styling** | Tailwind CSS + Lucide Icons |
| **Deployment** | Vercel / Docker |

## 3. Data Models (MongoDB)

### **Blocks Collection**
```json
{
  "_id": "ObjectId",
  "userId": "string",
  "type": "file | note | tag",
  "name": "string",
  "content": "string", // Markdown or JSON
  "fileInfo": {
    "hash": "sha256",
    "size": "number",
    "mimeType": "string",
    "telegramFileId": "string",
    "telegramMessageId": "number"
  },
  "tags": ["string"],
  "links": ["ObjectId"], // Bidirectional references
  "createdAt": "date",
  "updatedAt": "date"
}
```

## 4. Prototype Roadmap

### Phase 1: Web MVP
- [ ] Initialize Next.js project with Tailwind.
- [ ] Connect MongoDB Atlas.
- [ ] Implement Telegram Bot Upload/Download API routes.
- [ ] Create a "Heap" view (chronological feed of all blocks).

### Phase 2: Linking & UI
- [ ] Implement Tagging and Mentions.
- [ ] Build a simple Markdown editor for notes.
- [ ] File preview gallery (Images/PDFs).

### Phase 3: Transition to Local-First
- [ ] Integrate SQLite (WASM) for browser caching.
- [ ] Implement Yjs sync between MongoDB and SQLite.


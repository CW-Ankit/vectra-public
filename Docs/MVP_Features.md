# MVP Features — Drive-Like File Management Software

## 1. Authentication & User Access
- User registration (email + password)
- User login / logout
- JWT-based session authentication
- Protected dashboard routes
- Session persistence using HTTP-only cookies
- Basic user profile data

---

## 2. Core File Management
- Single file upload
- Multiple file upload
- Drag-and-drop upload
- Folder upload support
- File download
- File delete (soft delete)
- Restore deleted files from Trash
- Permanent delete
- Rename files
- Move files between folders
- Copy / duplicate files
- File size validation
- Supported file type validation

---

## 3. Folder Management
- Create folder
- Rename folder
- Delete folder
- Move folders
- Nested folders
- Breadcrumb navigation
- Sidebar folder tree
- Expand / collapse folder hierarchy

---

## 4. File Metadata Management
- Store metadata in MongoDB
- File name
- File type / MIME type
- File size
- Upload timestamp
- Last modified timestamp

- Owner ID
- Parent folder ID
- File checksum / hash
- Storage reference ID
- Preview reference

---

## 5. Dashboard Navigation
- Home dashboard
- My Files / My Drive
- Recent files
- Starred / Favorites
- Trash
- Shared with me (basic placeholder for future)
- Sidebar navigation
- Search bar

---

## 6. Search, Filter & Sorting
- Search by file name
- Search by file type
- Search by folder
- Sort by:
  - name
  - size
  - upload date
  - modified date
- Filter by file type
- Filter by date

---

## 7. File Preview System
- Image preview
- PDF preview
- Text file preview
- Video thumbnail preview
- Generic file icon fallback
- Metadata preview card
- Preview without full file download

---

## 8. Basic Sharing (MVP Level)
- Generate shareable link
- Public / private link toggle
- Copy share link
- Revoke share link
- View-only access
- Download-only access

---

## 9. Activity & Version Basics
- Upload activity log
- Rename activity log
- Move activity log
- Delete / restore activity log
- Basic version timestamp
- Replace existing file with new version

---

## 10. User Experience Essentials
- Loading states
- Upload progress indicator
- Error states
- Empty states
- Toast notifications
- Success / failure messages
- Responsive web layout

---

## 11. Security & Backend Essentials
- JWT verification middleware
- Route protection
- Input validation
- File upload sanitization
- Rate limiting (basic)
- Secure API endpoints
- Access control checks

---

## 12. Future-Ready Architecture Hooks
- Storage abstraction layer
- Telegram storage integration service
- Preview generation service
- Search indexing-ready schema
- Mobile / desktop expansion compatibility
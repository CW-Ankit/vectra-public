# Project Memory: Vectra

## Current Focus
- **Issue 03**: Implementing Global Search and Tag Filtering to allow users to find files by name and tags.

Vectra is a unique storage drive implementation that leverages Telegram for primary file storage and Cloudinary for previews/thumbnails, managed via a Next.js web application.

## High-Level Architecture

The project is a monorepo structured as follows:

### `apps/web` (Next.js Application)

- **Frontend**: Dashboard for managing files and folders, login/signup pages.
- **API Routes**: Acts as the glue between the frontend and the core logic in `packages/`.
  - `/api/auth`: Login, logout, register.
  - `/api/drive`: General drive operations.
  - `/api/files`: Upload and download.
  - `/api/folders`: Folder management.
- **Components**: UI components for file/folder browsing, document editing, and theme management.

### `packages/` (Core Logic)

- **`auth`**:
  - JWT-based session management using `jose`.
  - Password hashing and comparison using `bcryptjs`.
  - Helper functions for session creation and retrieval (`createSession`, `getSession`).
- **`db`**:
  - **MongoDB/Mongoose**: Primary metadata store.
  - **Models**:
    - `User`: User credentials and Telegram linkage.
    - `File`: File metadata (name, telegram file_id, size, userId, folderId, tags, starred status).
    - `Folder`: Folder metadata (name, parentId, userId, color, starred status).
  - **Actions**:
    - `fileFolderActions.ts`: Logic for starring items, tagging files, and changing folder colors.
    - `dashboardActions.ts`: Logic for retrieving the folder/file hierarchy for the dashboard.
- **`utils`**:
  - **Cloudinary**: Handles uploading file buffers for previews and generating video thumbnails.
  - **Telegram**: Integration with Telegram Bot API via `grammy`.
    - `uploadToTelegram`: Uploads files to a configured Telegram chat and retrieves the `file_id`.
    - `getTelegramDownloadUrl`: Generates a download link using the `file_id`.
  - **Video**: Video processing utilities.
- **`types`**: Shared TypeScript interfaces (e.g., `DashboardListResponse`, `ItemActionResult`).

## Key Technical Workflows

### File Upload Workflow

1. Frontend sends file to `apps/web/app/api/files/upload`.
2. Backend calls `uploadToTelegram` from `packages/utils/telegram.ts`.
3. The file is stored on Telegram's servers; Telegram returns a `file_id`.
4. A metadata record (including `file_id`) is created in MongoDB via `packages/db`.
5. A preview is uploaded to Cloudinary via `packages/utils/cloudinary.ts`.

### File Download Workflow

1. Frontend requests file via `apps/web/app/api/files/download`.
2. Backend retrieves the `file_id` from MongoDB.
3. Backend calls `getTelegramDownloadUrl` from `packages/utils/telegram.ts`.
4. The user is provided with the Telegram download link.

### Authentication Workflow

1. User logs in via `/api/auth/login`.
2. `packages/auth` verifies the password and creates a JWT session cookie.
3. Subsequent requests use `getSession` to authenticate the user.

## Configuration

- `JWT_SECRET`: Used for signing session tokens.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary API credentials.
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`: Credentials for the Telegram bot and the target storage channel.

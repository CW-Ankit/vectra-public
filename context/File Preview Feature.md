# File Preview Feature

This document outlines the implementation plan for file previews and interaction within Vectra.

## 1. Low-Quality Previews
- A very low-quality preview will be saved on a service like **Cloudinary**.
- This will store previews for:
    - Images
    - Video thumbnails
    - Document previews

## 2. File Icons
- A specific file icon will be assigned to each file based on its extension.
- We will utilize a free, comprehensive icon pack to achieve this.

## 3. File Interaction & Viewing
- **Images:** Clicking an image will open a high-quality view of the file.
- **Videos:** Implementation of a custom video player with features similar to YouTube, including:
    - Playback controls (Play/Pause, Seek)
    - Quality control (144p, 360p, 720p, Original)
    - Volume and Fullscreen options
- **Future Feature (Settings):** Ability to set a "Default Quality" for all video playbacks (e.g., always start at 360p).
- **Documents:** Implementation of a code editor-like interface.
    - Allows users to view, edit, and save document-type files directly within Vectra.
    - Transforms Vectra into a functional workspace.

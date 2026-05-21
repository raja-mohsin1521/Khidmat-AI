# Image Upload Feature

I have successfully implemented an end-to-end image upload solution, allowing you to easily pick files directly from your device instead of finding and pasting image URLs.

> [!TIP]
> The image upload supports files up to 5MB and validates that the file is an image (`.jpg`, `.png`, `.webp`, etc.).

## 1. Backend API & Storage
Since we wanted a robust local setup:
- Configured **Multer** to handle multipart file uploads.
- Created `POST /api/upload` route to process and save images to the backend's `public/uploads` directory.
- Configured Express to serve the uploaded images statically at `/uploads`.

## 2. Dynamic Image Upload Component
- Built `ImageUpload.jsx` in the React frontend.
- It features an elegant UI with an upload button, a clear text input, and an interactive loader during the upload process.
- Designed to be fully reusable. Whenever you need an image picker, you can just drop in `<ImageUpload />`.

## 3. Integrated into Menu Management
I completely upgraded the `MenuPage.jsx` modals. You can now use the new image uploader in the following areas:
- **Product Image** (Main Product creation)
- **Combo Deal Image**
- **Combo Bundle Items**
- **Product Flavours**
- **Recipe Ingredients**
- **Categories**

## 4. Environment Updates
- Set up Vite proxy configurations in both the `client` (admin dashboard) and `online-ordering` (customer website) to seamlessly route `/uploads` requests directly to the backend. This ensures images render correctly across both apps without CORS issues.

Try it out on your dashboard and let me know if everything is running smoothly!

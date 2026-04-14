import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a buffer to Cloudinary for preview
 * @param buffer File content buffer
 * @param folder Cloudinary folder
 */
export async function uploadToCloudinary(buffer: Buffer, folder: string = 'vectra/previews') {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        transformation: [
          { width: 400, crop: 'limit', quality: 'auto:low' }
        ]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result?.secure_url);
      }
    );

    uploadStream.end(buffer);
  });
}

/**
 * Get video thumbnail from Cloudinary (if uploaded as video)
 * @param publicId Cloudinary public_id
 */
export function getVideoThumbnail(publicId: string) {
  return cloudinary.url(publicId, {
    resource_type: 'video',
    format: 'jpg',
    transformation: [
      { width: 400, crop: 'limit', quality: 'auto:low', effect: 'grayscale' }
    ]
  });
}

export default cloudinary;

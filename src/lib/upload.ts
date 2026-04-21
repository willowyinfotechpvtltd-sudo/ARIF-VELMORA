import cloudinary, { assertCloudinaryConfig } from '@/lib/cloudinary';

const uploadPhoto = async (photoFile: File | null) => {
    if (!photoFile) {
        return ''; // Return an empty string if no file is provided
    }
    assertCloudinaryConfig();

    // Read the file as a buffer
    const fileBuffer = await photoFile.arrayBuffer();
    const base64 = Buffer.from(fileBuffer).toString('base64');
    const mimeType = photoFile.type || "image/jpeg";

    // Upload the base64 string to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(`data:${mimeType};base64,${base64}`, {
        folder: 'Deco moja', // Optional: organize your uploads
    });

    return uploadResult.secure_url; 
};

export default uploadPhoto;
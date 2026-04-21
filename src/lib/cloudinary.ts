import { v2 as cloudinary } from 'cloudinary';

const cloudinaryUrl = process.env.CLOUDINARY_URL;
let parsedCloudName: string | undefined;
let parsedApiKey: string | undefined;
let parsedApiSecret: string | undefined;

if (cloudinaryUrl) {
  try {
    const parsedUrl = new URL(cloudinaryUrl);
    parsedCloudName = parsedUrl.hostname;
    parsedApiKey = parsedUrl.username || undefined;
    parsedApiSecret = parsedUrl.password || undefined;
  } catch {
    // Ignore malformed CLOUDINARY_URL and continue with explicit vars.
  }
}

const cloudName = process.env.CLOUDINARY_CLOUD_NAME || parsedCloudName;
const apiKey = process.env.CLOUDINARY_API_KEY || parsedApiKey;
const apiSecret = process.env.CLOUDINARY_API_SECRET || parsedApiSecret;

export function assertCloudinaryConfig() {
  const missingVars: string[] = [];

  if (!cloudName) missingVars.push("CLOUDINARY_CLOUD_NAME");
  if (!apiKey) missingVars.push("CLOUDINARY_API_KEY");
  if (!apiSecret) missingVars.push("CLOUDINARY_API_SECRET");

  if (missingVars.length > 0) {
    throw new Error(
      `Cloudinary is not configured. Missing env vars: ${missingVars.join(", ")}. Set CLOUDINARY_URL or individual CLOUDINARY_* variables.`
    );
  }
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

export default cloudinary;
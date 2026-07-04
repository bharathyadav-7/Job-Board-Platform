const cloudinary = require('cloudinary').v2;

let isConfigured = false;

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (
  cloudName && cloudName !== 'your_cloudinary_cloud_name' &&
  apiKey && apiKey !== 'your_cloudinary_api_key' &&
  apiSecret && apiSecret !== 'your_cloudinary_api_secret'
) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
  isConfigured = true;
  console.log('Cloudinary initialized successfully.');
} else {
  console.warn('Cloudinary environment variables missing or using placeholders. Falling back to local storage.');
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured: () => isConfigured,
};


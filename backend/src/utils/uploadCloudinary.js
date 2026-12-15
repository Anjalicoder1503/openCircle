// backend/utils/uploadCloudinary.js

import cloudinary from "../config/cloudinary.js";

// =====================================
// Upload file to Cloudinary
// =====================================

export const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error("No file provided"));
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "reddit-clone",

        resource_type: "auto",
      },

      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      },
    );

    stream.end(file.buffer);
  });
};

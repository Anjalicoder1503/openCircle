import multer from "multer";

// file memory me temporarily store hogi
const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    // Maximum file size = 100 MB
    fileSize: 100 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const allowed = [
      // Images
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",

      // Videos
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only JPG, PNG, WEBP, GIF, MP4, WEBM and MOV files are allowed."
        ),
        false
      );
    }
  },
});

export default upload;
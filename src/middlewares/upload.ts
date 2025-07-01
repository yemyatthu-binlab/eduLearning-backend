import multer from "multer";
import path from "path";
import fs from "fs";

const storage = multer.diskStorage({
  destination: function (_, __, cb) {
    const uploadDir = path.join(__dirname, "..", "upload", "images");

    // Ensure the directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    cb(null, uploadDir); // Use the correct relative path
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

export const fileUpload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 10 }, // Increased to 10MB for audio
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|pdf|mp3|wav|m4a|ogg/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.test(ext)) cb(null, true);
    else cb(new Error("Only images are allowed"));
  },
});

// export const fileUploadTipTap 

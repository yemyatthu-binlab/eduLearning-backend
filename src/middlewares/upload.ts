import "dotenv/config";
import multer from "multer";
import multerS3 from "multer-s3";
import path from "path";
import { S3Client } from "@aws-sdk/client-s3";

import fs from "fs";

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
  },
  region: process.env.S3_REGION,
});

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

const fileUpload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 10 }, // Increased to 10MB for audio
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|pdf|mp3|wav|m4a|ogg/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.test(ext)) cb(null, true);
    else cb(new Error("Only images are allowed"));
  },
});

const s3FileUpload = (dirName: string) => {
  return multer({
    storage: multerS3({
      s3,
      bucket: process.env.S3_BUCKET as string,
      acl: "public-read",
      metadata: (_, file, cb) => {
        cb(null, { fieldName: file.fieldname });
      },
      key: (_, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(
          null,
          `${process.env.NODE_ENV}/${dirName}${uniqueSuffix}${path.extname(
            file.originalname
          )}`
        );
      },
    }),
    fileFilter(_, file, callback) {
      // const isValid =
      // 	ALLOWED_EXTENSIONS[file.mimetype as keyof typeof ALLOWED_EXTENSIONS];
      // const uploadError = new Error(
      // 	`Invalid image type\n${file.mimetype} is not allowed`
      // );
      // if (!isValid) return callback(uploadError);
      callback(null, true);
    },
  });
};

export { s3, fileUpload, s3FileUpload };

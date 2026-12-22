
import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

const uploadRoutes = Router();

const uploadDirectory = path.join(
  process.cwd(),
  "storage",
  "uploads"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname);
    callback(null, `${randomUUID()}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = [
      "video/mp4",
      "video/quicktime",
      "video/webm"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(
        new Error("Only MP4, MOV, and WebM videos are allowed.")
      );
    }
  }
});

uploadRoutes.post("/", (req, res, next) => {
  upload.single("video")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a video."
      });
    }

    return res.status(201).json({
      success: true,
      message: "Video uploaded successfully!",
      video: {
        id: path.parse(req.file.filename).name,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  });
});

export default uploadRoutes;

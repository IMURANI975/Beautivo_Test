import multer from 'multer';
import { ValidationError } from '../utils/errors.js';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter(_req, file, callback) {
    if (!allowedTypes.has(file.mimetype)) {
      callback(new ValidationError('Review photos must be JPEG, PNG, or WebP images'));
      return;
    }
    callback(null, true);
  },
}).array('photos', 3);

export function hasValidReviewPhotoSignature(file) {
  const { buffer, mimetype } = file;
  if (mimetype === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimetype === 'image/png') {
    return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  return buffer.length >= 12
    && buffer.toString('ascii', 0, 4) === 'RIFF'
    && buffer.toString('ascii', 8, 12) === 'WEBP';
}

export function uploadReviewPhotos(req, res, next) {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'Each review photo must be 5 MB or smaller'
        : error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'You can upload up to 3 review photos'
          : 'Review photos could not be uploaded';
      next(new ValidationError(message));
      return;
    }
    if (error) {
      next(error);
      return;
    }

    const invalidPhoto = (req.files || []).some((file) => !hasValidReviewPhotoSignature(file));
    if (invalidPhoto) {
      next(new ValidationError('One or more uploaded files are not valid images'));
      return;
    }
    next();
  });
}

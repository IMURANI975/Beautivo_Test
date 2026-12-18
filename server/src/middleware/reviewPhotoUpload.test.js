import test from 'node:test';
import assert from 'node:assert/strict';
import { hasValidReviewPhotoSignature } from './reviewPhotoUpload.js';

test('review photo validation checks JPEG, PNG, and WebP content signatures', () => {
  assert.equal(hasValidReviewPhotoSignature({
    mimetype: 'image/jpeg',
    buffer: Buffer.from([0xff, 0xd8, 0xff, 0x00]),
  }), true);
  assert.equal(hasValidReviewPhotoSignature({
    mimetype: 'image/png',
    buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  }), true);
  assert.equal(hasValidReviewPhotoSignature({
    mimetype: 'image/webp',
    buffer: Buffer.from('RIFF0000WEBP', 'ascii'),
  }), true);
  assert.equal(hasValidReviewPhotoSignature({
    mimetype: 'image/png',
    buffer: Buffer.from('not-an-image'),
  }), false);
});

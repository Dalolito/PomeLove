import { z } from 'zod';
import {
  ALLOWED_MIME_TYPES,
  BYTES_PER_MB,
  getMaxUploadSizeMb,
  UPLOAD_TYPES,
} from '@/features/media/constants';

export const uploadSchema = z
  .object({
    file: z.instanceof(File),
    type: z.enum(UPLOAD_TYPES).default('puppies'),
  })
  .refine(({ file }) => ALLOWED_MIME_TYPES.includes(file.type), {
    path: ['file'],
  })
  .refine(
    ({ file }) => file.size <= getMaxUploadSizeMb(file.type) * BYTES_PER_MB,
    { path: ['file'] }
  );

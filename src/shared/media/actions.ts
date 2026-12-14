'use server';

import { getCloudinary } from '@/shared/media/cloudinary';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import type { ActionResult } from '@/shared/utils/action-result';
import { logValidationIssues } from '@/shared/validation/log-validation-issues';
import { uploadSchema } from '@/shared/media/schemas';
import {
  buildCloudinaryVideoPosterTransformation,
  buildCloudinaryVideoTransformation,
} from '@/shared/media/cloudinary-url';
import {
  UPLOADED_VIDEO_MAIN_POSTER_WIDTH,
  UPLOADED_VIDEO_THUMBNAIL_POSTER_WIDTH,
  UPLOADED_VIDEO_WIDTH,
} from '@/shared/media/constants';

type UploadResult = ActionResult<
  { url: string },
  'unauthorized' | 'validation_failed' | 'upload_failed'
>;

// the exact urls the puppy gallery asks for, generated in the background right
// after the upload. The video keeps the uploaded extension, as the gallery url does
const VIDEO_EAGER_TRANSFORMATIONS = [
  {
    raw_transformation:
      buildCloudinaryVideoTransformation(UPLOADED_VIDEO_WIDTH),
  },
  {
    raw_transformation: buildCloudinaryVideoPosterTransformation(
      UPLOADED_VIDEO_MAIN_POSTER_WIDTH
    ),
    format: 'jpg',
  },
  {
    raw_transformation: buildCloudinaryVideoPosterTransformation(
      UPLOADED_VIDEO_THUMBNAIL_POSTER_WIDTH
    ),
    format: 'jpg',
  },
];

function buildEagerOptions(mimeType: string) {
  if (!mimeType.startsWith('video/')) return {};
  return { eager: VIDEO_EAGER_TRANSFORMATIONS, eager_async: true };
}

export async function uploadMediaAction(
  formData: FormData
): Promise<UploadResult> {
  try {
    await requireAdmin();

    const parsed = uploadSchema.safeParse({
      file: formData.get('file'),
      type: formData.get('type') ?? undefined,
    });
    if (!parsed.success) {
      logValidationIssues('uploadMediaAction', parsed.error);
      return { ok: false, code: 'validation_failed' };
    }

    const { file, type } = parsed.data;
    const buffer = Buffer.from(await file.arrayBuffer());
    const random = Math.random().toString(36).substring(2, 15);
    const filename = `${Date.now()}_${random}`;
    const folder = `pomelove/${type}`;

    const uploadResult = await getCloudinary().uploader.upload(
      `data:${file.type};base64,${buffer.toString('base64')}`,
      {
        public_id: `${folder}/${filename}`,
        resource_type: 'auto',
        folder: folder,
        ...buildEagerOptions(file.type),
      }
    );

    return { ok: true, data: { url: uploadResult.secure_url } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error uploading media:', error);
    return { ok: false, code: 'upload_failed' };
  }
}

export async function uploadImageAction(
  formData: FormData
): Promise<UploadResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, code: 'unauthorized' };
  }
  return uploadMediaAction(formData);
}

'use server';

import { getCloudinary } from '@/shared/media/cloudinary';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import type { ActionResult } from '@/shared/utils/action-result';
import { logValidationIssues } from '@/shared/validation/log-validation-issues';
import { uploadSchema } from '@/shared/media/schemas';

type UploadResult = ActionResult<
  { url: string },
  'unauthorized' | 'validation_failed' | 'upload_failed'
>;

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

'use server';

import { getCloudinary } from '@/shared/media/cloudinary';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { logValidationIssues } from '@/shared/validation/logValidationIssues';
import { uploadSchema } from '@/shared/media/schemas';

interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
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
      return { success: false, error: 'validation_failed' };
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

    return { success: true, url: uploadResult.secure_url };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error uploading media:', error);
    return { success: false, error: 'UPLOAD_FAILED' };
  }
}

export async function uploadImageAction(
  formData: FormData
): Promise<UploadResult> {
  try {
    await requireAdmin();
  } catch {
    return { success: false, error: 'unauthorized' };
  }
  return uploadMediaAction(formData);
}

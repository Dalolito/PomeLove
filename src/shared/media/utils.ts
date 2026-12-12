import { Dictionary } from '@/shared/i18n/dictionary';

export const formatFileSize = (bytes: number, dict: Dictionary): string => {
  if (bytes === 0) return dict.admin.utils.fileSize.zeroBytes;
  const k = 1024;
  const sizes = [
    dict.admin.utils.fileSize.bytes,
    dict.admin.utils.fileSize.kb,
    dict.admin.utils.fileSize.mb,
    dict.admin.utils.fileSize.gb,
  ];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

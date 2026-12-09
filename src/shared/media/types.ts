export interface MediaFile {
  id: string;
  file?: File;
  url: string;
  type: 'image' | 'video';
  name: string;
  size: number;
  isUploaded?: boolean;
}

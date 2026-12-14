export interface MediaFile {
  id: string;
  file?: File;
  url: string;
  type: 'image' | 'video';
  name: string;
  size: number;
  isUploaded?: boolean;
}

// the player's texts, already translated (the media.video group of the dictionaries)
export type VideoPlayerLabels = {
  play: string;
  pause: string;
  fullscreen: string;
  loading: string;
  unsupported: string;
};

export type VideoFit = 'cover' | 'contain';

export type ViewerPhoto = {
  src: string;
  alt: string;
};

// the media.photoViewer group of the dictionaries
export type PhotoViewerLabels = {
  open: string;
  label: string;
  close: string;
  previous: string;
  next: string;
  counter: string;
};

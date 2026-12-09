'use client';

import React, { useState, useEffect } from 'react';
import { MediaFile } from '@/shared/media/types';
import { useFileUpload } from '@/shared/media/use-file-upload';
import UploadArea from '@/shared/media/components/upload-area';
import FileGrid from '@/shared/media/components/file-grid';
import UploadErrors from '@/shared/media/components/upload-errors';
import { Dictionary } from '@/shared/i18n/dictionary';

interface UploadMediaComponentProps {
  dict: Dictionary;
  maxFiles?: number;
  initialFiles?: MediaFile[];
  onMediaChange?: (files: MediaFile[]) => void;
  className?: string;
}

export default function MediaUpload({
  dict,
  maxFiles = 10,
  initialFiles = [],
  onMediaChange,
  className = '',
}: UploadMediaComponentProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const {
    files,
    errors,
    uploadingFiles,
    handleFiles,
    removeFile,
    setInitialFiles,
  } = useFileUpload({
    maxFiles,
    dict,
    onMediaChange,
  });

  useEffect(() => {
    if (initialFiles.length > 0) {
      setInitialFiles(initialFiles);
    }
  }, [initialFiles, setInitialFiles]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      handleFiles(event.target.files);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    handleFiles(event.dataTransfer.files);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <h3 className="mb-1 text-lg font-semibold text-gray-800">
          {dict.admin.media.upload.title}
        </h3>
        <p className="text-sm text-gray-600">
          {dict.admin.media.upload.description}
        </p>
      </div>

      <UploadArea
        dict={dict}
        maxFiles={maxFiles}
        isDragOver={isDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onFileSelect={handleFileChange}
      />

      <UploadErrors errors={errors} />

      <FileGrid
        dict={dict}
        files={files}
        maxFiles={maxFiles}
        uploadingFiles={uploadingFiles}
        onRemoveFile={removeFile}
      />
    </div>
  );
}

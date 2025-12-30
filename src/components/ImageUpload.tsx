'use client';

/**
 * Image Upload Component
 * Drag-and-drop or click-to-upload floor plan images
 */

import { useCallback, useState } from 'react';
import { formatFileSize, createImagePreview, revokeImagePreview } from '@/lib/image-utils';

interface ImageUploadProps {
    onImageSelect: (file: File) => void;
    selectedFile: File | null;
    disabled?: boolean;
}

export default function ImageUpload({ onImageSelect, selectedFile, disabled }: ImageUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFile = useCallback((file: File) => {
        setError(null);

        // Validate file type
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('Please upload a JPEG, PNG, or WebP image');
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setError('Image must be less than 5MB');
            return;
        }

        // Clean up old preview
        if (previewUrl) {
            revokeImagePreview(previewUrl);
        }

        // Create new preview
        const url = createImagePreview(file);
        setPreviewUrl(url);
        onImageSelect(file);
    }, [onImageSelect, previewUrl]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (disabled) return;

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFile(file);
        }
    }, [disabled, handleFile]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        if (!disabled) {
            setIsDragging(true);
        }
    }, [disabled]);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFile(file);
        }
    }, [handleFile]);

    const handleRemove = useCallback(() => {
        if (previewUrl) {
            revokeImagePreview(previewUrl);
        }
        setPreviewUrl(null);
        setError(null);
    }, [previewUrl]);

    return (
        <div className="image-upload-container">
            <label className="upload-label">
                <span className="label-icon">🏠</span>
                Floor Plan Image
            </label>

            <div
                className={`upload-zone ${isDragging ? 'dragging' : ''} ${selectedFile ? 'has-file' : ''} ${disabled ? 'disabled' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                {previewUrl ? (
                    <div className="preview-container">
                        <img src={previewUrl} alt="Floor plan preview" className="preview-image" />
                        <div className="preview-overlay">
                            <div className="file-info">
                                <span className="file-name">{selectedFile?.name}</span>
                                <span className="file-size">{selectedFile && formatFileSize(selectedFile.size)}</span>
                            </div>
                            {!disabled && (
                                <button
                                    type="button"
                                    className="remove-button"
                                    onClick={handleRemove}
                                >
                                    ✕ Remove
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="upload-prompt">
                        <div className="upload-icon">📁</div>
                        <p className="upload-text">
                            <span className="upload-primary">Drop your floor plan here</span>
                            <span className="upload-secondary">or click to browse</span>
                        </p>
                        <p className="upload-hint">Supports: JPEG, PNG, WebP (max 5MB)</p>
                    </div>
                )}

                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleInputChange}
                    disabled={disabled}
                    className="file-input"
                />
            </div>

            {error && (
                <div className="upload-error">
                    <span className="error-icon">⚠️</span>
                    {error}
                </div>
            )}

            <style jsx>{`
        .image-upload-container {
          width: 100%;
        }

        .upload-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
          font-size: 14px;
        }

        .label-icon {
          font-size: 18px;
        }

        .upload-zone {
          position: relative;
          border: 2px dashed var(--border-color);
          border-radius: 16px;
          background: var(--surface-secondary);
          transition: all 0.3s ease;
          cursor: pointer;
          overflow: hidden;
          min-height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .upload-zone:hover:not(.disabled) {
          border-color: var(--accent-primary);
          background: var(--surface-hover);
        }

        .upload-zone.dragging {
          border-color: var(--accent-primary);
          background: var(--accent-bg);
          transform: scale(1.02);
        }

        .upload-zone.has-file {
          border-style: solid;
          border-color: var(--success);
        }

        .upload-zone.disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .file-input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }

        .file-input:disabled {
          cursor: not-allowed;
        }

        .upload-prompt {
          text-align: center;
          padding: 40px 20px;
        }

        .upload-icon {
          font-size: 48px;
          margin-bottom: 16px;
          opacity: 0.8;
        }

        .upload-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin: 0;
        }

        .upload-primary {
          font-weight: 600;
          color: var(--text-primary);
          font-size: 16px;
        }

        .upload-secondary {
          color: var(--text-secondary);
          font-size: 14px;
        }

        .upload-hint {
          margin-top: 12px;
          font-size: 12px;
          color: var(--text-muted);
        }

        .preview-container {
          width: 100%;
          position: relative;
        }

        .preview-image {
          width: 100%;
          max-height: 300px;
          object-fit: contain;
          display: block;
        }

        .preview-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(transparent, rgba(0,0,0,0.8));
          padding: 20px 16px 16px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }

        .file-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .file-name {
          color: white;
          font-weight: 500;
          font-size: 14px;
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .file-size {
          color: rgba(255,255,255,0.7);
          font-size: 12px;
        }

        .remove-button {
          background: rgba(255,255,255,0.2);
          border: none;
          color: white;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          transition: background 0.2s;
        }

        .remove-button:hover {
          background: rgba(255,255,255,0.3);
        }

        .upload-error {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          padding: 12px 16px;
          background: var(--error-bg);
          color: var(--error);
          border-radius: 10px;
          font-size: 14px;
        }

        .error-icon {
          font-size: 16px;
        }
      `}</style>
        </div>
    );
}

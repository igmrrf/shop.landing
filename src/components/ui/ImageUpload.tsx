import { useState } from 'react';
import { UploadButton, UploadDropzone } from '@/lib/utils/uploadthing';

interface ImageUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  error?: boolean;
  maxImages?: number;
}

const isValidImageUrl = (url: string): boolean => {
  if (!url) return false;
  try {
    new URL(url);
    return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
  } catch {
    return false;
  }
};

export default function ImageUpload({ images, onChange, error, maxImages = 5 }: ImageUploadProps) {
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [urlErrors, setUrlErrors] = useState<Record<number, string>>({});

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...images];
    newImages[index] = value;
    onChange(newImages);

    // Validate URL
    const newUrlErrors = { ...urlErrors };
    if (value && !isValidImageUrl(value)) {
      newUrlErrors[index] = 'Please enter a valid image URL (jpg, png, gif, webp, svg)';
    } else {
      delete newUrlErrors[index];
    }
    setUrlErrors(newUrlErrors);
  };

  const addImage = () => {
    if (images.length < maxImages) {
      onChange([...images, '']);
    }
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onChange(newImages);

    // Remove URL error for this index
    const newUrlErrors = { ...urlErrors };
    delete newUrlErrors[index];
    // Shift errors for remaining images
    const shiftedErrors: Record<number, string> = {};
    Object.entries(newUrlErrors).forEach(([key, value]) => {
      const keyNum = parseInt(key, 10);
      if (keyNum > index) {
        shiftedErrors[keyNum - 1] = value;
      } else if (keyNum < index) {
        shiftedErrors[keyNum] = value;
      }
    });
    setUrlErrors(shiftedErrors);
  };

  const handleUploadComplete = (index: number, res: Array<{ url: string }>) => {
    const firstUploaded = res?.[0];
    if (firstUploaded) {
      const newImages = [...images];

      // If uploading to an empty slot, fill that slot
      if (index < newImages.length && !newImages[index]) {
        newImages[index] = firstUploaded.url;

        // If there are more uploaded files, add them to the end
        if (res.length > 1) {
          const additionalImages = res.slice(1).map((file) => file.url);
          newImages.push(...additionalImages);
        }
      } else {
        // If uploading to a filled slot or beyond current length, add to the end
        const newImageUrls = res.map((file) => file.url);
        newImages.push(...newImageUrls);
      }

      // Remove any empty strings and limit to maxImages
      const cleanedImages = newImages.filter((img) => img !== '').slice(0, maxImages);
      onChange(cleanedImages);
    }
    setUploadingIndex(null);
  };

  const handleUploadError = (error: Error) => {
    console.error('Upload error:', error);
    setUploadingIndex(null);

    // Show user-friendly error message
    const errorMessage = error.message.includes('FileSizeMismatch')
      ? 'File size too large. Please use an image under 4MB.'
      : error.message.includes('FileCountMismatch')
        ? 'Too many files. Please upload one image at a time.'
        : error.message.includes('InvalidFileType')
          ? 'Invalid file type. Please upload an image file (JPG, PNG, GIF, WebP).'
          : `Upload failed: ${error.message}`;

    alert(errorMessage);
  };

  const getFieldClassName = (baseClassName: string) => {
    return `${baseClassName} text-gray-900 placeholder-gray-500 ${
      error
        ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
        : 'border-gray-300 focus:ring-primary focus:border-primary'
    }`;
  };

  return (
    <div className="space-y-4">
      {images.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
          <div className="text-gray-500 mb-2">
            <svg
              className="w-12 h-12 mx-auto mb-2 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">No images added yet</p>
            <p className="text-xs text-gray-400 mt-1">Add at least one product image</p>
          </div>
        </div>
      )}

      {images.map((image, index) => (
        <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-700">Image {index + 1}</h4>
            <button
              onClick={() => removeImage(index)}
              className="px-3 py-1 text-sm text-red-600 hover:text-red-800 transition-colors border border-red-300 rounded hover:bg-red-50"
              type="button"
            >
              Remove
            </button>
          </div>

          {/* URL Input */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Image URL</label>
            <input
              type="url"
              value={image}
              onChange={(e) => handleImageChange(index, e.target.value)}
              placeholder="https://example.com/image.jpg"
              className={getFieldClassName(
                'w-full px-3 py-2 border rounded-lg focus:ring-2 text-sm',
              )}
            />
            {urlErrors[index] && <p className="mt-1 text-xs text-red-600">{urlErrors[index]}</p>}
          </div>

          {/* Upload Options */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Or upload a file</label>
            <div className="relative">
              {uploadingIndex === index ? (
                <div className="flex items-center justify-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    Uploading...
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Upload Button */}
                  <UploadButton
                    endpoint="productImageUploader"
                    onClientUploadComplete={(res) => handleUploadComplete(index, res)}
                    onUploadError={handleUploadError}
                    onUploadBegin={() => setUploadingIndex(index)}
                    appearance={{
                      button:
                        'bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm transition-colors w-full',
                      allowedContent: 'text-xs text-gray-500 mt-1',
                    }}
                  />

                  {/* Or Divider */}
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <div className="flex-1 h-px bg-gray-200"></div>
                    <span>or drag & drop</span>
                    <div className="flex-1 h-px bg-gray-200"></div>
                  </div>

                  {/* Upload Dropzone */}
                  <UploadDropzone
                    endpoint="productImageUploader"
                    onClientUploadComplete={(res) => handleUploadComplete(index, res)}
                    onUploadError={handleUploadError}
                    onUploadBegin={() => setUploadingIndex(index)}
                    appearance={{
                      container:
                        'border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-primary transition-colors',
                      uploadIcon: 'text-gray-400',
                      label: 'text-sm text-gray-600',
                      allowedContent: 'text-xs text-gray-500',
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Image Preview */}
          {image && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Preview</label>
              <div className="relative w-32 h-32 border border-gray-200 rounded-lg overflow-hidden">
                <img
                  src={image}
                  alt={`Product image ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/placeholder-product.jpg';
                  }}
                />
              </div>
            </div>
          )}
        </div>
      ))}

      {images.length < maxImages && (
        <button
          onClick={addImage}
          className="w-full px-4 py-3 text-primary hover:text-primary-dark transition-colors border-2 border-dashed border-primary rounded-lg hover:bg-blue-50 flex items-center justify-center gap-2"
          type="button"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Image ({images.length}/{maxImages})
        </button>
      )}

      {images.length >= maxImages && (
        <div className="text-center py-3 text-sm text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
          Maximum {maxImages} images allowed
        </div>
      )}
    </div>
  );
}

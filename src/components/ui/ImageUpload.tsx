import { useState } from 'react';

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

    const newUrlErrors = { ...urlErrors };
    delete newUrlErrors[index];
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

  const uploadToCloudinary = async (file: File) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error(
        'Cloudinary configuration is missing. Please set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your environment.',
      );
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Upload failed');
    }

    const data = await response.json();
    return data.secure_url as string;
  };

  const handleFileUpload = async (index: number, file: File) => {
    try {
      setUploadingIndex(index);
      const url = await uploadToCloudinary(file);

      const newImages = [...images];
      newImages[index] = url;

      const cleanedImages = newImages.filter((img) => img !== '').slice(0, maxImages);
      if (newImages.length > cleanedImages.length) {
        onChange(newImages);
      } else {
        onChange(cleanedImages);
      }
    } catch (err) {
      console.error('Upload error:', err);
      alert(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingIndex(null);
    }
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
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(index, file);
                    }}
                    className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-medium
                      file:bg-primary file:text-white
                      hover:file:bg-primary/90 cursor-pointer border border-gray-300 rounded-lg"
                  />
                </div>
              )}
            </div>
          </div>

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

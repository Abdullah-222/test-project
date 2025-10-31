// src/components/shared/ImageUpload.tsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Image, X } from 'lucide-react';

interface ImageUploadProps {
  onImageChange: (file: File | null) => void;
  initialImage?: string;
  label?: string;
  error?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ 
  onImageChange, 
  initialImage,
  label = "Featured Image",
  error
}) => {
  const [preview, setPreview] = useState<string | null>(initialImage || null);
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      onImageChange(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageChange]);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 1
  });
  
  const removeImage = () => {
    setPreview(null);
    onImageChange(null);
  };
  
  return (
    <div className="mb-6">
      {label && (
        <p className="mb-2 text-md text-gray-800 font-medium">{label}</p>
      )}
      
      {!preview ? (
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-lg ${
            isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
          } p-6 cursor-pointer hover:border-blue-500 transition-colors flex flex-col items-center justify-center h-56`}
        >
          <input {...getInputProps()} />
          <Image 
            size={48} 
            className={`${isDragActive ? 'text-blue-500' : 'text-gray-400'} mb-3`} 
          />
          <p className="text-sm text-gray-600 text-center">
            {isDragActive ? (
              "Drop the image here"
            ) : (
              <>
                Drag & drop an image here, or <span className="text-blue-600">click to select</span>
                <br />
                <span className="text-xs">
                  Supported formats: JPG, PNG, WebP (max 5MB)
                </span>
              </>
            )}
          </p>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden h-56">
          <img 
            src={preview} 
            alt="Preview" 
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-2 right-2 bg-black bg-opacity-50 text-white p-1 rounded-full hover:bg-opacity-70 transition-opacity"
          >
            <X size={16} />
          </button>
        </div>
      )}
      
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default ImageUpload;
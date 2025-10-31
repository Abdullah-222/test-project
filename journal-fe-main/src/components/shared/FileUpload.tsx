import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { X, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../../utils/api';

interface FileWithStatus {
  file: File;
  status: 'pending' | 'uploading' | 'success' | 'error';
  url?: string;
  error?: string;
}

interface MultiFileUploadProps {
  onFilesChange: (files: File[]) => void;
  onUploadComplete?: (urls: string[]) => void;
  initialFiles?: File[]; // Changed from initialFileNames to initialFiles
  initialUrls?: string[]; // Add initial URLs
  label?: string;
  error?: string;
  acceptImages?: boolean;
  uploadEndpoint?: string;
}

const MultiFileUpload: React.FC<MultiFileUploadProps> = ({
  onFilesChange,
  onUploadComplete,
  initialFiles = [],
  initialUrls = [],
  label = "Upload Files",
  error,
  acceptImages = true,
  uploadEndpoint = "/files/upload"
}) => {
  const [filesWithStatus, setFilesWithStatus] = useState<FileWithStatus[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Initialize files from props when component mounts or when initialFiles change
  useEffect(() => {
    if (initialFiles.length > 0) {
      const initialFilesWithStatus: FileWithStatus[] = initialFiles.map((file, index) => ({
        file,
        status: initialUrls[index] ? 'success' : 'pending',
        url: initialUrls[index]
      }));
      setFilesWithStatus(initialFilesWithStatus);
    }
  }, [initialFiles.length, initialUrls.length]);

  // Define accepted file types based on acceptImages prop
  const getAcceptTypes = (): Record<string, string[]> => {
    const commonTypes = {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/plain': ['.txt'],
      'text/csv': ['.csv'],
    };

    const imageTypes = {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    };

    return acceptImages ? { ...imageTypes, ...commonTypes } : commonTypes;
  };

  const onDrop = (acceptedFiles: File[]) => {
    const validFiles = acceptedFiles.filter(
      (f) => f.size <= 10 * 1024 * 1024
    );

    const newFilesWithStatus: FileWithStatus[] = validFiles.map(file => ({
      file,
      status: 'pending'
    }));

    setFilesWithStatus(prevFiles => {
      const updated = [...prevFiles, ...newFilesWithStatus];
      // Immediately notify parent of file changes
      onFilesChange(updated.map(f => f.file));
      return updated;
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    accept: getAcceptTypes(),
  });

  const removeFile = (index: number) => {
    setFilesWithStatus(prevFiles => {
      const updatedFiles = prevFiles.filter((_, i) => i !== index);
      // Immediately notify parent of file changes
      onFilesChange(updatedFiles.map(f => f.file));
      return updatedFiles;
    });
  };

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}${uploadEndpoint}`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    const result = await response.json();
    return result.url;
  };

  const handleUploadSelected = async () => {
    if (filesWithStatus.length === 0) return;

    setIsUploading(true);
    const updatedFiles = [...filesWithStatus];
    const successfulUrls: string[] = [];

    for (let i = 0; i < updatedFiles.length; i++) {
      if (updatedFiles[i].status === 'pending') {
        updatedFiles[i].status = 'uploading';
        setFilesWithStatus([...updatedFiles]);

        try {
          const url = await uploadFile(updatedFiles[i].file);
          updatedFiles[i].status = 'success';
          updatedFiles[i].url = url;
          successfulUrls.push(url);
        } catch (error) {
          updatedFiles[i].status = 'error';
          updatedFiles[i].error = error instanceof Error ? error.message : 'Upload failed';
        }

        setFilesWithStatus([...updatedFiles]);
      }
    }

    setIsUploading(false);
    
    // Collect all successful URLs (including previously uploaded ones)
    const allUrls = updatedFiles
      .filter(f => f.status === 'success' && f.url)
      .map(f => f.url!);
    
    if (onUploadComplete && allUrls.length > 0) {
      onUploadComplete(allUrls);
    }
  };

  const getStatusIcon = (status: FileWithStatus['status']) => {
    switch (status) {
      case 'uploading':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>;
      case 'success':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'error':
        return <AlertCircle size={16} className="text-red-600" />;
      default:
        return null;
    }
  };

  const getFileTypeText = () => {
    if (acceptImages) {
      return "Supported: Images, PDF, DOC(X), PPT(X), XLS(X), TXT, CSV (max 10MB each)";
    } else {
      return "Supported: PDF, DOC(X), PPT(X), XLS(X), CSV (max 10MB each) - No Images";
    }
  };

  const pendingFiles = filesWithStatus.filter(f => f.status === 'pending').length;
  const hasFiles = filesWithStatus.length > 0;

  return (
    <div className="mb-6">
      {label && <p className="mb-2 text-md text-gray-800 font-medium">{label}</p>}

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
        } p-6 cursor-pointer hover:border-blue-500 transition-colors flex flex-col items-center justify-center mb-4`}
      >
        <input {...getInputProps()} />
        <p className={`${isDragActive ? 'text-blue-500' : 'text-gray-600'} mb-1`}>
          {isDragActive
            ? 'Drop files here...'
            : 'Drag & drop files here, or click to select'}
        </p>
        <span className="text-xs text-gray-500 text-center">
          {getFileTypeText()}
        </span>
      </div>

      {hasFiles && (
        <>
          <div className="space-y-2">
            {filesWithStatus.map((fileWithStatus, index) => (
              <div
                key={`${fileWithStatus.file.name}-${fileWithStatus.file.size}-${index}`}
                className="relative border rounded-lg p-3 flex items-center justify-between bg-gray-50"
              >
                <div className="truncate max-w-xs flex-1">
                  <p className="font-medium text-gray-800 truncate">{fileWithStatus.file.name}</p>
                  <p className="text-xs text-gray-500">
                    {(fileWithStatus.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  {fileWithStatus.status === 'error' && fileWithStatus.error && (
                    <p className="text-xs text-red-500 mt-1">{fileWithStatus.error}</p>
                  )}
                  {fileWithStatus.status === 'success' && fileWithStatus.url && (
                    <p className="text-xs text-green-600 mt-1">Uploaded successfully</p>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  {getStatusIcon(fileWithStatus.status)}
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="text-gray-500 hover:text-gray-700"
                    title="Remove file"
                    disabled={fileWithStatus.status === 'uploading'}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {pendingFiles > 0 && (
            <div className="mt-4">
              <button
                type="button"
                onClick={handleUploadSelected}
                disabled={isUploading}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                  isUploading
                    ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <Upload size={16} />
                {isUploading ? 'Uploading...' : `Upload Selected Files (${pendingFiles})`}
              </button>
            </div>
          )}
        </>
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default MultiFileUpload;
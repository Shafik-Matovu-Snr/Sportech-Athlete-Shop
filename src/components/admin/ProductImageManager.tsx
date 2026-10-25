import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Link,
  Image as ImageIcon,
  Camera,
  Trash2,
  Star,
  Check,
  Plus,
  AlertCircle,
  Eye,
  Layers,
} from 'lucide-react';
import { SportCategory } from '../../types';

interface ProductImageManagerProps {
  primaryImage: string;
  images: string[];
  sport?: SportCategory | string;
  onChangePrimary: (url: string) => void;
  onChangeImages: (images: string[]) => void;
}

export const ProductImageManager: React.FC<ProductImageManagerProps> = ({
  primaryImage,
  images,
  sport,
  onChangePrimary,
  onChangeImages,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'camera'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Ensure current image list is valid and clean
  const currentImages = images && images.length > 0 ? images : primaryImage ? [primaryImage] : [];

  // Helper to add image(s) to gallery
  const appendImages = (newUrls: string[]) => {
    const valid = newUrls.filter((u) => u && typeof u === 'string' && u.trim().length > 0);
    if (valid.length === 0) return;

    // Filter duplicates
    const combined = [...currentImages];
    for (const url of valid) {
      if (!combined.includes(url)) {
        combined.push(url);
      }
    }

    onChangeImages(combined);
    // If no primary image yet, set the first newly added image as primary
    if (!primaryImage || !combined.includes(primaryImage)) {
      onChangePrimary(combined[0]);
    }
  };

  // Helper to downscale & compress image file to stay well within Firestore's 1MB limit (~50KB per photo)
  const compressImageFile = (file: File, maxDim = 800, quality = 0.75): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result;
        if (typeof dataUrl !== 'string') {
          resolve('');
          return;
        }
        const img = new window.Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed);
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  };

  // 1. Process files from Device File Input or Drag & Drop with auto-compression
  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const readPromises: Promise<string>[] = [];

    for (const file of fileArray) {
      if (!file.type.startsWith('image/')) continue;
      readPromises.push(compressImageFile(file));
    }

    Promise.all(readPromises).then((results) => {
      const successful = results.filter(Boolean);
      if (successful.length > 0) {
        appendImages(successful);
      }
    });
  };

  // 2. Add from URL
  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    // Basic URL format validation
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/')) {
      setUrlError('Please enter a valid web image URL starting with https:// or /');
      return;
    }

    appendImages([trimmed]);
    setUrlInput('');
  };

  // 3. Remove image from gallery
  const handleRemoveImage = (indexToRemove: number) => {
    const targetUrl = currentImages[indexToRemove];
    const updated = currentImages.filter((_, idx) => idx !== indexToRemove);
    onChangeImages(updated);

    // If the removed image was primary, reassign primary to the first available or empty
    if (primaryImage === targetUrl) {
      onChangePrimary(updated[0] || '');
    }
  };

  // 4. Set image as primary cover
  const handleSetPrimary = (url: string) => {
    onChangePrimary(url);
    // Ensure it's in the images list
    if (!currentImages.includes(url)) {
      onChangeImages([url, ...currentImages]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div>
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
            Product Images &amp; Media Gallery
          </label>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Choose how you want to add photos. Add multiple angles or specifications for this equipment.
          </p>
        </div>

        {/* Counter Badge */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full self-start sm:self-auto font-medium">
          <Layers className="w-3.5 h-3.5 text-[#245BFF]" />
          <span>
            {currentImages.length} {currentImages.length === 1 ? 'photo' : 'photos'} attached
          </span>
        </div>
      </div>

      {/* Method Selection Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'upload'
              ? 'bg-white text-[#245BFF] shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Files</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'url'
              ? 'bg-white text-[#245BFF] shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Link className="w-4 h-4" />
          <span>Image Web URL</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('camera')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'camera'
              ? 'bg-white text-[#245BFF] shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Camera Snapshot</span>
        </button>
      </div>

      {/* TAB 1: DEVICE FILE UPLOAD (DRAG & DROP + BROWSE) */}
      {activeTab === 'upload' && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-[#245BFF] bg-[#EEF3FF]'
              : 'border-slate-300 hover:border-[#245BFF] bg-[#F8FAFC] hover:bg-slate-50'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <div className="w-12 h-12 mx-auto rounded-full bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div className="text-xs font-bold text-slate-800">
            Click to browse computer / device, or drag and drop images here
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Supports JPEG, PNG, WEBP, AVIF. You can select multiple images at once.
          </div>
          <button
            type="button"
            className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#245BFF] hover:bg-blue-600 text-white text-xs font-bold transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Select Images from Computer</span>
          </button>
        </div>
      )}

      {/* TAB 2: DIRECT WEB URL */}
      {activeTab === 'url' && (
        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-3">
          <div className="text-xs font-bold text-slate-800">
            Paste Direct Image URL
          </div>
          <p className="text-[11px] text-slate-500">
            Add an external image hosted on a CDN, Cloudinary, AWS S3, Unsplash, or manufacturer website.
          </p>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://images.unsplash.com/... or https://cdn.nike.com/..."
                className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-[#111111] focus:border-[#245BFF] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleAddUrl}
              className="px-4 py-2 rounded-lg bg-[#245BFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition-colors shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add URL</span>
            </button>
          </div>

          {urlError && (
            <div className="text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{urlError}</span>
            </div>
          )}

          {/* Quick sample URLs to try */}
          <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap items-center gap-2">
            <span>Quick samples:</span>
            <button
              type="button"
              onClick={() => setUrlInput('https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80')}
              className="text-[#245BFF] hover:underline"
            >
              + Red Sport Sneakers
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setUrlInput('https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=800&auto=format&fit=crop&q=80')}
              className="text-[#245BFF] hover:underline"
            >
              + Track Spikes
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setUrlInput('https://images.unsplash.com/photo-1519766304817-4f37bda74a29?w=800&auto=format&fit=crop&q=80')}
              className="text-[#245BFF] hover:underline"
            >
              + Match Basketball
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: CAMERA SNAPSHOT */}
      {activeTab === 'camera' && (
        <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-center space-y-3">
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <div className="w-12 h-12 mx-auto rounded-full bg-blue-100 text-[#245BFF] flex items-center justify-center">
            <Camera className="w-6 h-6" />
          </div>
          <div className="text-xs font-bold text-slate-800">
            Snap Product with Device Camera
          </div>
          <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
            Take a live photo of physical equipment in the warehouse, showroom, or counter to instantly attach it.
          </p>
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-blue-500/20 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Open Camera &amp; Snap Photo</span>
          </button>
        </div>
      )}

      {/* GALLERY / ATTACHED IMAGES MANAGEMENT LIST */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 uppercase tracking-wider">
            Current Gallery ({currentImages.length})
          </span>
          <span className="text-[11px] text-slate-400">
            ★ Star indicates the Main Cover image shown in store cards
          </span>
        </div>

        {currentImages.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-400 bg-slate-50">
            No images attached yet. Use any of the methods above to add product photos.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {currentImages.map((imgUrl, idx) => {
              const isCover = primaryImage === imgUrl;

              return (
                <div
                  key={idx}
                  className={`group relative rounded-xl border p-1.5 transition-all bg-white ${
                    isCover
                      ? 'border-[#245BFF] ring-2 ring-blue-100 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-100">
                    <img
                      src={imgUrl}
                      alt={`Product view ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />

                    {/* Cover Badge */}
                    {isCover && (
                      <div className="absolute top-1.5 left-1.5 bg-[#245BFF] text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-current" />
                        <span>Cover</span>
                      </div>
                    )}

                    {/* Actions Overlay */}
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                      {!isCover && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(imgUrl)}
                          className="p-1.5 rounded-md bg-white text-slate-800 hover:text-[#245BFF] text-[10px] font-bold shadow-xs cursor-pointer transition-colors"
                          title="Set as Main Cover Photo"
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="p-1.5 rounded-md bg-red-600 text-white hover:bg-red-700 text-[10px] font-bold shadow-xs cursor-pointer transition-colors"
                        title="Remove from product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-[10px]">
                    <span className="text-slate-500 truncate font-mono">
                      Photo {idx + 1}
                    </span>
                    {isCover ? (
                      <span className="text-[#245BFF] font-bold">Main</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(imgUrl)}
                        className="text-slate-400 hover:text-[#245BFF] font-semibold cursor-pointer"
                      >
                        Set Main
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

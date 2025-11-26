import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { ImageData } from '../types';

interface ImageSelectorProps {
  selectedImage: ImageData | null;
  onImageSelect: (image: ImageData | null) => void;
  label?: string;
  description?: string;
  variant?: 'primary' | 'secondary';
  id: string;
}

export const ImageSelector: React.FC<ImageSelectorProps> = ({ 
  selectedImage, 
  onImageSelect, 
  label = "Upload Image",
  description = "Supports JPG, PNG, WEBP",
  variant = 'primary',
  id
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const borderColor = variant === 'primary' ? 'border-indigo-500/50' : 'border-emerald-500/50';
  const hoverBorderColor = variant === 'primary' ? 'hover:border-indigo-500' : 'hover:border-emerald-500';
  const iconColor = variant === 'primary' ? 'text-indigo-400' : 'text-emerald-400';
  const ringColor = variant === 'primary' ? 'group-hover:ring-indigo-500/30' : 'group-hover:ring-emerald-500/30';

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        // Extract base64 data (remove data:image/xxx;base64, prefix)
        const base64Data = result.split(',')[1];
        
        onImageSelect({
          url: result,
          base64: base64Data,
          mimeType: file.type
        });
      }
    };
    reader.onerror = () => {
        alert('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    fileInputRef.current?.click();
  };

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onImageSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <label 
        htmlFor={id} 
        className="text-sm font-medium text-zinc-400 mb-2 block cursor-pointer hover:text-zinc-200 transition-colors"
      >
        {label}
      </label>
      
      <input
        id={id}
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        onClick={(e) => { (e.target as HTMLInputElement).value = '' }} // Reset value to allow re-selecting same file
        accept="image/*"
        className="sr-only" // Better than hidden for accessibility and event handling
      />

      {!selectedImage ? (
        <button
          type="button"
          onClick={handleButtonClick}
          className={`
            w-full flex-grow min-h-[200px] border-2 border-dashed ${borderColor} bg-zinc-900/50
            ${hoverBorderColor} hover:bg-zinc-800/50 rounded-xl flex flex-col items-center justify-center gap-3 
            transition-all duration-300 group cursor-pointer relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900 focus:ring-indigo-500
          `}
        >
          <div className={`p-3 rounded-full bg-zinc-800 group-hover:scale-110 transition-all duration-300 ring-4 ring-transparent ${ringColor}`}>
            <Upload className={`w-6 h-6 ${iconColor}`} />
          </div>
          <div className="text-center px-4">
            <p className="text-zinc-300 font-medium text-sm">{description}</p>
          </div>
        </button>
      ) : (
        <div className="relative rounded-xl overflow-hidden border border-zinc-700 shadow-xl bg-zinc-900 group h-full min-h-[200px]">
          <img 
            src={selectedImage.url} 
            alt="Selected for analysis" 
            className="w-full h-full object-contain bg-zinc-950/50 absolute inset-0"
          />
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          
          <button
            type="button"
            onClick={clearImage}
            className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500/80 backdrop-blur-md rounded-full text-white transition-all duration-200 border border-white/10 z-10 hover:scale-110"
            title="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[10px] text-zinc-300 flex items-center gap-1.5 border border-white/10">
            <ImageIcon className="w-3 h-3" />
            Ready
          </div>
        </div>
      )}
    </div>
  );
};
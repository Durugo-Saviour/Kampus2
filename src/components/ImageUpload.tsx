"use client";

import { UploadDropzone } from "@/lib/uploadthing";
import { XIcon } from "lucide-react";

interface ImageUploadProps {
  onChange: (urls: string[]) => void;
  value: string[]; // multiple image urls
  endpoint: "postImage";
}

function ImageUpload({ endpoint, onChange, value }: ImageUploadProps) {
  const handleRemove = (index: number) => {
    const next = value.filter((_, i) => i !== index);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {value &&
          value.map((url, idx) => (
            <div key={url + idx} className="relative w-24 h-24 rounded-md overflow-hidden">
              <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                onClick={() => handleRemove(idx)}
                className="absolute top-1 right-1 p-1 bg-red-500 rounded-full shadow-sm"
                type="button"
                aria-label={`Remove image ${idx + 1}`}
                title="Remove image"
              >
                <XIcon className="h-4 w-4 text-white" />
              </button>
            </div>
          ))}
      </div>

      {/* Show dropzone only if user hasn't added 3 images yet */}
      {value.length < 3 && (
        <UploadDropzone
          endpoint={endpoint}
          onClientUploadComplete={(res) => {
            // res is an array of uploaded files; append their URLs
            const urls = (res || []).map((r) => r.url).filter(Boolean);
            const combined = [...value, ...urls].slice(0, 3);
            onChange(combined);
          }}
          onUploadError={(error: Error) => {
            console.log(error);
          }}
        />
      )}
    </div>
  );
}

export default ImageUpload;

import { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
  label?: string;
  required?: boolean;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

export function ImageUploader({
  value,
  onChange,
  label = 'Item Photo',
  required = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const processFile = (file: File) => {
    setError(null);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Unsupported file type. Please choose a JPG, JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File exceeds 4 MB limit. Please upload a smaller photo.');
      return;
    }

    setProgress(25);
    const reader = new FileReader();
    reader.onload = () => {
      setProgress(70);
      window.setTimeout(() => {
        setProgress(100);
        onChange(typeof reader.result === 'string' ? reader.result : undefined);
        window.setTimeout(() => setProgress(null), 250);
      }, 240);
    };
    reader.onerror = () => {
      setProgress(null);
      setError('Could not read this image file. Please try another photo.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#17212B]">
          {label}
          {required && <span className="ml-0.5 text-[#C84A42]">*</span>}
        </span>
        <span className="text-xs text-[#66717D]">Stored locally in prototype</span>
      </div>

      {value ? (
        <div className="relative overflow-hidden rounded-[10px] border border-[#DCE2E6] bg-[#F0F3F5]">
          <img
            src={value}
            alt="Uploaded item preview"
            className="h-56 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => {
              onChange(undefined);
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md border border-[#DCE2E6] bg-white/95 px-2.5 py-1.5 text-xs font-medium text-[#17212B] hover:bg-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove photo</span>
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-[10px] border border-dashed px-6 py-8 text-center transition-colors ${
            dragging
              ? 'border-[#2457A7] bg-[#EDF2FA]'
              : 'border-[#C5CFD6] bg-[#FAFBFA] hover:border-[#2457A7]'
          }`}
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF2F4] text-[#2457A7]">
            {dragging ? (
              <ImageIcon className="h-5 w-5" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <p className="text-sm font-medium text-[#17212B]">
            Drag and drop a photo here, or{' '}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-[#2457A7] underline underline-offset-2 hover:text-[#1B4383]"
            >
              browse files
            </button>
          </p>
          <p className="mt-1 text-xs text-[#66717D]">
            JPG, JPEG, PNG, or WEBP up to 4 MB. Photos remain in browser storage in this demo.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Upload item photograph"
          />

          {progress !== null && (
            <div className="mt-4 w-full max-w-xs" aria-live="polite">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCE2E6]">
                <div
                  className="h-full bg-[#2457A7] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-[#66717D] tabular-nums">
                Preparing local preview... {progress}%
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-[#C84A42]">
          {error}
        </p>
      )}
    </div>
  );
}

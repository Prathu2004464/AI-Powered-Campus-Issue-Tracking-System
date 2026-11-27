
import { useRef, useState } from "react";

import {
  UploadCloud,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";

interface ImageUploaderProps {
  onImageSelect: (file: File, base64: string) => void;
  onRemove: () => void;
  onAnalyze: (file: File) => void | Promise<void>;
  analyzing?: boolean;
}

export default function ImageUploader({
  onImageSelect,
  onRemove,
  onAnalyze,
  analyzing = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (selectedFile: File) => {
    setError("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPEG, PNG or WEBP image.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Image size must not exceed 10 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const base64 = reader.result as string;

      setFile(selectedFile);
      setPreview(base64);

      onImageSelect(selectedFile, base64);
    };

    reader.onerror = () => {
      setError("Unable to read the selected image.");
    };

    reader.readAsDataURL(selectedFile);
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    onRemove();
  };

  return (
    <div
      className="w-full space-y-3"
      style={{ color: "var(--ct-text)" }}
    >
      {/* Hidden file input */}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={analyzing}
        onChange={(e) => {
          const selectedFile = e.target.files?.[0];

          if (selectedFile) {
            handleFile(selectedFile);
          }

          e.target.value = "";
        }}
      />

      {/* Upload area */}

      {!preview && (
        <button
          type="button"
          disabled={analyzing}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();

            if (!analyzing) {
              setDragging(true);
            }
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);

            if (analyzing) return;

            const droppedFile = e.dataTransfer.files[0];

            if (droppedFile) {
              handleFile(droppedFile);
            }
          }}
          className="group flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-6 text-center transition-colors hover:!border-[var(--ct-primary)] hover:!bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          style={{
            backgroundColor: dragging
              ? "var(--ct-surface-hover)"
              : "var(--ct-background)",

            borderColor: dragging
              ? "var(--ct-primary)"
              : "var(--ct-border)",

            color: "var(--ct-text)",
          }}
        >
          {/* Upload icon */}

          <div
            className="flex h-11 w-11 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: "var(--ct-active)",
              borderColor: "var(--ct-border)",
              color: "var(--ct-muted)",
            }}
          >
            <UploadCloud
              size={23}
              strokeWidth={1.6}
            />
          </div>

          <p className="text-sm font-medium">
            Drag & drop an image, or{" "}

            <span
              style={{
                color: "var(--ct-primary)",
              }}
            >
              click to browse
            </span>
          </p>

          <p className="ct-muted text-xs">
            JPEG, PNG, WEBP · Up to 10 MB
          </p>
        </button>
      )}

      {/* Selected image preview */}

      {preview && file && (
        <div
          className="overflow-hidden rounded-lg border"
          style={{
            backgroundColor: "var(--ct-background)",
            borderColor: "var(--ct-border)",
          }}
        >
          <div className="relative">
            <img
              src={preview}
              alt="Selected issue evidence"
              className="max-h-72 w-full object-contain"
            />

            <button
              type="button"
              onClick={handleRemove}
              disabled={analyzing}
              aria-label="Remove image"
              className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-black/70 text-white transition-colors hover:bg-red-600 disabled:opacity-50"
            >
              <X size={16} />
            </button>
          </div>

          {/* File information */}

          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t p-3"
            style={{
              borderColor: "var(--ct-border)",
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
                style={{
                  backgroundColor: "var(--ct-active)",
                  borderColor: "var(--ct-border)",
                  color: "var(--ct-muted)",
                }}
              >
                <ImageIcon size={18} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-medium">
                  {file.name}
                </p>

                <p className="ct-muted mt-1 text-xs">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>

            {/* Replace image */}

            <button
              type="button"
              disabled={analyzing}
              onClick={() => inputRef.current?.click()}
              className="ct-muted cursor-pointer rounded-md border px-3 py-2 text-xs font-medium hover:!text-[var(--ct-text)] disabled:opacity-50"
              style={{
                borderColor: "var(--ct-border)",
              }}
            >
              Replace
            </button>
          </div>

          {/* AI analysis */}

          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t p-3"
            style={{
              borderColor: "var(--ct-border)",
            }}
          >
            <div className="flex items-center gap-2">
              <Sparkles
                size={17}
                style={{
                  color: "var(--ct-primary)",
                }}
              />

              <div>
                <p className="text-xs font-medium">
                  AI image analysis
                </p>

                <p className="ct-muted mt-1 text-xs">
                  Identify and classify the issue.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={analyzing}
              onClick={() => onAnalyze(file)}
              className="ct-primary-button disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <Sparkles size={15} />
              )}

              {analyzing
                ? "Analyzing..."
                : "Analyze image"}
            </button>
          </div>
        </div>
      )}

      {/* Validation error */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-500"
        >
          <AlertCircle
            size={15}
            className="shrink-0"
          />

          {error}
        </div>
      )}
    </div>
  );
}

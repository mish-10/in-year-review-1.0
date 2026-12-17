import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { FileUp, Loader2 } from 'lucide-react';

interface UploadZoneProps {
  onFilesSelected: (files: FileList | File[]) => Promise<void>;
  isProcessing: boolean;
  compact?: boolean;
}

export function UploadZone({
  onFilesSelected,
  isProcessing,
  compact = false,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      try {
        await onFilesSelected(files);
      } finally {
        e.target.value = '';
      }
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isProcessing && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !isProcessing) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      aria-label="Upload documents via drag and drop or file picker"
      className={`group cursor-pointer rounded-2xl border-2 border-dashed transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
        isDragging
          ? 'border-blue-600 bg-blue-50/70'
          : 'border-slate-300 bg-white hover:border-blue-500 hover:bg-slate-50/80'
      } ${compact ? 'px-6 py-7' : 'px-8 py-12'}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".txt,.md,.markdown,.csv,.json,.log,.tsv,.pdf,.docx,.xlsx,.pptx,.odt,.rtf,.html,.htm,.xml"
        onChange={handleInputChange}
        className="hidden"
      />

      <div className="flex flex-col items-center text-center">
        <div
          className={`flex items-center justify-center rounded-2xl transition-colors ${
            isDragging
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-800 group-hover:bg-blue-50 group-hover:text-blue-600'
          } ${compact ? 'h-12 w-12' : 'h-14 w-14'}`}
        >
          {isProcessing ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <FileUp className="h-6 w-6" />
          )}
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-900">
          {isProcessing
            ? 'Extracting and analyzing documents...'
            : isDragging
            ? 'Drop your files to analyze'
            : 'Drag and drop documents here'}
        </h3>

        <p className="mt-1.5 max-w-md text-sm text-slate-500">
          Supports PDF, Word (.docx), text notes (.txt, .md, .log), CSV spreadsheets, and JSON exports.
        </p>

        <div className="mt-5">
          <span className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white group-hover:bg-slate-800 transition-colors">
            Browse Files
          </span>
        </div>
      </div>
    </div>
  );
}

import { useRef } from 'react'
import { FileCheck2, UploadCloud, X } from 'lucide-react'

export default function FileUploadZone({
  label = 'Upload Supporting Evidence / Document',
  hint = 'PNG, JPG, or PDF up to 10MB. SHA-256 & perceptual hashes will be computed by the Spring Boot backend on upload.',
  accept = 'image/*,.pdf',
  selectedFile,
  onFileSelect,
}) {
  const inputRef = useRef(null)

  function handleChange(e) {
    const file = e.target.files?.[0]
    if (file) onFileSelect?.(file)
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-emerald-500 hover:bg-emerald-50/40 transition cursor-pointer"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
        />
        {selectedFile ? (
          <div className="flex items-center gap-3 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{selectedFile.name}</p>
              <p className="text-xs text-slate-500">
                {(selectedFile.size / 1024).toFixed(1)} KB • Ready for multipart upload
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onFileSelect?.(null)
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <UploadCloud className="h-7 w-7 text-slate-400 mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Click to select a file or drag &amp; drop
            </p>
            <p className="mt-1 text-xs text-slate-500 max-w-md">{hint}</p>
          </>
        )}
      </div>
    </div>
  )
}

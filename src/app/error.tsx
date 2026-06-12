"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <svg viewBox="0 0 24 24" className="h-10 w-10 fill-rose-400">
        <path d="M12 2 1 21h22L12 2Zm1 16h-2v-2h2v2Zm0-4h-2v-4h2v4Z" />
      </svg>
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          No se pudo leer el Google Sheet
        </h2>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          Verifica que el archivo siga compartido con acceso por enlace y que haya
          conexión a internet. Detalle: {error.message}
        </p>
      </div>
      <button
        onClick={reset}
        className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
      >
        Reintentar
      </button>
    </div>
  );
}

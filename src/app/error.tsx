'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen text-gray-100 flex items-center justify-center p-4">
      <div className="text-center space-y-4 max-w-md">
        <h1 className="text-4xl font-bold text-red-400 font-mono">Error</h1>
        <p className="text-gray-400">Something went wrong</p>
        <p className="text-sm text-gray-500">{error.message}</p>
        <button
          onClick={reset}
          className="inline-block px-4 py-2 bg-green-600 rounded text-white hover:bg-green-500"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

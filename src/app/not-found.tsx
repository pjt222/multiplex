import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center p-4">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-green-400 font-mono">404</h1>
        <p className="text-gray-400">Message not found</p>
        <Link
          href="/"
          className="inline-block px-4 py-2 bg-green-600 rounded text-white hover:bg-green-500"
        >
          Create New Message
        </Link>
      </div>
    </div>
  );
}

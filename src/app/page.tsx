'use client';

import { useRouter } from 'next/navigation';
import { MultiplexEncoder } from '@/components';

export default function Home() {
  const router = useRouter();

  const handleSave = async (text: string, mode: string, secret?: string) => {
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mode, secret }),
      });

      if (!response.ok) {
        throw new Error('Failed to save message');
      }

      const { id, url } = await response.json();

      // Copy URL to clipboard
      await navigator.clipboard.writeText(url);

      // Navigate to the shared page
      router.push(`/${id}`);
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save message. Please try again.');
    }
  };

  return <MultiplexEncoder onSave={handleSave} />;
}

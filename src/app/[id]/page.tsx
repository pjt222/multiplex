import { notFound } from 'next/navigation';
import { getMessage } from '@/lib/db';
import type { EncodingMode } from '@/lib/types';
import { SharedMessageView } from './SharedMessageView';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const message = await getMessage(id);

  if (!message) {
    return {
      title: 'Message Not Found - Multiplex Encoder',
    };
  }

  return {
    title: `${message.text} - Multiplex Encoder`,
    description: `View this encoded message: "${message.text}" in ${message.mode} mode`,
    openGraph: {
      title: `Multiplex: ${message.text}`,
      description: `Encoded message in ${message.mode} mode`,
      type: 'website',
    },
  };
}

export default async function SharedPage({ params }: PageProps) {
  const { id } = await params;
  const message = await getMessage(id);

  if (!message) {
    notFound();
  }

  return (
    <SharedMessageView
      id={message.id}
      text={message.text}
      mode={message.mode as EncodingMode}
      secret={message.secret}
      createdAt={message.createdAt}
    />
  );
}

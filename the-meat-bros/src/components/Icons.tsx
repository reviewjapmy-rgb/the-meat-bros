import type { SocialLinkItem } from '../config/links';

interface IconProps {
  className?: string;
}

export function ThreadsGlyph({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.25 8.505c-1.577-5.867-7-5.5-7.5-5.5-7.5 0-7.5 7-7.5 9 0 2.5 0 9 7.5 9 4.5 0 6.5-2.5 7-5.5" />
      <path d="M16.5 11.5c0 2.5-1.5 4-4 4-2 0-3.25-1.15-3.25-2.75S10.5 10 12.75 10c1.9 0 3.75.7 3.75 2.75 0 2.75-1.5 4.75-4.75 4.75" />
      <path d="M12.25 7.5c2.25 0 4.25 1.35 4.25 4" />
    </svg>
  );
}

export function GoogleProfileGlyph({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3.25 14.72 8.76 20.8 9.65 16.4 13.94 17.44 20 12 17.14 6.56 20 7.6 13.94 3.2 9.65 9.28 8.76 12 3.25Z" />
    </svg>
  );
}

export function WhatsAppGlyph({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 20.5 4.65 15.8A8.5 8.5 0 1 1 8.2 19.35L3 20.5Z" />
      <path d="M9.6 9.3c.2-.45.45-.5.8-.5h.5c.2 0 .45.08.56.36l.72 1.72c.1.24.04.52-.14.7l-.56.56a7.1 7.1 0 0 0 2.38 2.38l.56-.56c.18-.18.46-.24.7-.14l1.72.72c.28.11.36.36.36.56v.5c0 .35-.05.6-.5.8-.55.25-1.7.46-3.28-.26-1.78-.8-3.4-2.42-4.2-4.2-.72-1.58-.51-2.73-.26-3.28Z" />
    </svg>
  );
}

export function SocialPlatformIcon({
  id,
  className = 'w-5 h-5',
}: {
  id: SocialLinkItem['id'];
  className?: string;
}) {
  switch (id) {
    case 'threads':
      return <ThreadsGlyph className={className} />;
    case 'google':
      return <GoogleProfileGlyph className={className} />;
    case 'whatsapp':
    default:
      return <WhatsAppGlyph className={className} />;
  }
}

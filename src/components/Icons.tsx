import type { SocialLinkItem } from '../config/links';

interface IconProps {
  className?: string;
}

export function ThreadsGlyph({ className = 'w-5 h-5' }: IconProps) {
  return (
    <img
      src="/threads-icon.png"
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      width={20}
      height={20}
      className={`${className} select-none object-contain transition-[filter] duration-150 group-hover:invert`}
    />
  );
}

export function GoogleProfileGlyph({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.75a.85.85 0 0 1 .76.47l2.53 5.13 5.66.82a.85.85 0 0 1 .47 1.45l-4.1 3.99.97 5.64a.85.85 0 0 1-1.23.9L12 18.49l-5.06 2.66a.85.85 0 0 1-1.23-.9l.97-5.64-4.1-3.99a.85.85 0 0 1 .47-1.45l5.66-.82 2.53-5.13a.85.85 0 0 1 .76-.47Z" />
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
    default:
      return <GoogleProfileGlyph className={className} />;
  }
}

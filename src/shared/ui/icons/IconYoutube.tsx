type IconProps = {
  className?: string | undefined;
};

export const IconYoutube = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <rect x="2" y="4.2" width="16" height="11.6" rx="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8.5 7.6L13 10L8.5 12.4V7.6Z" fill="currentColor" />
  </svg>
);

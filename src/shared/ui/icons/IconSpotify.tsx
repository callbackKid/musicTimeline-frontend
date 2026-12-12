type IconProps = {
  className?: string | undefined;
};

export const IconSpotify = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M6.4 8.2C8.8 7.5 11.6 7.7 13.8 8.9"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <path
      d="M7 10.7C9 10.1 11.2 10.3 13 11.3"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
    <path
      d="M7.6 13.1C9.2 12.7 10.8 12.8 12.2 13.6"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

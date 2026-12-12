type IconProps = {
  className?: string | undefined;
};

export const IconSidebarOpen = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M4.25 4.25L8 8L4.25 11.75M8.75 4.25L12.5 8L8.75 11.75"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
    />
  </svg>
);

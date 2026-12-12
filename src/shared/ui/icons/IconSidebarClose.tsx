type IconProps = {
  className?: string | undefined;
};

export const IconSidebarClose = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M7.25 4.25L3.5 8L7.25 11.75M11.75 4.25L8 8L11.75 11.75"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
    />
  </svg>
);

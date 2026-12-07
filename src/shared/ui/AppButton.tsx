import { Button } from 'antd';
import type { CSSProperties, MouseEventHandler, ReactNode, Ref } from 'react';

import styles from './AppButton.module.css';

type AppButtonVariant = 'primary' | 'default' | 'ghost' | 'link' | 'pill' | 'tab' | 'unstyled';

type AppButtonProps = {
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
  id?: string;
  tabIndex?: number;
  variant?: AppButtonVariant;
  size?: 'small' | 'middle' | 'large';
  shape?: 'default' | 'circle' | 'round';
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  role?: string;
  'aria-controls'?: string;
  'aria-expanded'?: boolean;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
  'aria-selected'?: boolean;
  'data-tooltip'?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  children?: ReactNode;
};

const ANTD_TYPE_BY_VARIANT: Record<AppButtonVariant, 'primary' | 'default' | 'link' | 'text'> = {
  primary: 'primary',
  default: 'default',
  ghost: 'primary',
  link: 'link',
  pill: 'default',
  tab: 'text',
  unstyled: 'text',
};

const AppButton = ({
  ref,
  id,
  tabIndex,
  variant = 'default',
  size,
  shape,
  icon,
  disabled,
  className,
  style,
  role,
  'aria-controls': ariaControls,
  'aria-expanded': ariaExpanded,
  'aria-label': ariaLabel,
  'aria-pressed': ariaPressed,
  'aria-selected': ariaSelected,
  'data-tooltip': dataTooltip,
  onClick,
  children,
}: AppButtonProps) => {
  const variantClass =
    variant === 'pill' || variant === 'tab' || variant === 'unstyled' ? styles[variant] : '';
  const combinedClassName = [styles.button, variantClass, className]
    .filter((name): name is string => name !== undefined && name.length > 0)
    .join(' ');

  return (
    <Button
      ref={ref}
      id={id}
      tabIndex={tabIndex}
      type={ANTD_TYPE_BY_VARIANT[variant]}
      ghost={variant === 'ghost'}
      size={size}
      shape={shape}
      icon={icon}
      disabled={disabled}
      className={combinedClassName}
      style={style}
      role={role}
      aria-controls={ariaControls}
      aria-expanded={ariaExpanded}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      aria-selected={ariaSelected}
      data-tooltip={dataTooltip}
      onClick={onClick}
    >
      {children}
    </Button>
  );
};

export default AppButton;

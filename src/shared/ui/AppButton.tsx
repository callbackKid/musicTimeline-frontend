import { Button } from 'antd';
import type { CSSProperties, MouseEventHandler, ReactNode, Ref } from 'react';

import styles from './AppButton.module.css';

type AppButtonVariant = 'primary' | 'default' | 'ghost' | 'link' | 'pill' | 'tab' | 'unstyled';

type AppButtonProps = {
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
  id?: string | undefined;
  tabIndex?: number | undefined;
  variant?: AppButtonVariant;
  size?: 'small' | 'middle' | 'large';
  shape?: 'default' | 'circle' | 'round';
  icon?: ReactNode;
  disabled?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  role?: string | undefined;
  'aria-controls'?: string | undefined;
  'aria-expanded'?: boolean | undefined;
  'aria-label'?: string | undefined;
  'aria-pressed'?: boolean | undefined;
  'aria-selected'?: boolean | undefined;
  'data-tooltip'?: string | undefined;
  onClick?: MouseEventHandler<HTMLElement> | undefined;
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
      {...(ref !== undefined ? { ref } : {})}
      {...(id !== undefined ? { id } : {})}
      {...(tabIndex !== undefined ? { tabIndex } : {})}
      type={ANTD_TYPE_BY_VARIANT[variant]}
      ghost={variant === 'ghost'}
      {...(size !== undefined ? { size } : {})}
      {...(shape !== undefined ? { shape } : {})}
      {...(icon !== undefined ? { icon } : {})}
      {...(disabled !== undefined ? { disabled } : {})}
      className={combinedClassName}
      {...(style !== undefined ? { style } : {})}
      {...(role !== undefined ? { role } : {})}
      {...(ariaControls !== undefined ? { 'aria-controls': ariaControls } : {})}
      {...(ariaExpanded !== undefined ? { 'aria-expanded': ariaExpanded } : {})}
      {...(ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {})}
      {...(ariaPressed !== undefined ? { 'aria-pressed': ariaPressed } : {})}
      {...(ariaSelected !== undefined ? { 'aria-selected': ariaSelected } : {})}
      {...(dataTooltip !== undefined ? { 'data-tooltip': dataTooltip } : {})}
      {...(onClick !== undefined ? { onClick } : {})}
    >
      {children}
    </Button>
  );
};

export default AppButton;

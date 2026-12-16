import { Flex, Slider } from 'antd';

import AppButton from './AppButton';
import Text from './Text';

import styles from './TimelineZoomControls.module.css';

type TimelineZoomControlsProps = {
  axis?: 'horizontal' | 'vertical';
  zoom: number;
  minZoom: number;
  maxZoom: number;
  step: number;
  onZoomChange: (zoom: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
};

const TimelineZoomControls = ({
  axis = 'horizontal',
  zoom,
  minZoom,
  maxZoom,
  step,
  onZoomChange,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}: TimelineZoomControlsProps) => {
  const isVertical = axis === 'vertical';
  const target = isVertical ? 'timeline vertically' : 'timeline';
  const percent = Math.round(zoom * 100);

  return (
    <Flex
      align="center"
      gap={6}
      className={styles.controls}
      aria-label={`Timeline ${axis} zoom controls`}
    >
      <Text variant="label" className={styles.label}>
        {isVertical ? 'Height' : 'Zoom'}
      </Text>
      <AppButton
        size="small"
        className={styles.stepBtn}
        disabled={zoom <= minZoom}
        onClick={onZoomOut}
        aria-label={`Zoom out ${target}`}
        data-tooltip={`Zoom out ${target}`}
      >
        −
      </AppButton>
      <Slider
        min={minZoom}
        max={maxZoom}
        step={step}
        value={zoom}
        onChange={onZoomChange}
        tooltip={{ formatter: (value) => `${Math.round((value ?? 1) * 100)}%` }}
        className={styles.slider ?? ''}
        ariaLabelForHandle={`Timeline ${axis} zoom`}
        ariaValueTextFormatterForHandle={(value) => `${Math.round(value * 100)}%`}
      />
      <AppButton
        size="small"
        className={styles.stepBtn}
        disabled={zoom >= maxZoom}
        onClick={onZoomIn}
        aria-label={`Zoom in ${target}`}
        data-tooltip={isVertical ? 'Increase vertical spacing' : 'Stretch timeline wider'}
      >
        +
      </AppButton>
      <AppButton
        variant="pill"
        className={styles.percentBtn}
        disabled={zoom === 1}
        onClick={onResetZoom}
        aria-label={`Timeline ${axis} zoom ${percent}%. Click to reset to 100%`}
        data-tooltip="Reset zoom to 100%"
      >
        <Text variant="mono" className={styles.percentText}>
          {percent}%
        </Text>
      </AppButton>
    </Flex>
  );
};

export default TimelineZoomControls;

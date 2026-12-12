import { Flex, Select } from 'antd';

import { ALL_YEARS } from '@/entities/music';
import { Text } from '@/shared/ui';

import styles from './CriteriaBar.module.css';

type YearRangeControlProps = {
  yearStart: number;
  yearEnd: number;
  onRangeChange: (yearStart: number, yearEnd: number) => void;
};

const YEAR_OPTIONS = ALL_YEARS.map((year) => ({ value: year, label: String(year) }));

const YearRangeControl = ({ yearStart, yearEnd, onRangeChange }: YearRangeControlProps) => {
  const handleYearStartChange = (nextStart: number) => {
    onRangeChange(nextStart, Math.max(nextStart, yearEnd));
  };

  const handleYearEndChange = (nextEnd: number) => {
    onRangeChange(Math.min(yearStart, nextEnd), nextEnd);
  };

  return (
    <Flex vertical gap={5}>
      <Text variant="label">Year range</Text>
      <Flex align="center" gap={6}>
        <Select<number>
          aria-label="Start year"
          className={styles.yearSelect ?? ''}
          value={yearStart}
          options={YEAR_OPTIONS}
          popupMatchSelectWidth={false}
          onChange={handleYearStartChange}
        />
        <Text variant="muted" aria-hidden>
          –
        </Text>
        <Select<number>
          aria-label="End year"
          className={styles.yearSelect ?? ''}
          value={yearEnd}
          options={YEAR_OPTIONS}
          popupMatchSelectWidth={false}
          onChange={handleYearEndChange}
        />
      </Flex>
    </Flex>
  );
};

export default YearRangeControl;

import { Select } from 'antd';

import { ALL_YEARS } from '@/entities/music';

import styles from './CriteriaBar.module.css';

interface YearRangeControlProps {
  yearStart: number;
  yearEnd: number;
  onRangeChange: (yearStart: number, yearEnd: number) => void;
}

const YEAR_OPTIONS = ALL_YEARS.map((year) => ({ value: year, label: String(year) }));

const YearRangeControl = ({ yearStart, yearEnd, onRangeChange }: YearRangeControlProps) => {
  const handleYearStartChange = (nextStart: number) => {
    onRangeChange(nextStart, Math.max(nextStart, yearEnd));
  };

  const handleYearEndChange = (nextEnd: number) => {
    onRangeChange(Math.min(yearStart, nextEnd), nextEnd);
  };

  return (
    <div className={styles.controlGroup}>
      <span className={styles.controlLabel}>Year range</span>
      <div className={styles.yearRangeInputs}>
        <Select<number>
          aria-label="Start year"
          className={styles.yearSelect}
          value={yearStart}
          options={YEAR_OPTIONS}
          popupMatchSelectWidth={false}
          onChange={handleYearStartChange}
        />
        <span className={styles.rangeDash} aria-hidden="true">
          –
        </span>
        <Select<number>
          aria-label="End year"
          className={styles.yearSelect}
          value={yearEnd}
          options={YEAR_OPTIONS}
          popupMatchSelectWidth={false}
          onChange={handleYearEndChange}
        />
      </div>
    </div>
  );
};

export default YearRangeControl;

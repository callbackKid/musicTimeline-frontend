import { Input } from 'antd';

import styles from './CriteriaBar.module.css';

interface SearchControlProps {
  value: string;
  onChange: (value: string) => void;
}

const SearchControl = ({ value, onChange }: SearchControlProps) => (
  <div className={`${styles.controlGroup} ${styles.controlSearch}`}>
    <label className={styles.controlLabel} htmlFor="timeline-search">
      Search archive
    </label>
    <Input
      id="timeline-search"
      type="search"
      allowClear
      placeholder="Artist, album, label, instrument…"
      value={value}
      prefix={
        <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M13.5 13.5L17 17"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      }
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
);

export default SearchControl;

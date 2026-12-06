import { Flex, Input } from 'antd';

import { IconSearch } from '@/shared/ui/icons';

import styles from './CriteriaBar.module.css';

type SearchControlProps = {
  value: string;
  onChange: (value: string) => void;
};

const SearchControl = ({ value, onChange }: SearchControlProps) => (
  <Flex vertical gap={5} className={styles.controlSearch}>
    <label className={styles.controlLabel} htmlFor="timeline-search">
      Search archive
    </label>
    <Input
      id="timeline-search"
      type="search"
      allowClear
      placeholder="Artist, album, label, instrument…"
      value={value}
      prefix={<IconSearch className={styles.searchIcon} />}
      onChange={(event) => onChange(event.target.value)}
    />
  </Flex>
);

export default SearchControl;

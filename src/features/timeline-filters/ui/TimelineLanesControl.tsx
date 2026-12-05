import { Segmented } from 'antd';

import { GROUP_BY_OPTIONS } from '../model/constants';
import type { GroupByCriterion } from '../model/types';

import styles from './CriteriaBar.module.css';

interface TimelineLanesControlProps {
  groupBy: GroupByCriterion;
  onGroupByChange: (value: GroupByCriterion) => void;
}

const TimelineLanesControl = ({ groupBy, onGroupByChange }: TimelineLanesControlProps) => (
  <div className={styles.controlGroup}>
    <span className={styles.controlLabel}>Timeline lanes</span>
    <Segmented<GroupByCriterion>
      aria-label="Group timeline by criterion"
      value={groupBy}
      onChange={onGroupByChange}
      options={GROUP_BY_OPTIONS.map((option) => ({
        value: option.value,
        label: <span data-tooltip={option.description}>{option.label}</span>,
      }))}
    />
  </div>
);

export default TimelineLanesControl;

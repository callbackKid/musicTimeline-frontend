import { Flex, Segmented, Typography } from 'antd';

import { GROUP_BY_OPTIONS } from '../model/constants';
import type { GroupByCriterion } from '../model/types';

import styles from './CriteriaBar.module.css';

interface TimelineLanesControlProps {
  groupBy: GroupByCriterion;
  onGroupByChange: (value: GroupByCriterion) => void;
}

const TimelineLanesControl = ({ groupBy, onGroupByChange }: TimelineLanesControlProps) => (
  <Flex vertical gap={5}>
    <Typography.Text className={styles.controlLabel}>Timeline lanes</Typography.Text>
    <Segmented<GroupByCriterion>
      aria-label="Group timeline by criterion"
      value={groupBy}
      onChange={onGroupByChange}
      options={GROUP_BY_OPTIONS.map((option) => ({
        value: option.value,
        label: <Typography.Text data-tooltip={option.description}>{option.label}</Typography.Text>,
      }))}
    />
  </Flex>
);

export default TimelineLanesControl;

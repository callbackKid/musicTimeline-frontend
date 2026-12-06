import { Flex, Segmented } from 'antd';

import { Text } from '@/shared/ui';

import { GROUP_BY_OPTIONS } from '../model/constants';
import type { GroupByCriterion } from '../model/types';

type TimelineLanesControlProps = {
  groupBy: GroupByCriterion;
  onGroupByChange: (value: GroupByCriterion) => void;
};

const TimelineLanesControl = ({ groupBy, onGroupByChange }: TimelineLanesControlProps) => (
  <Flex vertical gap={5}>
    <Text variant="label">Timeline lanes</Text>
    <Segmented<GroupByCriterion>
      aria-label="Group timeline by criterion"
      value={groupBy}
      onChange={onGroupByChange}
      options={GROUP_BY_OPTIONS.map((option) => ({
        value: option.value,
        label: (
          <Text variant="inherit" data-tooltip={option.description}>
            {option.label}
          </Text>
        ),
      }))}
    />
  </Flex>
);

export default TimelineLanesControl;

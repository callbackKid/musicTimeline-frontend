import { Checkbox, Flex, Popover } from 'antd';

import type { CardVisibleFields } from '@/entities/music';
import { AppButton, Text } from '@/shared/ui';

import styles from './CriteriaBar.module.css';

const CARD_FIELD_OPTIONS: [keyof CardVisibleFields, string][] = [
  ['artist', 'Artist name'],
  ['label', 'Record label'],
  ['genres', 'Genre tags'],
  ['instruments', 'Instruments'],
  ['creditedAs', 'Credited ensemble'],
];

type CardDetailsControlProps = {
  cardFields: CardVisibleFields;
  onCardFieldsChange: (updater: (previous: CardVisibleFields) => CardVisibleFields) => void;
};

const CardDetailsControl = ({ cardFields, onCardFieldsChange }: CardDetailsControlProps) => {
  const toggleField = (field: keyof CardVisibleFields) => {
    onCardFieldsChange((previous) => ({ ...previous, [field]: !previous[field] }));
  };

  const fieldsPopoverContent = (
    <Flex vertical gap={8} className={styles.fieldsPopoverContent}>
      <Text variant="label" paragraph className={styles.popoverHeading}>
        Show on album cards
      </Text>
      {CARD_FIELD_OPTIONS.map(([fieldKey, label]) => (
        <Checkbox
          key={fieldKey}
          checked={cardFields[fieldKey]}
          onChange={() => toggleField(fieldKey)}
        >
          {label}
        </Checkbox>
      ))}
    </Flex>
  );

  return (
    <Flex vertical gap={5}>
      <Text variant="label">Card details</Text>
      <Popover trigger="click" placement="bottomLeft" content={fieldsPopoverContent}>
        <AppButton
          className={styles.fieldsBtn}
          data-tooltip="Choose which fields appear on album cards"
        >
          <Text variant="inherit">Visible fields</Text>
          <Text variant="mono" className={styles.btnBadge}>
            {Object.values(cardFields).filter(Boolean).length}
          </Text>
        </AppButton>
      </Popover>
    </Flex>
  );
};

export default CardDetailsControl;

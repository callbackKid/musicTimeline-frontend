import { Button, Checkbox, Flex, Popover, Typography } from 'antd';

import type { CardVisibleFields } from '@/entities/music';

import styles from './CriteriaBar.module.css';

interface CardDetailsControlProps {
  cardFields: CardVisibleFields;
  onCardFieldsChange: (updater: (previous: CardVisibleFields) => CardVisibleFields) => void;
}

const CARD_FIELD_OPTIONS: [keyof CardVisibleFields, string][] = [
  ['artist', 'Artist name'],
  ['label', 'Record label'],
  ['genres', 'Genre tags'],
  ['instruments', 'Instruments'],
  ['creditedAs', 'Credited ensemble'],
];

const CardDetailsControl = ({ cardFields, onCardFieldsChange }: CardDetailsControlProps) => {
  const toggleField = (field: keyof CardVisibleFields) => {
    onCardFieldsChange((previous) => ({ ...previous, [field]: !previous[field] }));
  };

  const fieldsPopoverContent = (
    <Flex vertical gap={8} className={styles.fieldsPopoverContent}>
      <Typography.Paragraph className={styles.popoverHeading}>
        Show on album cards
      </Typography.Paragraph>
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
      <Typography.Text className={styles.controlLabel}>Card details</Typography.Text>
      <Popover trigger="click" placement="bottomRight" content={fieldsPopoverContent}>
        <Button data-tooltip="Choose which fields appear on album cards">
          <Typography.Text>Fields</Typography.Text>
          <Typography.Text className={styles.btnBadge}>
            {Object.values(cardFields).filter(Boolean).length}
          </Typography.Text>
        </Button>
      </Popover>
    </Flex>
  );
};

export default CardDetailsControl;

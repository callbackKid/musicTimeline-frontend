import { Button, Checkbox, Popover } from 'antd';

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
    <div className={styles.fieldsPopoverContent}>
      <p className={styles.popoverHeading}>Show on album cards</p>
      {CARD_FIELD_OPTIONS.map(([fieldKey, label]) => (
        <Checkbox
          key={fieldKey}
          checked={cardFields[fieldKey]}
          onChange={() => toggleField(fieldKey)}
        >
          {label}
        </Checkbox>
      ))}
    </div>
  );

  return (
    <div className={styles.controlGroup}>
      <span className={styles.controlLabel}>Card details</span>
      <Popover trigger="click" placement="bottomRight" content={fieldsPopoverContent}>
        <Button data-tooltip="Choose which fields appear on album cards">
          <span>Fields</span>
          <span className={styles.btnBadge}>
            {Object.values(cardFields).filter(Boolean).length}
          </span>
        </Button>
      </Popover>
    </div>
  );
};

export default CardDetailsControl;

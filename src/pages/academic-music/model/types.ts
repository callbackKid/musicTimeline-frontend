import type { AcademicComposer, AcademicMovement } from '@/entities/academic-movements';

export type AcademicViewMode = 'graph' | 'timeline' | 'composers';

export type AcademicGrouping = 'country' | 'movement' | 'movement-country' | 'country-movement';

export type GroupedComposerSubgroup = {
  id: string;
  label: string;
  composers: AcademicComposer[];
  movement?: AcademicMovement;
};

export type GroupedComposerSection = {
  id: string;
  label: string;
  composers: AcademicComposer[];
  movement?: AcademicMovement;
  subgroups?: GroupedComposerSubgroup[];
};

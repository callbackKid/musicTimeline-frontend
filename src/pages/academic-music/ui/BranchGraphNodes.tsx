import {
  type AcademicComposer,
  type AcademicMovementId,
  getWorkTimelineDateLabel,
} from '@/entities/academic-movements';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import type { BranchMovementNode } from '../lib/branchGraphLayout';

import styles from './AcademicBranchGraph.module.css';

type BranchGraphNodesProps = {
  movementNodes: readonly BranchMovementNode[];
  hoveredMovementId: AcademicMovementId | null;
  connectedMovementIds: ReadonlySet<AcademicMovementId>;
  onHoverMovement: (movementId: AcademicMovementId | null) => void;
  onToggleMovement: (movementId: AcademicMovementId) => void;
  onToggleComposer: (composerKey: string) => void;
  onSelectComposer: (
    composer: AcademicComposer,
    workId?: string | null,
    movementId?: AcademicMovementId
  ) => void;
};

const formatCount = (count: number, noun: string): string =>
  `${count} ${noun}${count === 1 ? '' : 's'}`;

const shortenMovementLabel = (name: string): string => {
  if (name.length <= 24) {
    return name;
  }
  return `${name.slice(0, 23).trimEnd()}…`;
};

const BranchGraphNodes = ({
  movementNodes,
  hoveredMovementId,
  connectedMovementIds,
  onHoverMovement,
  onToggleMovement,
  onToggleComposer,
  onSelectComposer,
}: BranchGraphNodesProps) => (
  <>
    {movementNodes.map((node) => {
      const clippedDate = node.isStartYearOffset
        ? ` · Started in ${node.movement.startYear}, shown at the edge of this view`
        : '';
      const isDimmed =
        node.isMatched && hoveredMovementId !== null && !connectedMovementIds.has(node.movement.id);
      if (!node.isMatched) {
        return (
          <div
            key={node.movement.id}
            className={joinClasses(styles.movementNodeWrap, styles.contextNode)}
            style={{ left: `${node.x}px`, top: `${node.y}px` }}
            aria-label={`${node.movement.name} (no matching composers)`}
            role="img"
          >
            <span className={styles.contextCircle} aria-hidden="true">
              0
            </span>
            <span className={styles.movementCaption}>
              {shortenMovementLabel(node.movement.name)}
            </span>
          </div>
        );
      }
      return (
        <div key={node.movement.id}>
          <div
            className={joinClasses(
              styles.movementNodeWrap,
              node.isExpanded && styles.movementNodeExpanded,
              isDimmed && styles.nodeDimmed
            )}
            style={{ left: `${node.x}px`, top: `${node.y}px` }}
            onMouseEnter={() => {
              onHoverMovement(node.movement.id);
            }}
            onMouseLeave={() => {
              onHoverMovement(null);
            }}
          >
            <AppButton
              variant="unstyled"
              className={styles.movementNode}
              onClick={() => {
                onToggleMovement(node.movement.id);
              }}
              aria-expanded={node.isExpanded}
              aria-label={`${node.movement.name} (${formatCount(node.composers.length, 'composer')})`}
              data-tooltip={`${node.movement.name} (${node.movement.period})${clippedDate} · ${formatCount(node.composers.length, 'composer')} — Click to ${node.isExpanded ? 'collapse' : 'branch composers'}`}
            >
              <span
                className={styles.commitCircle}
                style={{
                  backgroundColor: node.accentColor,
                  borderColor: node.isExpanded ? 'var(--ink-primary)' : node.accentColor,
                }}
              >
                <span className={styles.commitCount}>{node.composers.length}</span>
              </span>
              <span className={styles.movementCaption}>
                {shortenMovementLabel(node.movement.name)}
              </span>
            </AppButton>
          </div>

          {node.composerNodes.map((composerNode) => (
            <div key={composerNode.key}>
              <div
                className={styles.composerNodeWrap}
                style={{ left: `${composerNode.x}px`, top: `${composerNode.y}px` }}
              >
                <AppButton
                  variant="unstyled"
                  className={joinClasses(
                    styles.composerNode,
                    composerNode.isExpanded && styles.composerNodeExpanded
                  )}
                  style={{ borderColor: node.accentColor }}
                  onClick={() => {
                    if (composerNode.works.length === 0) {
                      onSelectComposer(composerNode.composer, null, node.movement.id);
                    } else {
                      onToggleComposer(composerNode.key);
                    }
                  }}
                  aria-expanded={
                    composerNode.works.length > 0 ? composerNode.isExpanded : undefined
                  }
                  data-tooltip={
                    composerNode.works.length === 0
                      ? `Open dossier for ${composerNode.composer.name}; plotted at birth year (no works listed for this movement)`
                      : `${composerNode.composer.name} (${composerNode.composer.country}) · ${formatCount(composerNode.works.length, 'work')} — Click to ${composerNode.isExpanded ? 'collapse' : 'branch works'}`
                  }
                >
                  <span
                    className={styles.composerDot}
                    style={{ backgroundColor: node.accentColor }}
                    aria-hidden="true"
                  />
                  <Text variant="inherit" className={styles.composerName}>
                    {composerNode.composer.name}
                  </Text>
                  <Text variant="mono" className={styles.composerMeta}>
                    {composerNode.works.length}
                  </Text>
                </AppButton>
                <AppButton
                  variant="unstyled"
                  className={styles.dossierBtn}
                  onClick={() => {
                    onSelectComposer(composerNode.composer, null, node.movement.id);
                  }}
                  aria-label={`Open dossier for ${composerNode.composer.name}`}
                  data-tooltip={`Open ${composerNode.composer.name} dossier`}
                >
                  ↗
                </AppButton>
              </div>

              {composerNode.workNodes.map((workNode) => (
                <AppButton
                  key={workNode.key}
                  variant="unstyled"
                  className={styles.workNode}
                  style={{
                    left: `${workNode.x}px`,
                    top: `${workNode.y}px`,
                    borderColor: workNode.accentColor,
                  }}
                  onClick={() => {
                    onSelectComposer(workNode.composer, workNode.work.id, node.movement.id);
                  }}
                  aria-label={`${workNode.composer.name} — ${workNode.work.title} (${getWorkTimelineDateLabel(workNode.work)})`}
                  data-tooltip={`${getWorkTimelineDateLabel(workNode.work)} · ${workNode.work.title} — Click to open & listen`}
                >
                  <span
                    className={styles.workDot}
                    style={{ backgroundColor: workNode.accentColor }}
                    aria-hidden="true"
                  />
                  <Text variant="mono" className={styles.workYear}>
                    {getWorkTimelineDateLabel(workNode.work)}
                  </Text>
                  <Text variant="inherit" className={styles.workTitle}>
                    {workNode.work.title}
                  </Text>
                </AppButton>
              ))}
            </div>
          ))}
        </div>
      );
    })}
  </>
);

export default BranchGraphNodes;

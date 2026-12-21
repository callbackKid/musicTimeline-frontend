import type { AmericanJazzMusician, AmericanJazzStyleId } from '@/entities/american-jazz-styles';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import type { JazzBranchStyleNode } from '../lib/americanJazzGraphLayout';

import styles from './AmericanJazzBranchGraph.module.css';

type AmericanJazzBranchNodesProps = {
  styleNodes: readonly JazzBranchStyleNode[];
  hoveredStyleId: AmericanJazzStyleId | null;
  connectedStyleIds: ReadonlySet<AmericanJazzStyleId>;
  onHoverStyle: (styleId: AmericanJazzStyleId | null) => void;
  onToggleStyle: (styleId: AmericanJazzStyleId) => void;
  onToggleMusician: (musicianKey: string) => void;
  onSelectMusician: (musician: AmericanJazzMusician, recordingId?: string | null) => void;
};

const AmericanJazzBranchNodes = ({
  styleNodes,
  hoveredStyleId,
  connectedStyleIds,
  onHoverStyle,
  onToggleStyle,
  onToggleMusician,
  onSelectMusician,
}: AmericanJazzBranchNodesProps) => (
  <>
    {styleNodes.map((node) => {
      const isDimmed =
        !node.isMatched || (hoveredStyleId !== null && !connectedStyleIds.has(node.style.id));
      return (
        <div key={node.style.id}>
          <div
            className={joinClasses(
              styles.styleNodeWrap,
              node.isExpanded && styles.styleNodeExpanded,
              isDimmed && styles.nodeDimmed
            )}
            style={{ left: `${node.x}px`, top: `${node.y}px` }}
            onMouseEnter={() => {
              onHoverStyle(node.style.id);
            }}
            onMouseLeave={() => {
              onHoverStyle(null);
            }}
          >
            <AppButton
              variant="unstyled"
              className={styles.styleNode}
              onClick={() => {
                onToggleStyle(node.style.id);
              }}
              aria-expanded={node.isExpanded}
              aria-label={`${node.style.name} (${node.musicians.length} musicians)`}
              data-tooltip={`${node.style.name} (${node.style.period}) · ${node.musicians.length} musicians — Click to ${node.isExpanded ? 'collapse' : 'branch musicians'}`}
            >
              <span
                className={styles.commitCircle}
                style={{
                  backgroundColor: node.accentColor,
                  borderColor: node.isExpanded ? 'var(--ink-primary)' : node.accentColor,
                }}
              >
                <span className={styles.commitCount}>{node.musicians.length}</span>
              </span>
              <span className={styles.styleCaption}>{node.style.name}</span>
            </AppButton>
          </div>

          {node.musicianNodes.map((musicianNode) => (
            <div key={musicianNode.key}>
              <div
                className={styles.musicianNodeWrap}
                style={{ left: `${musicianNode.x}px`, top: `${musicianNode.y}px` }}
              >
                <AppButton
                  variant="unstyled"
                  className={joinClasses(
                    styles.musicianNode,
                    musicianNode.isExpanded && styles.musicianNodeExpanded
                  )}
                  style={{ borderColor: node.accentColor }}
                  onClick={() => {
                    if (musicianNode.recordings.length === 0) {
                      onSelectMusician(musicianNode.musician);
                    } else {
                      onToggleMusician(musicianNode.key);
                    }
                  }}
                  aria-expanded={
                    musicianNode.recordings.length > 0 ? musicianNode.isExpanded : undefined
                  }
                  data-tooltip={
                    musicianNode.recordings.length === 0
                      ? `Inspect ${musicianNode.musician.name}`
                      : `${musicianNode.musician.name} · ${musicianNode.recordings.length} recordings — Click to ${musicianNode.isExpanded ? 'collapse' : 'branch recordings'}`
                  }
                >
                  <span
                    className={styles.musicianDot}
                    style={{ backgroundColor: node.accentColor }}
                    aria-hidden="true"
                  />
                  <Text variant="inherit" className={styles.musicianName}>
                    {musicianNode.musician.name}
                  </Text>
                  <Text variant="mono" className={styles.musicianMeta}>
                    {musicianNode.recordings.length}
                  </Text>
                </AppButton>
                <AppButton
                  variant="unstyled"
                  className={styles.dossierBtn}
                  onClick={() => {
                    onSelectMusician(musicianNode.musician);
                  }}
                  aria-label={`Inspect ${musicianNode.musician.name}`}
                  data-tooltip={`Inspect ${musicianNode.musician.name}`}
                >
                  ↗
                </AppButton>
              </div>

              {musicianNode.recordingNodes.map((recNode) => (
                <AppButton
                  key={recNode.key}
                  variant="unstyled"
                  className={styles.recordingNode}
                  style={{
                    left: `${recNode.x}px`,
                    top: `${recNode.y}px`,
                    borderColor: recNode.accentColor,
                  }}
                  onClick={() => {
                    onSelectMusician(recNode.musician, recNode.recording.id);
                  }}
                  aria-label={`${recNode.musician.name} — ${recNode.recording.title} (${recNode.recording.year})`}
                  data-tooltip={`${recNode.recording.year} · ${recNode.recording.title} (${recNode.recording.label})`}
                >
                  <span
                    className={styles.recordingDot}
                    style={{ backgroundColor: recNode.accentColor }}
                    aria-hidden="true"
                  />
                  <Text variant="mono" className={styles.recordingYear}>
                    {recNode.recording.year}
                  </Text>
                  <Text variant="inherit" className={styles.recordingTitle}>
                    {recNode.recording.title}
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

export default AmericanJazzBranchNodes;

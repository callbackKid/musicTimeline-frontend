import { useId } from 'react';

import type { AcademicMovementId } from '@/entities/academic-movements';
import { joinClasses } from '@/shared/lib/joinClasses';

import {
  type BranchEdgeLayout,
  type BranchMovementNode,
  buildTreeBranchPath,
} from '../lib/branchGraphLayout';

import styles from './AcademicBranchGraph.module.css';

type BranchGraphEdgesProps = {
  edges: readonly BranchEdgeLayout[];
  movementNodes: readonly BranchMovementNode[];
  hoveredMovementId: AcademicMovementId | null;
  width: number;
  height: number;
};

const BranchGraphEdges = ({
  edges,
  movementNodes,
  hoveredMovementId,
  width,
  height,
}: BranchGraphEdgesProps) => {
  const edgeClipPrefix = useId();

  return (
    <svg className={styles.edgesSvg} width={width} height={height} aria-hidden="true">
      <defs>
        {edges.map((edge, index) => (
          <clipPath key={edge.key} id={`${edgeClipPrefix}-${index}`}>
            <path d={edge.clipPath} clipRule="evenodd" />
          </clipPath>
        ))}
      </defs>
      {edges.map((edge, index) => {
        const isHighlighted =
          hoveredMovementId !== null &&
          (edge.from === hoveredMovementId || edge.to === hoveredMovementId);
        const isDimmed = hoveredMovementId !== null && !isHighlighted;
        return (
          <g
            key={edge.key}
            className={joinClasses(
              styles.movementConnection,
              isHighlighted && styles.movementEdgeHighlighted,
              isDimmed && styles.movementEdgeDimmed
            )}
            style={isHighlighted ? { color: edge.accentColor } : undefined}
          >
            <path
              d={edge.path}
              className={joinClasses(
                styles.movementEdge,
                edge.kind === 'overlap' && styles.movementEdgeOverlap,
                edge.kind === 'reaction' && styles.movementEdgeReaction
              )}
              clipPath={`url(#${edgeClipPrefix}-${index})`}
            />
            {edge.kind !== 'overlap' && <path d={edge.arrowPath} className={styles.arrowFill} />}
          </g>
        );
      })}

      {movementNodes.map((movementNode) =>
        movementNode.composerNodes.length > 0 ? (
          <g key={movementNode.movement.id}>
            <path
              d={buildTreeBranchPath(movementNode, movementNode.composerNodes)}
              className={styles.composerBranchEdge}
              style={{ stroke: movementNode.accentColor }}
            />
            {movementNode.composerNodes
              .filter((composer) => composer.workNodes.length > 0)
              .map((composer) => (
                <path
                  key={composer.key}
                  d={buildTreeBranchPath(composer, composer.workNodes)}
                  className={styles.workBranchEdge}
                  style={{ stroke: composer.accentColor }}
                />
              ))}
          </g>
        ) : null
      )}
    </svg>
  );
};

export default BranchGraphEdges;

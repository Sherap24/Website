'use client';

import { useReducedMotion } from 'motion/react';
import { useMemo } from 'react';

export type ConstellationFocus = 'engineer' | 'teammate' | 'research';

type Cluster = 'engineer' | 'teammate' | 'research' | 'leadership';

interface ConstellationBackdropProps {
  activeCluster: ConstellationFocus;
}

interface Node {
  id: number;
  x: number;
  y: number;
  r: number;
  cluster: Cluster;
}

const NODES: Node[] = [
  { id: 0, x: 10, y: 14, r: 1.4, cluster: 'engineer' },
  { id: 1, x: 18, y: 28, r: 1.1, cluster: 'engineer' },
  { id: 2, x: 26, y: 12, r: 1.2, cluster: 'research' },
  { id: 3, x: 34, y: 38, r: 1.3, cluster: 'research' },
  { id: 4, x: 42, y: 18, r: 1, cluster: 'leadership' },
  { id: 5, x: 52, y: 32, r: 1.4, cluster: 'leadership' },
  { id: 6, x: 58, y: 10, r: 1.1, cluster: 'research' },
  { id: 7, x: 66, y: 24, r: 1.2, cluster: 'teammate' },
  { id: 8, x: 74, y: 42, r: 1.3, cluster: 'teammate' },
  { id: 9, x: 82, y: 16, r: 1, cluster: 'teammate' },
  { id: 10, x: 88, y: 34, r: 1.2, cluster: 'leadership' },
  { id: 11, x: 14, y: 48, r: 1, cluster: 'engineer' },
  { id: 12, x: 48, y: 52, r: 1.1, cluster: 'research' },
  { id: 13, x: 72, y: 56, r: 1, cluster: 'teammate' },
  { id: 14, x: 92, y: 52, r: 1.3, cluster: 'leadership' },
];

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 11],
  [2, 3],
  [2, 6],
  [3, 5],
  [3, 12],
  [4, 5],
  [5, 12],
  [6, 7],
  [7, 9],
  [7, 8],
  [8, 13],
  [9, 10],
  [10, 14],
  [8, 10],
  [11, 12],
  [12, 13],
];

function clusterColor(cluster: Cluster): string {
  return `rgb(var(--color-${cluster}))`;
}

function clusterWeight(cluster: Cluster, focus: ConstellationFocus): number {
  if (focus === 'research') {
    if (cluster === 'research') return 1;
    if (cluster === 'engineer') return 0.55;
    return 0.28;
  }
  if (focus === 'engineer') {
    if (cluster === 'engineer') return 1;
    if (cluster === 'research') return 0.55;
    return 0.28;
  }
  if (cluster === 'teammate') return 1;
  if (cluster === 'leadership') return 0.55;
  return 0.28;
}

export function ConstellationBackdrop({ activeCluster }: ConstellationBackdropProps) {
  const prefersReducedMotion = useReducedMotion();

  const nodeStyles = useMemo(
    () =>
      NODES.map((node) => {
        const weight = clusterWeight(node.cluster, activeCluster);
        const opacity = 0.08 + weight * 0.42;
        const scale = 1 + weight * 0.3;

        return {
          ...node,
          opacity,
          scale,
          color: clusterColor(node.cluster),
        };
      }),
    [activeCluster]
  );

  const edgeStyles = useMemo(
    () =>
      EDGES.map(([a, b]) => {
        const nodeA = NODES[a];
        const nodeB = NODES[b];
        const weight = Math.max(
          clusterWeight(nodeA.cluster, activeCluster),
          clusterWeight(nodeB.cluster, activeCluster)
        );
        const opacity = 0.04 + weight * 0.16;

        return {
          key: `${a}-${b}`,
          x1: nodeA.x,
          y1: nodeA.y,
          x2: nodeB.x,
          y2: nodeB.y,
          stroke: clusterColor(nodeA.cluster),
          opacity,
        };
      }),
    [activeCluster]
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-90"
      aria-hidden
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 60"
        preserveAspectRatio="xMidYMid slice"
      >
        {edgeStyles.map((edge) => (
          <line
            key={edge.key}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            strokeWidth={0.28}
            vectorEffect="non-scaling-stroke"
            style={{
              stroke: edge.stroke,
              strokeOpacity: edge.opacity,
              transition: 'stroke-opacity 0.45s ease',
            }}
          />
        ))}

        {nodeStyles.map((node) => (
          <circle
            key={node.id}
            cx={node.x}
            cy={node.y}
            r={node.r * node.scale}
            className={prefersReducedMotion ? undefined : 'constellation-star'}
            style={{
              fill: node.color,
              fillOpacity: node.opacity,
              transition: 'fill-opacity 0.45s ease',
              ...(prefersReducedMotion
                ? {}
                : { animationDelay: `${(node.id % 5) * 0.7}s` }),
            }}
          />
        ))}
      </svg>

      {/* Evening dust layer — disabled while theme is night-only
      <div className="absolute inset-0 opacity-40 mix-blend-multiply">...</div>
      */}
    </div>
  );
}

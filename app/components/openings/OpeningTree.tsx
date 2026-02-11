'use client';

import { useState } from 'react';
import { NavArrowDown, NavArrowRight } from 'iconoir-react';
import { OpeningTreeNode } from '@/types/openings';
import WinrateBar from './WinrateBar';

interface OpeningTreeProps {
  tree: OpeningTreeNode;
  color: 'white' | 'black';
}

function TreeNode({ node, depth, defaultExpanded }: {
  node: OpeningTreeNode;
  depth: number;
  defaultExpanded: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hasChildren = node.children.length > 0;
  const isRoot = node.move === 'root';

  if (isRoot) {
    return (
      <div>
        {node.children.map((child, i) => (
          <TreeNode key={`${child.move}-${i}`} node={child} depth={0} defaultExpanded={depth < 2} />
        ))}
      </div>
    );
  }

  // Determine if this is a "player" move or opponent move
  // For white repertoire: depth 1, 3, 5... are white moves (player)
  // For black repertoire: depth 2, 4, 6... are black moves (player)
  const moveNumber = Math.ceil(node.depth / 2);
  const isWhiteMove = node.depth % 2 === 1;
  const moveLabel = isWhiteMove
    ? `${moveNumber}.${node.move}`
    : `${moveNumber}...${node.move}`;

  return (
    <div className={`${depth > 0 ? 'ml-4 border-l border-foreground/10 pl-3' : ''}`}>
      <div
        className={`flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer
                    hover:bg-foreground/5 transition-colors group`}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {/* Expand/collapse icon */}
        <div className="w-4 h-4 flex-shrink-0">
          {hasChildren && (
            expanded
              ? <NavArrowDown className="w-4 h-4 text-foreground/40" />
              : <NavArrowRight className="w-4 h-4 text-foreground/40" />
          )}
        </div>

        {/* Move */}
        <span className="font-mono font-semibold text-sm text-foreground min-w-[60px]">
          {moveLabel}
        </span>

        {/* Opening name if available */}
        {node.name && node.name !== 'Repertoire' && (
          <span className="text-xs text-foreground/50 truncate max-w-[200px]">
            {node.eco && <span className="text-emerald-400 mr-1">{node.eco}</span>}
            {node.name}
          </span>
        )}

        {/* Stats */}
        <div className="ml-auto flex items-center gap-3 flex-shrink-0">
          <span className="text-xs text-foreground/40">{node.stats.games} parties</span>
          <div className="w-20">
            <WinrateBar
              wins={node.stats.wins}
              draws={node.stats.draws}
              losses={node.stats.losses}
              showLabels={false}
              height="h-2"
            />
          </div>
          <span className={`text-xs font-medium min-w-[35px] text-right ${
            node.stats.winrate >= 55 ? 'text-green-400' :
            node.stats.winrate <= 45 ? 'text-red-400' :
            'text-foreground/60'
          }`}>
            {node.stats.winrate.toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div>
          {node.children.map((child, i) => (
            <TreeNode
              key={`${child.move}-${i}`}
              node={child}
              depth={depth + 1}
              defaultExpanded={depth < 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function OpeningTree({ tree, color }: OpeningTreeProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-4 h-4 rounded-full ${color === 'white' ? 'bg-white' : 'bg-gray-800 border border-foreground/20'}`} />
        <h3 className="text-lg font-semibold">
          Répertoire {color === 'white' ? 'Blancs' : 'Noirs'}
        </h3>
        <span className="text-sm text-foreground/50 ml-auto">
          {tree.stats.games} parties
        </span>
      </div>

      {tree.children.length > 0 ? (
        <TreeNode node={tree} depth={0} defaultExpanded={true} />
      ) : (
        <p className="text-foreground/50 text-sm text-center py-4">
          Aucune donnée disponible
        </p>
      )}
    </div>
  );
}

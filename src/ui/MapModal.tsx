import React, { useEffect } from 'react';
import { chiptune } from '../audio/chiptune';
import { matchKeyAction } from '../engine/input';
import { isDoorLocked } from '../engine/movement';
import { GameSettings, GameState, WorldDef } from '../engine/types';

interface MapModalProps {
  world: WorldDef;
  state: GameState;
  settings: GameSettings;
  onClose: () => void;
}

/**
 * Full-screen interactive Among-Us-style Architectural Blueprint Map of Pôle Nord 1996.
 * Shows the exact non-square shapes of all 8 factory zones, connecting corridors,
 * physical red/green blast doors, and Nicolas's live position!
 */
export const MapModal: React.FC<MapModalProps> = ({ world, state, settings, onClose }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);
      if (action === 'map' || action === 'cancel' || action === 'confirm') {
        e.preventDefault();
        e.stopPropagation();
        chiptune.sfxCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [settings.keyBindings, onClose]);

  const svgW = world.cols * 8;
  const svgH = world.rows * 8;

  return (
    <div className="overlay-center" role="dialog" aria-label="Carte de l'Usine">
      <div
        className="gb-box subpanel-box"
        style={{
          maxWidth: 640,
          background: '#0d1526',
          color: '#eaf4ff',
          borderColor: '#7ca2d6',
          boxShadow: 'inset 0 0 0 3px #0d1526, inset 0 0 0 6px #7ca2d6',
        }}
      >
        <div
          className="subpanel-title"
          style={{ color: '#ffe066', borderBottomColor: '#48628c' }}
        >
          <span>🗺️ CARTE ARCHITECTURALE — USINE DU PÔLE NORD</span>
          <span>[M / ÉCHAP]</span>
        </div>

        <div
          style={{
            position: 'relative',
            background: '#080d18',
            border: '2px solid #2e4266',
            padding: 8,
          }}
        >
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            {/* Subtle blueprint grid */}
            <defs>
              <pattern id="bpGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="#16233b"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width={svgW} height={svgH} fill="url(#bpGrid)" />

            {/* Connecting corridors */}
            {world.corridors.map((c, idx) => (
              <rect
                key={`cor-${idx}`}
                x={c.x * 8}
                y={c.y * 8}
                width={c.w * 8}
                height={c.h * 8}
                fill="#354663"
                stroke="#6b85b2"
                strokeWidth="2"
              />
            ))}

            {/* All 8 distinct non-square zones */}
            {world.zones.map((z) => {
              const visited = state.visitedRooms.includes(z.id);
              const isHere = state.currentRoom === z.id;
              return (
                <g key={z.id}>
                  {z.rects.map((r, ri) => (
                    <rect
                      key={`${z.id}-r-${ri}`}
                      x={r.x * 8}
                      y={r.y * 8}
                      width={r.w * 8}
                      height={r.h * 8}
                      rx={4}
                      fill={visited ? z.color : '#1b263b'}
                      fillOpacity={visited ? 0.88 : 0.72}
                      stroke={isHere ? '#ffe066' : visited ? '#d6ecff' : '#4a5f82'}
                      strokeWidth={isHere ? 4 : 2.5}
                    />
                  ))}
                  <text
                    x={z.labelX * 8}
                    y={z.labelY * 8}
                    textAnchor="middle"
                    fill="#ffffff"
                    stroke="#0a0e18"
                    strokeWidth="3"
                    paintOrder="stroke"
                    style={{ fontFamily: '"Press Start 2P", monospace', fontSize: 11 }}
                  >
                    {z.index}. {visited ? z.shortName : '???'}
                  </text>
                </g>
              );
            })}

            {/* Physical Blast Doors (Red = Locked, Green = Unlocked) */}
            {world.doors.map((d) => {
              const locked = isDoorLocked(d, state.flags);
              return (
                <rect
                  key={d.id}
                  x={d.x * 8 - 1}
                  y={d.y * 8 - 1}
                  width={d.w * 8 + 2}
                  height={d.h * 8 + 2}
                  rx={2}
                  fill={locked ? '#ff4d5a' : '#4de896'}
                  stroke="#090c14"
                  strokeWidth="2"
                />
              );
            })}

            {/* Live blinking Nicolas position marker! */}
            <g transform={`translate(${(state.playerX + 0.5) * 8}, ${(state.playerY + 0.5) * 8})`}>
              <circle r="13" fill="rgba(255, 224, 102, 0.35)">
                <animate attributeName="r" values="10;18;10" dur="1.1s" repeatCount="indefinite" />
              </circle>
              <circle r="8" fill="#e63946" stroke="#ffffff" strokeWidth="3" />
            </g>
          </svg>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            fontSize: 9,
            color: '#c2d8f5',
          }}
        >
          <span>🔴 NICOLAS (TOI)</span>
          <span>🟥 PORTE VERROUILLÉE</span>
          <span>🟩 PORTE OUVERTE</span>
          <span>
            PREUVES : {state.clues.length}/6 · ZONES : {state.visitedRooms.length}/8
          </span>
        </div>
      </div>
    </div>
  );
};

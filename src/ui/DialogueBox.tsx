import React, { useEffect, useState } from 'react';
import { chiptune } from '../audio/chiptune';
import { matchKeyAction } from '../engine/input';
import { DialogueChoice, DialogueNode, GameSettings } from '../engine/types';

interface DialogueBoxProps {
  node: DialogueNode;
  portraits: Record<string, string>;
  settings: GameSettings;
  onAdvance: () => void;
  onSelectChoice: (choice: DialogueChoice) => void;
}

const SPEED_MS: Record<GameSettings['textSpeed'], number> = {
  slow: 42,
  normal: 22,
  fast: 8,
};

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  node,
  portraits,
  settings,
  onAdvance,
  onSelectChoice,
}) => {
  const [visibleChars, setVisibleChars] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const isFinished = visibleChars >= node.text.length;
  const choices = node.choices ?? [];

  useEffect(() => {
    setVisibleChars(0);
    setSelectedIndex(0);
  }, [node.id, node.text]);

  useEffect(() => {
    if (visibleChars >= node.text.length) return;
    const ms = SPEED_MS[settings.textSpeed];
    const timer = window.setTimeout(() => {
      setVisibleChars((c) => {
        const next = Math.min(node.text.length, c + 1);
        if (next % 3 === 0) chiptune.sfxBlip();
        return next;
      });
    }, ms);
    return () => window.clearTimeout(timer);
  }, [visibleChars, node.text, settings.textSpeed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);
      if (!action) return;
      e.preventDefault();
      e.stopPropagation();

      if (!isFinished) {
        if (action === 'confirm' || action === 'cancel') {
          setVisibleChars(node.text.length);
        }
        return;
      }

      if (choices.length > 0) {
        if (action === 'up') {
          chiptune.sfxCursor();
          setSelectedIndex((i) => (i - 1 + choices.length) % choices.length);
        } else if (action === 'down') {
          chiptune.sfxCursor();
          setSelectedIndex((i) => (i + 1) % choices.length);
        } else if (action === 'confirm') {
          chiptune.sfxConfirm();
          onSelectChoice(choices[selectedIndex]);
        }
      } else {
        if (action === 'confirm' || action === 'cancel') {
          chiptune.sfxConfirm();
          onAdvance();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFinished, choices, selectedIndex, settings.keyBindings, onAdvance, onSelectChoice, node.text.length]);

  const portraitSrc = node.portrait ? portraits[node.portrait] : undefined;

  return (
    <div className="dialogue-layer" role="dialog" aria-label="Dialogue">
      {isFinished && choices.length > 0 && (
        <div className="gb-box qcm-box" role="menu">
          {choices.map((ch, idx) => (
            <div
              key={`${node.id}-choice-${idx}`}
              className={`qcm-option ${idx === selectedIndex ? 'active' : ''}`}
              role="menuitem"
            >
              <span className="qcm-cursor">{idx === selectedIndex ? '▶' : ' '}</span>
              <span>{ch.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="gb-box dialogue-box">
        {portraitSrc && (
          <div className="dialogue-portrait">
            <img src={portraitSrc} alt={node.speaker} />
          </div>
        )}
        <div className="dialogue-content">
          <div>
            <div className="dialogue-speaker">{node.speaker}</div>
            <div className="dialogue-text">{node.text.slice(0, visibleChars)}</div>
          </div>
          {isFinished && choices.length === 0 && <div className="dialogue-next">▼</div>}
        </div>
      </div>
    </div>
  );
};

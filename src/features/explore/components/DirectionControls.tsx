import type { Direction } from '../../../game/systems/movement';

const buttons: readonly { direction: Direction; label: string; symbol: string }[] = [
  { direction: 'up', label: '向上', symbol: '↑' },
  { direction: 'left', label: '向左', symbol: '←' },
  { direction: 'down', label: '向下', symbol: '↓' },
  { direction: 'right', label: '向右', symbol: '→' },
];

export function DirectionControls({ disabled, press, release }: {
  disabled: boolean;
  press: (source: string, direction: Direction) => void;
  release: (source: string) => void;
}) {
  return (
    <div className="direction-controls" aria-label="方向控制">
      {buttons.map(({ direction, label, symbol }) => (
        <button key={direction} type="button" className={'direction-' + direction} aria-label={label} disabled={disabled}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            press('pointer:' + event.pointerId, direction);
          }}
          onPointerUp={(event) => release('pointer:' + event.pointerId)}
          onPointerCancel={(event) => release('pointer:' + event.pointerId)}
          onLostPointerCapture={(event) => release('pointer:' + event.pointerId)}
          onKeyDown={(event) => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault();
              press('button:' + direction, direction);
            }
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') release('button:' + direction);
          }}
          onBlur={() => release('button:' + direction)}
        >{symbol}</button>
      ))}
    </div>
  );
}

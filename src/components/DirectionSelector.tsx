'use client';

/**
 * Direction Selector Component
 * Visual compass-style selector for indicating North direction
 */

interface DirectionSelectorProps {
    value: string;
    onChange: (direction: string) => void;
    disabled?: boolean;
}

const directions = [
    { id: 'up', label: 'Up ↑', description: 'North is at the top' },
    { id: 'right', label: 'Right →', description: 'North is to the right' },
    { id: 'down', label: 'Down ↓', description: 'North is at the bottom' },
    { id: 'left', label: 'Left ←', description: 'North is to the left' },
    { id: 'unknown', label: 'Unknown', description: 'Not sure / Check image' },
];

export default function DirectionSelector({ value, onChange, disabled }: DirectionSelectorProps) {
    return (
        <div className="direction-selector">
            <label className="selector-label">
                <span className="label-icon">🧭</span>
                North Direction
                <span className="label-hint">(as shown in your image)</span>
            </label>

            <div className="direction-grid">
                {directions.map((dir) => (
                    <button
                        key={dir.id}
                        type="button"
                        className={`direction-option ${value === dir.id ? 'selected' : ''}`}
                        onClick={() => onChange(dir.id)}
                        disabled={disabled}
                        title={dir.description}
                    >
                        <span className="option-label">{dir.label}</span>
                    </button>
                ))}
            </div>

            <p className="selector-help">
                Indicate which direction North points in your floor plan image
            </p>

            <style jsx>{`
        .direction-selector {
          width: 100%;
        }

        .selector-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
          font-size: 14px;
          flex-wrap: wrap;
        }

        .label-icon {
          font-size: 18px;
        }

        .label-hint {
          font-weight: 400;
          color: var(--text-secondary);
          font-size: 13px;
        }

        .direction-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
        }

        @media (max-width: 600px) {
          .direction-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .direction-option {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 14px 8px;
          background: var(--surface-secondary);
          border: 2px solid var(--border-color);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          color: var(--text-primary);
        }

        .direction-option:hover:not(:disabled) {
          border-color: var(--accent-primary);
          background: var(--surface-hover);
          transform: translateY(-2px);
        }

        .direction-option.selected {
          border-color: var(--accent-primary);
          background: var(--accent-bg);
          box-shadow: 0 0 0 3px var(--accent-glow);
        }

        .direction-option:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .option-label {
          font-weight: 600;
          font-size: 14px;
          white-space: nowrap;
        }

        .selector-help {
          margin-top: 10px;
          font-size: 12px;
          color: var(--text-muted);
          text-align: center;
        }
      `}</style>
        </div>
    );
}

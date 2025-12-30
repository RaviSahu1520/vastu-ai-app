'use client';

/**
 * Loading State Component
 * Animated loading indicator with progress steps
 */

interface LoadingStateProps {
    step: 'analyzing' | 'generating' | 'complete';
}

const steps = [
    { id: 'analyzing', label: 'Analyzing floor plan...', icon: '🔍' },
    { id: 'generating', label: 'Generating Vastu report...', icon: '📝' },
    { id: 'complete', label: 'Analysis complete!', icon: '✅' },
];

export default function LoadingState({ step }: LoadingStateProps) {
    const currentIndex = steps.findIndex(s => s.id === step);

    return (
        <div className="loading-container">
            <div className="loading-spinner">
                <div className="spinner"></div>
            </div>

            <div className="loading-steps">
                {steps.slice(0, -1).map((s, index) => (
                    <div
                        key={s.id}
                        className={`step ${index < currentIndex ? 'completed' : ''} ${index === currentIndex ? 'active' : ''}`}
                    >
                        <span className="step-icon">{index < currentIndex ? '✓' : s.icon}</span>
                        <span className="step-label">{s.label}</span>
                    </div>
                ))}
            </div>

            <p className="loading-tip">
                This usually takes 10-30 seconds depending on the complexity of your floor plan
            </p>

            <style jsx>{`
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 60px 20px;
          text-align: center;
        }

        .loading-spinner {
          margin-bottom: 32px;
        }

        .spinner {
          width: 60px;
          height: 60px;
          border: 4px solid var(--border-color);
          border-top-color: var(--accent-primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .loading-steps {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 24px;
        }

        .step {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 24px;
          background: var(--surface-secondary);
          border-radius: 12px;
          transition: all 0.3s ease;
          opacity: 0.5;
        }

        .step.active {
          opacity: 1;
          background: var(--accent-bg);
          transform: scale(1.05);
        }

        .step.completed {
          opacity: 0.7;
        }

        .step-icon {
          font-size: 20px;
          min-width: 28px;
        }

        .step-label {
          font-size: 15px;
          font-weight: 500;
          color: var(--text-primary);
        }

        .loading-tip {
          font-size: 13px;
          color: var(--text-muted);
          max-width: 300px;
        }
      `}</style>
        </div>
    );
}

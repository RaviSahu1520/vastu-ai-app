'use client';

/**
 * Report Display Component
 * Renders Vastu report in beautiful Markdown with download option
 */

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useState } from 'react';

interface ReportDisplayProps {
    report: string;
    floorPlanAnalysis?: object;
    onReset: () => void;
}

export default function ReportDisplay({ report, floorPlanAnalysis, onReset }: ReportDisplayProps) {
    const [copied, setCopied] = useState(false);
    const [showRawData, setShowRawData] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(report);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleDownloadPDF = () => {
        // Placeholder for PDF download functionality
        alert('PDF download feature coming soon! For now, you can copy the report or print this page (Ctrl+P).');
    };

    return (
        <div className="report-container">
            <div className="report-header">
                <h2 className="report-title">
                    <span className="title-icon">📊</span>
                    Vastu Analysis Report
                </h2>
                <div className="report-actions">
                    <button className="action-button" onClick={handleCopy}>
                        {copied ? '✓ Copied!' : '📋 Copy'}
                    </button>
                    <button className="action-button" onClick={handleDownloadPDF}>
                        📥 Download PDF
                    </button>
                    <button className="action-button secondary" onClick={onReset}>
                        🔄 Analyze Another
                    </button>
                </div>
            </div>

            <div className="report-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {report}
                </ReactMarkdown>
            </div>

            {floorPlanAnalysis && (
                <div className="raw-data-section">
                    <button
                        className="toggle-raw-data"
                        onClick={() => setShowRawData(!showRawData)}
                    >
                        {showRawData ? '🔼 Hide' : '🔽 Show'} Floor Plan Analysis Data
                    </button>

                    {showRawData && (
                        <pre className="raw-data">
                            {JSON.stringify(floorPlanAnalysis, null, 2)}
                        </pre>
                    )}
                </div>
            )}

            <style jsx>{`
        .report-container {
          background: var(--surface-primary);
          border-radius: 20px;
          border: 1px solid var(--border-color);
          overflow: hidden;
        }

        .report-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          background: var(--surface-secondary);
          border-bottom: 1px solid var(--border-color);
        }

        .report-title {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .title-icon {
          font-size: 24px;
        }

        .report-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .action-button {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 10px 16px;
          background: var(--accent-primary);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .action-button:hover {
          background: var(--accent-hover);
          transform: translateY(-1px);
        }

        .action-button.secondary {
          background: var(--surface-tertiary);
          color: var(--text-primary);
        }

        .action-button.secondary:hover {
          background: var(--surface-hover);
        }

        .report-content {
          padding: 32px;
          line-height: 1.7;
        }

        .report-content :global(h1) {
          font-size: 28px;
          font-weight: 800;
          color: var(--text-primary);
          margin: 0 0 24px 0;
          padding-bottom: 16px;
          border-bottom: 2px solid var(--accent-primary);
        }

        .report-content :global(h2) {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-primary);
          margin: 32px 0 16px 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .report-content :global(h2::before) {
          content: '';
          width: 4px;
          height: 24px;
          background: var(--accent-primary);
          border-radius: 2px;
        }

        .report-content :global(h3) {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin: 24px 0 12px 0;
        }

        .report-content :global(p) {
          margin: 0 0 16px 0;
          color: var(--text-secondary);
        }

        .report-content :global(ul),
        .report-content :global(ol) {
          margin: 0 0 16px 0;
          padding-left: 24px;
        }

        .report-content :global(li) {
          margin-bottom: 8px;
          color: var(--text-secondary);
        }

        .report-content :global(strong) {
          color: var(--text-primary);
          font-weight: 600;
        }

        .report-content :global(hr) {
          border: none;
          border-top: 1px solid var(--border-color);
          margin: 32px 0;
        }

        .report-content :global(code) {
          background: var(--surface-secondary);
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 14px;
        }

        .report-content :global(blockquote) {
          border-left: 4px solid var(--accent-primary);
          margin: 16px 0;
          padding: 12px 20px;
          background: var(--surface-secondary);
          border-radius: 0 10px 10px 0;
        }

        .report-content :global(table) {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0;
        }

        .report-content :global(th),
        .report-content :global(td) {
          padding: 12px;
          border: 1px solid var(--border-color);
          text-align: left;
        }

        .report-content :global(th) {
          background: var(--surface-secondary);
          font-weight: 600;
        }

        .raw-data-section {
          padding: 20px 24px;
          border-top: 1px solid var(--border-color);
        }

        .toggle-raw-data {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 13px;
          cursor: pointer;
          padding: 8px 0;
        }

        .toggle-raw-data:hover {
          color: var(--text-secondary);
        }

        .raw-data {
          margin-top: 16px;
          padding: 16px;
          background: var(--surface-secondary);
          border-radius: 10px;
          font-size: 12px;
          overflow-x: auto;
          color: var(--text-secondary);
        }

        @media (max-width: 600px) {
          .report-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .report-content {
            padding: 20px;
          }
        }
      `}</style>
        </div>
    );
}

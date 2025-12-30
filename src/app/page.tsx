'use client';

/**
 * Vastu AI - Main Application Page
 * Single-page app for floor plan analysis and Vastu report generation
 */

import { useState, useCallback } from 'react';
import ImageUpload from '@/components/ImageUpload';
import DirectionSelector from '@/components/DirectionSelector';
import LoadingState from '@/components/LoadingState';
import ReportDisplay from '@/components/ReportDisplay';
import { resizeImageForUpload } from '@/lib/image-utils';

// Application states
type AppState = 'input' | 'loading' | 'result' | 'error';

// API response type
interface AnalysisResponse {
  success: boolean;
  data?: {
    floorPlanAnalysis: object;
    report: string;
    metadata: {
      northDirection: string;
      hasUserNotes: boolean;
      analyzedAt: string;
    };
  };
  error?: string;
  message?: string;
}

export default function Home() {
  // Form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [northDirection, setNorthDirection] = useState('up');
  const [projectNotes, setProjectNotes] = useState('');

  // App state
  const [appState, setAppState] = useState<AppState>('input');
  const [loadingStep, setLoadingStep] = useState<'analyzing' | 'generating'>('analyzing');
  const [errorMessage, setErrorMessage] = useState('');

  // Result state
  const [report, setReport] = useState('');
  const [floorPlanAnalysis, setFloorPlanAnalysis] = useState<object | null>(null);

  // Handle form submission
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setErrorMessage('Please upload a floor plan image');
      setAppState('error');
      return;
    }

    try {
      setAppState('loading');
      setLoadingStep('analyzing');
      setErrorMessage('');

      // Resize image before sending
      const { base64, mimeType } = await resizeImageForUpload(selectedFile);

      // Create form data
      const formData = new FormData();

      // Convert base64 back to blob for form data
      const byteCharacters = atob(base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });

      formData.append('image', blob, selectedFile.name);
      formData.append('northDirection', northDirection);
      formData.append('notes', projectNotes);

      // Simulate step transition
      setTimeout(() => setLoadingStep('generating'), 3000);

      // Call API
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data: AnalysisResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Analysis failed');
      }

      // Success
      setReport(data.data!.report);
      setFloorPlanAnalysis(data.data!.floorPlanAnalysis);
      setAppState('result');

    } catch (error) {
      console.error('Analysis error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
      setAppState('error');
    }
  }, [selectedFile, northDirection, projectNotes]);

  // Reset to input state
  const handleReset = useCallback(() => {
    setSelectedFile(null);
    setNorthDirection('up');
    setProjectNotes('');
    setReport('');
    setFloorPlanAnalysis(null);
    setAppState('input');
    setErrorMessage('');
  }, []);

  // Retry after error
  const handleRetry = useCallback(() => {
    setAppState('input');
    setErrorMessage('');
  }, []);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🏛️</span>
            <div className="logo-text">
              <h1>Vastu AI</h1>
              <p className="tagline">Intelligent Floor Plan Analysis</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Hero Section - Only show on input state */}
        {appState === 'input' && (
          <section className="hero animate-fadeIn">
            <h2 className="hero-title">
              Analyze Your Floor Plan with
              <span className="gradient-text"> Ancient Wisdom</span>
            </h2>
            <p className="hero-description">
              Upload your floor plan and receive a comprehensive Vastu Shastra analysis
              with personalized recommendations and practical remedies.
            </p>
          </section>
        )}

        {/* Input Form */}
        {appState === 'input' && (
          <form onSubmit={handleSubmit} className="analysis-form animate-fadeIn">
            <div className="form-grid">
              {/* Image Upload */}
              <div className="form-section">
                <ImageUpload
                  onImageSelect={setSelectedFile}
                  selectedFile={selectedFile}
                  disabled={false}
                />
              </div>

              {/* Direction & Notes */}
              <div className="form-section">
                <DirectionSelector
                  value={northDirection}
                  onChange={setNorthDirection}
                  disabled={false}
                />

                <div className="notes-input">
                  <label className="notes-label">
                    <span className="label-icon">📝</span>
                    Project Notes
                    <span className="label-optional">(optional)</span>
                  </label>
                  <textarea
                    value={projectNotes}
                    onChange={(e) => setProjectNotes(e.target.value)}
                    placeholder="Any specific concerns or details about your property? E.g., 'Planning to renovate kitchen', 'Experiencing health issues', 'Business not doing well'..."
                    className="notes-textarea"
                    rows={4}
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="form-actions">
              <button
                type="submit"
                className="submit-button"
                disabled={!selectedFile}
              >
                <span className="button-icon">✨</span>
                Generate Vastu Report
              </button>
            </div>
          </form>
        )}

        {/* Loading State */}
        {appState === 'loading' && (
          <div className="animate-fadeIn">
            <LoadingState step={loadingStep} />
          </div>
        )}

        {/* Error State */}
        {appState === 'error' && (
          <div className="error-container animate-fadeIn">
            <div className="error-icon">⚠️</div>
            <h3 className="error-title">Analysis Failed</h3>
            <p className="error-message">{errorMessage}</p>
            <button onClick={handleRetry} className="retry-button">
              Try Again
            </button>
          </div>
        )}

        {/* Result */}
        {appState === 'result' && (
          <div className="animate-fadeIn">
            <ReportDisplay
              report={report}
              floorPlanAnalysis={floorPlanAnalysis || undefined}
              onReset={handleReset}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>
          Built with traditional Vastu Shastra principles •
          <span className="footer-disclaimer"> For educational purposes only</span>
        </p>
      </footer>

      <style jsx>{`
        .app-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* Header */
        .app-header {
          background: var(--surface-primary);
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(10px);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          font-size: 32px;
        }

        .logo-text h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.5px;
        }

        .tagline {
          margin: 0;
          font-size: 12px;
          color: var(--text-muted);
          font-weight: 500;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          max-width: 1000px;
          margin: 0 auto;
          padding: 40px 24px;
          width: 100%;
        }

        /* Hero */
        .hero {
          text-align: center;
          margin-bottom: 48px;
        }

        .hero-title {
          font-size: clamp(28px, 5vw, 42px);
          font-weight: 800;
          color: var(--text-primary);
          margin: 0 0 16px 0;
          line-height: 1.2;
          letter-spacing: -1px;
        }

        .gradient-text {
          background: linear-gradient(135deg, var(--accent-primary), #f59e0b);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-description {
          font-size: 18px;
          color: var(--text-secondary);
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.7;
        }

        /* Form */
        .analysis-form {
          background: var(--surface-primary);
          border-radius: 24px;
          padding: 32px;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-lg), var(--shadow-glow);
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }

        .form-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* Notes Input */
        .notes-input {
          margin-top: 8px;
        }

        .notes-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
          font-size: 14px;
        }

        .label-icon {
          font-size: 18px;
        }

        .label-optional {
          font-weight: 400;
          color: var(--text-muted);
          font-size: 13px;
        }

        .notes-textarea {
          width: 100%;
          padding: 16px;
          background: var(--surface-secondary);
          border: 2px solid var(--border-color);
          border-radius: 12px;
          font-size: 15px;
          color: var(--text-primary);
          resize: vertical;
          min-height: 120px;
          font-family: inherit;
          transition: all 0.2s ease;
        }

        .notes-textarea::placeholder {
          color: var(--text-muted);
        }

        .notes-textarea:focus {
          outline: none;
          border-color: var(--accent-primary);
          background: var(--surface-primary);
        }

        /* Form Actions */
        .form-actions {
          margin-top: 32px;
          display: flex;
          justify-content: center;
        }

        .submit-button {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 16px 40px;
          background: linear-gradient(135deg, var(--accent-primary), #b45309);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(217, 119, 6, 0.3);
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 30px rgba(217, 119, 6, 0.4);
        }

        .submit-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .button-icon {
          font-size: 20px;
        }

        /* Error State */
        .error-container {
          text-align: center;
          padding: 60px 20px;
          background: var(--surface-primary);
          border-radius: 20px;
          border: 1px solid var(--border-color);
        }

        .error-icon {
          font-size: 64px;
          margin-bottom: 20px;
        }

        .error-title {
          font-size: 24px;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 12px 0;
        }

        .error-message {
          font-size: 16px;
          color: var(--text-secondary);
          margin: 0 0 24px 0;
          max-width: 400px;
          margin-left: auto;
          margin-right: auto;
        }

        .retry-button {
          padding: 14px 32px;
          background: var(--accent-primary);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .retry-button:hover {
          background: var(--accent-hover);
          transform: translateY(-1px);
        }

        /* Footer */
        .app-footer {
          text-align: center;
          padding: 24px;
          color: var(--text-muted);
          font-size: 13px;
          border-top: 1px solid var(--border-color);
          margin-top: auto;
        }

        .footer-disclaimer {
          color: var(--text-muted);
          opacity: 0.8;
        }
      `}</style>
    </div>
  );
}

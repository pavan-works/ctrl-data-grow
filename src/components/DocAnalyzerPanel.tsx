import { useRef, useState } from 'react';
import { FileText, Loader2, Sparkles, Upload, X } from 'lucide-react';

export interface DocAnalysisResult {
  summary: string;
  keyPoints: string[];
  extractedData: Array<{ label: string; value: string }>;
  answer: string;
  suggestedDomain: string;
  suggestedFormat: string;
  suggestedTitle: string;
}

interface DocAnalyzerPanelProps {
  onApplyToSession?: (data: DocAnalysisResult) => void;
  onClose?: () => void;
  compact?: boolean;
}

const ACCEPTED_EXT = '.pdf,.docx,.xlsx,.pptx';
const EXT_MIME_MAP: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

function resolveMime(file: File): string {
  if (file.type && Object.values(EXT_MIME_MAP).includes(file.type)) {
    return file.type;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return EXT_MIME_MAP[ext] || file.type;
}

export function DocAnalyzerPanel({ onApplyToSession, onClose, compact }: DocAnalyzerPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DocAnalysisResult | null>(null);

  const handleFileChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const picked = ev.target.files?.[0] || null;
    setError(null);
    setResult(null);
    if (!picked) {
      setFile(null);
      return;
    }
    const mime = resolveMime(picked);
    if (!Object.values(EXT_MIME_MAP).includes(mime)) {
      setFile(null);
      setError('Please upload a PDF (.pdf), Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) file.');
      return;
    }
    if (picked.size > 15 * 1024 * 1024) {
      setFile(null);
      setError('File must be 15 MB or smaller.');
      return;
    }
    setFile(picked);
  };

  const handleAnalyze = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!file) {
      setError('Choose a PDF, Word, Excel, or PowerPoint file first.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read the selected file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/analyze-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: resolveMime(file),
          data: dataUrl,
          question: question.trim(),
        }),
      });

      const payload = (await res.json()) as { ok?: boolean; result?: DocAnalysisResult; error?: string };
      if (!res.ok || !payload.ok || !payload.result) {
        setError(payload.error || 'Document analysis failed. Please try again.');
        return;
      }

      setResult(payload.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error while analyzing the file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`cdg-ai-panel${compact ? ' is-compact' : ''}`}>
      <div className="cdg-ai-panel__head">
        <div>
          <p className="eyebrow">Document &amp; Syllabus Analyzer</p>
          <h3>Extract session briefs from files</h3>
          <p className="cdg-ai-panel__sub">
            Upload a syllabus, agenda, brochure, or spreadsheet (<code>.pdf</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>) to summarize key points, pull structured facts, and answer grounded questions.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            className="cdg-icon-btn"
            onClick={onClose}
            aria-label="Close document analyzer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <form className="cdg-ai-form" onSubmit={handleAnalyze}>
        <label className="cdg-dropzone">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_EXT}
            onChange={handleFileChange}
            className="sr-only"
          />
          {file ? (
            <div className="cdg-dropzone__file">
              <FileText size={20} />
              <div>
                <strong>{file.name}</strong>
                <span>{(file.size / 1024).toFixed(1)} KB · Ready to analyze</span>
              </div>
            </div>
          ) : (
            <div className="cdg-dropzone__empty">
              <Upload size={20} />
              <span>Click to choose PDF, DOCX, XLSX, or PPTX (max 15 MB)</span>
            </div>
          )}
        </label>

        <div className="cdg-ai-row">
          <input
            type="text"
            className="cdg-hub-search"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Optional question grounded in the file (e.g., prerequisites or ideal batch size)"
            aria-label="Question about uploaded document"
          />
          <button type="submit" className="btn" disabled={loading || !file}>
            {loading ? (
              <>
                <Loader2 size={15} className="cdg-spin" />
                Analyzing
              </>
            ) : (
              <>
                <Sparkles size={15} />
                Analyze file
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="cdg-ai-alert" role="alert">
          <strong>Analysis unavailable:</strong> {error}
        </div>
      )}

      {result && (
        <div className="cdg-ai-results">
          <div className="cdg-ai-result-card">
            <span className="eyebrow">Summary</span>
            <p>{result.summary}</p>
          </div>

          {question.trim() && result.answer && (
            <div className="cdg-ai-result-card cdg-ai-result-card--accent">
              <span className="eyebrow">Grounded Answer</span>
              <p>{result.answer}</p>
            </div>
          )}

          <div className="cdg-ai-result-grid">
            <div className="cdg-ai-result-card">
              <span className="eyebrow">Key Points</span>
              <ul>
                {result.keyPoints.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="cdg-ai-result-card">
              <span className="eyebrow">Structured Data</span>
              <dl className="cdg-ai-dl">
                {result.extractedData.map((row) => (
                  <div key={`${row.label}-${row.value}`}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="cdg-ai-footer">
            <div>
              <strong>Suggested Track:</strong> {result.suggestedDomain}
              <br />
              <strong>Recommended Format:</strong> {result.suggestedFormat}
            </div>
            {onApplyToSession && (
              <button
                type="button"
                className="btn"
                onClick={() => onApplyToSession(result)}
              >
                Use in New Session
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

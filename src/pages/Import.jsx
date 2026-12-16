import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileJson, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { parseWrappedFile } from '../utils/jsonImport';
import demo from '../data/demo.json';
import loveDemo from '../data/love-demo.json';

export default function Import({ onImport, mode = 'friend' }) {
  const isLoveMode = mode === 'love';
  const example = isLoveMode ? loveDemo : demo;
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [wrapped, setWrapped] = useState(null);

  // Validate a selected or dropped file before making it available to the viewer.
  const handleFile = async (file) => {
    setStatus('loading');
    setError('');
    try {
      const data = await parseWrappedFile(file);
      setWrapped(data);
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  return (
    <main className={`import-page${isLoveMode ? ' love-import-page' : ''}`}>
      <button className="back-button" onClick={() => navigate('/')}>
        ← Home
      </button>
      <section className="import-card">
        <p className="eyebrow">{isLoveMode ? 'FriendWrap Love Mode' : 'FriendWrap Import'}</p>
        <h1>{isLoveMode ? 'Open your Love Wrapped.' : 'Open your year.'}</h1>
        <div
          className={`dropzone ${status}`}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFile(event.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click();
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            onChange={(event) => handleFile(event.target.files[0])}
          />
          {status === 'success' ? (
            <CheckCircle2 />
          ) : status === 'error' ? (
            <AlertCircle />
          ) : (
            <Upload />
          )}
          <h2>{status === 'success' ? 'Wrapped is ready' : 'Drop a JSON file here'}</h2>
          <p>
            {status === 'success'
              ? `${wrapped.metadata.recipient} • ${wrapped.metadata.year}`
              : 'Maximum 10 MB • JSON only'}
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={(event) => {
              event.stopPropagation();
              inputRef.current?.click();
            }}
          >
            <FileJson size={18} /> Browse files
          </button>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {status === 'success' && (
          <button
            className="primary-button full"
            onClick={() => {
              onImport(wrapped);
              navigate('/viewer');
            }}
          >
            Begin the Wrapped
          </button>
        )}
        <button
          className="text-button"
          onClick={() => {
            onImport(example);
            navigate('/viewer');
          }}
        >
          {isLoveMode ? 'Preview the Love Mode demo' : 'Or use the fictional demo'}
        </button>
      </section>
    </main>
  );
}

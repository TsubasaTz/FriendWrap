import { useNavigate } from 'react-router-dom';
import { Download, RefreshCcw, Share2, Home, Archive, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';
import demo from '../data/demo.json';
import {
  downloadSummaryCard,
  downloadSlideImages,
  downloadJson,
  shareSummaryCard,
} from '../utils/imageExport.jsx';

export default function Completion({ wrapped, onClear }) {
  const data = wrapped || demo;
  const navigate = useNavigate();
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');

  // Run each download/share action while exposing progress and failures in the UI.
  const run = async (label, action) => {
    setBusy(label);
    setMessage('');
    try {
      await action();
      setMessage(`${label} ready.`);
    } catch (error) {
      setMessage(error.message || 'Export could not be completed.');
    } finally {
      setBusy('');
    }
  };
  const exit = () => {
    onClear();
    navigate('/');
  };

  return (
    <main className="completion-page">
      <div className="completion-card">
        <p className="eyebrow">Friendship, beautifully wrapped</p>
        <h1>You made it.</h1>
        <p>
          Here’s to <strong>{data.metadata.recipient}</strong> and every story in{' '}
          {data.metadata.year}.
        </p>
        <div className="completion-actions">
          <button
            disabled={!!busy}
            onClick={() => run('Summary card', () => downloadSummaryCard(data))}
          >
            <ImageIcon />{' '}
            <span>
              <b>Summary card</b>
              <small>1080 × 1350 PNG</small>
            </span>
          </button>
          <button
            disabled={!!busy}
            onClick={() => run('Slide downloads', () => downloadSlideImages(data))}
          >
            <Download />{' '}
            <span>
              <b>Individual slides</b>
              <small>High-resolution PNG</small>
            </span>
          </button>
          <button
            disabled={!!busy}
            onClick={() => run('ZIP download', () => downloadSlideImages(data, true))}
          >
            <Archive />{' '}
            <span>
              <b>All slides in ZIP</b>
              <small>One tidy download</small>
            </span>
          </button>
          <button disabled={!!busy} onClick={() => run('Sharing', () => shareSummaryCard(data))}>
            <Share2 />{' '}
            <span>
              <b>Share summary</b>
              <small>Native share or fallback</small>
            </span>
          </button>
          <button disabled={!!busy} onClick={() => run('JSON download', () => downloadJson(data))}>
            <Download />{' '}
            <span>
              <b>Original JSON</b>
              <small>Not encrypted</small>
            </span>
          </button>
        </div>
        {busy && (
          <p className="export-status" role="status">
            Generating {busy}…
          </p>
        )}
        {message && (
          <p className="export-status" role="status">
            {message}
          </p>
        )}
        <div className="completion-links">
          <button onClick={() => navigate('/viewer')}>
            <RefreshCcw /> Replay
          </button>
          <button onClick={exit}>
            <Home /> Home
          </button>
        </div>
      </div>
    </main>
  );
}

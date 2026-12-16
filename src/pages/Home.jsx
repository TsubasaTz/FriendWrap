import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock, Play } from 'lucide-react';

export default function Home() {
  // The home toggle changes both the presentation and destinations by mode.
  const [mode, setMode] = useState('friendship');
  const isLoveMode = mode === 'love';

  return (
    <main className={`home-page${isLoveMode ? ' love-home' : ''}`}>
      <nav className="nav">
        <Link className="brand" to="/">
          Friend<span>Wrap</span>
        </Link>
        <div className="home-mode-switch" aria-label="Choose a Wrapped mode">
          <button
            type="button"
            className={`nav-button${isLoveMode ? ' selected' : ''}`}
            aria-pressed={isLoveMode}
            onClick={() => setMode(isLoveMode ? 'friendship' : 'love')}
          >
            {isLoveMode ? 'Friendship Mode' : 'Love Mode'}
          </button>
        </div>
      </nav>
      <section className="hero-home">
        <div className="hero-copy">
          <p className="eyebrow">
            {isLoveMode ? 'A year worth remembering together' : 'A year worth remembering'}
          </p>
          <h1>
            {isLoveMode ? (
              <>
                Every relationship
                <br />
                <em>has a beginning.</em>
              </>
            ) : (
              <>
                Every friendship
                <br />
                <em>has a story.</em>
              </>
            )}
          </h1>
          <p className="hero-lead">
            {isLoveMode
              ? 'Turn your favorite moments, little rituals, and love stories into a beautiful animated year-in-review.'
              : 'Turn your favorite moments, inside jokes, and friendship statistics into a beautiful animated year-in-review.'}
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to={isLoveMode ? '/love' : '/import'}>
              <Play size={18} /> {isLoveMode ? 'Open Your Love Wrapped' : 'Open Your Wrapped'}
            </Link>
            <Link className="secondary-button" to={isLoveMode ? '/love-demo' : '/viewer'}>
              {isLoveMode ? 'Try Love Demo' : 'Try Demo'} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="polaroid">
            <span>{isLoveMode ? 'OUR LOVE' : 'YOUR YEAR'}</span>
            <b>
              {isLoveMode ? (
                <>
                  LITTLE
                  <br />
                  MOMENTS
                </>
              ) : (
                <>
                  BEST
                  <br />
                  FRIENDS
                </>
              )}
            </b>
            <small>2026</small>
          </div>
          <div className="floating-pill pill-a">{isLoveMode ? '730 HUGS' : '24892'}</div>
          <div className="floating-pill pill-b">{isLoveMode ? 'LITTLE THINGS' : 'MEMORIES'}</div>
        </div>
      </section>
      <section className="privacy-strip">
        <Lock size={20} />
        <div>
          <strong>Personal files stay personal.</strong>
          <p>
            Your JSON and photographs are processed locally in this browser. Nothing is uploaded.
          </p>
        </div>
        <Link to="/studio">
          Create a Wrapped <ArrowRight size={17} />
        </Link>
      </section>
      <footer>
        <span>{isLoveMode ? 'FriendWrap Love Mode' : 'FriendWrap Viewer'}</span>
        <a href="https://github.com/TsubasaTz/FriendWrap" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </footer>
    </main>
  );
}

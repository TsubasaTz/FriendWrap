import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import demo from '../data/demo.json';
import SlideRenderer from '../components/slides/SlideRenderer';

export default function Viewer({ wrapped, onExit }) {
  const navigate = useNavigate();
  // Direct visits use the fictional Friendship demo until an import is provided.
  const data = wrapped || demo;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(!data.settings.autoplay);
  const [muted, setMuted] = useState(true);
  const [direction, setDirection] = useState(1);
  const touchStart = useRef(null);
  const slide = data.slides[index];

  const finish = () => navigate('/complete');
  const go = (next) => {
    if (next >= data.slides.length) return finish();
    if (next < 0) return;
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  };

  // Schedule the next slide only while autoplay is active.
  useEffect(() => {
    if (paused || !data.settings.autoplay) return undefined;
    const timer = setTimeout(() => go(index + 1), data.settings.slideDuration);
    return () => clearTimeout(timer);
  }, [index, paused, data.settings.autoplay, data.settings.slideDuration]);

  // Support keyboard navigation and Escape to leave the presentation.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowRight') go(index + 1);
      if (event.key === 'ArrowLeft') go(index - 1);
      if (event.key === 'Escape') exit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Celebrate award and outro slides when confetti is enabled.
  useEffect(() => {
    if (data.settings.enableConfetti && ['award', 'outro'].includes(slide.type)) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.7 },
        colors: [data.theme.primary, data.theme.secondary, data.theme.accent],
      });
    }
  }, [index]);

  const exit = () => {
    onExit();
    navigate('/');
  };
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      else await document.exitFullscreen?.();
    } catch {
      /* Fullscreen can be blocked by browser or embedding policy. */
    }
  };

  return (
    <main
      className="viewer"
      onTouchStart={(event) => {
        touchStart.current = event.changedTouches[0].clientX;
      }}
      onTouchEnd={(event) => {
        const delta = event.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(delta) > 50) go(index + (delta < 0 ? 1 : -1));
      }}
    >
      <button className="viewer-exit" onClick={exit} aria-label="Exit Wrapped">
        <X />
      </button>
      <div className="progress-bars" aria-label={`Slide ${index + 1} of ${data.slides.length}`}>
        {data.settings.showProgressBar &&
          data.slides.map((item, i) => (
            <button
              key={item.id}
              className={i <= index ? 'active' : ''}
              onClick={() => {
                setDirection(i > index ? 1 : -1);
                setIndex(i);
              }}
              aria-label={`Go to slide ${i + 1}`}
            >
              <span />
            </button>
          ))}
      </div>
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={slide.id}
          className="slide-stage"
          custom={direction}
          initial={{ opacity: 0, x: direction * 80 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -80 }}
          transition={{ duration: 0.45 }}
        >
          <SlideRenderer slide={slide} theme={data.theme} metadata={data.metadata} />
        </motion.div>
      </AnimatePresence>
      <div className="viewer-controls">
        <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
          <ChevronLeft />
        </button>
        {data.settings.autoplay && (
          <button
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
        <button
          onClick={() => setMuted((value) => !value)}
          aria-label={muted ? 'Unmute music' : 'Mute music'}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
        <button onClick={toggleFullscreen} aria-label="Toggle fullscreen">
          <Maximize2 />
        </button>
        <button
          onClick={() => go(index + 1)}
          aria-label={index === data.slides.length - 1 ? 'Finish Wrapped' : 'Next slide'}
        >
          <ChevronRight />
        </button>
      </div>
    </main>
  );
}

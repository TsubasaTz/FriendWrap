import { motion, useReducedMotion } from 'framer-motion';
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import { Award, MessageCircle, Sparkles, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getFontFamilyStack } from '../../utils/fontFamily';

function Counter({ value }) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? value : 0);
  useEffect(() => {
    if (reduceMotion) return setShown(value);
    let frame;
    const started = performance.now();
    const duration = 900;
    const tick = (now) => {
      const progress = Math.max(0, Math.min((now - started) / duration, 1));
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduceMotion]);
  return <>{shown.toLocaleString()}</>;
}

export default function SlideRenderer({ slide, theme, metadata, exportMode = false }) {
  const reduceMotion = useReducedMotion();
  const colors = { ...theme, ...slide.theme };
  // Shared slide styling keeps Viewer playback and Studio previews visually aligned.
  const style = {
    fontFamily: getFontFamilyStack(colors.fontFamily),
    '--slide-primary': colors.primary,
    '--slide-secondary': colors.secondary,
    '--slide-accent': colors.accent,
    '--slide-bg': colors.background,
    '--slide-text': colors.text,
  };
  const motionProps =
    reduceMotion || exportMode
      ? {}
      : {
          initial: { opacity: 0, y: 24, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: 0.55 },
        };

  // Render each schema-supported slide with the same component in every app view.
  let content;
  switch (slide.type) {
    case 'intro':
      content = (
        <>
          <span className="eyebrow">
            {metadata.year} • {metadata.creator ? `For ${metadata.recipient}` : 'FriendWrap'}
          </span>
          <h1>{slide.title}</h1>
          <p className="lead">{slide.subtitle}</p>
          <div className="orbit orbit-a" />
          <div className="orbit orbit-b" />
        </>
      );
      break;
    case 'statistic':
      content = (
        <>
          <div className="stat-icon">
            {slide.icon === 'message' ? <MessageCircle /> : <Sparkles />}
          </div>
          <p className="eyebrow">{slide.title}</p>
          <h1 className="stat-number">
            <Counter value={slide.value} />
          </h1>
          <p className="stat-unit">{slide.unit}</p>
          <p className="lead">{slide.description}</p>
        </>
      );
      break;
    case 'ranking':
      content = (
        <>
          <p className="eyebrow">The rankings</p>
          <h1>{slide.title}</h1>
          <div className="ranking-layout">
            {slide.chart && (
              <div className="mini-bars">
                {slide.items.map((item, i) => (
                  <motion.div
                    className="rank-row"
                    key={item.label}
                    initial={exportMode ? false : { x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <span>{i + 1}</span>
                    <b>{item.label}</b>
                    <strong>{item.value?.toLocaleString()}</strong>
                  </motion.div>
                ))}
              </div>
            )}
            <ol className="ranking-list">
              {slide.items.map((item, i) => (
                <li key={item.label}>
                  <b>{item.label}</b>
                  {item.value != null && <span>{item.value.toLocaleString()}</span>}
                </li>
              ))}
            </ol>
          </div>
        </>
      );
      break;
    case 'chart': {
      const chart =
        slide.chartType === 'pie' ? (
          <PieChart>
            <Pie
              data={slide.data}
              dataKey="value"
              nameKey="label"
              innerRadius="52%"
              outerRadius="82%"
              paddingAngle={3}
            >
              {slide.data.map((_, i) => (
                <Cell
                  key={i}
                  fill={[colors.primary, colors.secondary, colors.accent, '#64D8CB'][i % 4]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        ) : slide.chartType === 'line' ? (
          <LineChart data={slide.data}>
            <XAxis dataKey="label" stroke={colors.text} />
            <YAxis stroke={colors.text} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke={colors.accent} strokeWidth={5} />
          </LineChart>
        ) : (
          <BarChart data={slide.data}>
            <XAxis dataKey="label" stroke={colors.text} />
            <YAxis stroke={colors.text} />
            <Tooltip />
            <Bar dataKey="value" fill={colors.accent} radius={[12, 12, 0, 0]} />
          </BarChart>
        );
      content = (
        <>
          <p className="eyebrow">Friendship data</p>
          <h1>{slide.title}</h1>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              {chart}
            </ResponsiveContainer>
          </div>
          <p className="lead">{slide.description}</p>
        </>
      );
      break;
    }
    case 'memory':
      content = (
        <>
          <div className="memory-copy">
            <p className="eyebrow">{slide.date}</p>
            <h1>{slide.title}</h1>
            <p className="lead">{slide.caption}</p>
          </div>
          <div className="memory-grid">
            {slide.images.length ? (
              slide.images.map((image, i) => (
                <img key={i} src={image.src} alt={image.alt || slide.title} />
              ))
            ) : (
              <div className="memory-placeholder">
                <Sparkles />
                <span>Memory kept safely with you</span>
              </div>
            )}
          </div>
        </>
      );
      break;
    case 'quote':
      content = (
        <>
          <div className="quote-mark">“</div>
          <blockquote>{slide.quote}</blockquote>
          <p className="attribution">— {slide.attribution}</p>
          <p className="lead">{slide.description}</p>
        </>
      );
      break;
    case 'award':
      content = (
        <>
          <div className="award-burst">
            <Award />
          </div>
          <p className="eyebrow">Officially awarded</p>
          <h1>{slide.title}</h1>
          <p className="lead">{slide.description}</p>
          <Trophy className="trophy-bg" />
        </>
      );
      break;
    case 'personality':
      content = (
        <>
          <p className="eyebrow">Your friendship personality</p>
          <h1>{slide.title}</h1>
          <p className="lead">{slide.description}</p>
          <div className="trait-cloud">
            {slide.traits.map((trait, i) => (
              <motion.span
                key={trait}
                initial={exportMode ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.08 }}
              >
                {trait}
              </motion.span>
            ))}
          </div>
        </>
      );
      break;
    case 'timeline':
      content = (
        <>
          <p className="eyebrow">The story in chapters</p>
          <h1>{slide.title}</h1>
          <div className="timeline">
            {slide.events.map((event, i) => (
              <motion.article
                key={`${event.date}-${i}`}
                initial={exportMode ? false : { opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <time>{event.date}</time>
                <div>
                  <h3>{event.title}</h3>
                  <p>{event.description}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </>
      );
      break;
    case 'letter':
      content = (
        <>
          <div className="letter-card">
            <p className="eyebrow">{slide.title || 'A letter for you'}</p>
            <p className="letter-recipient">Dear {slide.recipient || metadata.recipient},</p>
            <p className="letter-message">{slide.message}</p>
            {slide.sender && <p className="letter-signature">— {slide.sender}</p>}
          </div>
        </>
      );
      break;
    case 'summary':
      content = (
        <>
          <p className="eyebrow">FriendWrap • {metadata.year}</p>
          <h1>{slide.title || `${metadata.recipient}'s highlights`}</h1>
          <div className="summary-grid">
            {slide.highlights.map((highlight, i) => (
              <article key={highlight}>
                <span>0{i + 1}</span>
                <strong>{highlight}</strong>
              </article>
            ))}
          </div>
          <div className="friendwrap-mark">FriendWrap</div>
        </>
      );
      break;
    case 'outro':
      content = (
        <>
          <p className="eyebrow">Cheers to another year with you</p>
          <h1>{slide.title}</h1>
          <p className="lead">{slide.message}</p>
          {slide.sender && <p className="letter-signature">With love, {slide.sender}</p>}
          <div className="confetti-dots" />
        </>
      );
      break;
    default:
      content = (
        <>
          <h1>Unsupported slide</h1>
          <p>This slide type could not be rendered.</p>
        </>
      );
  }

  return (
    <motion.section
      className={`slide slide-${slide.type}`}
      style={style}
      data-slide-id={slide.id}
      {...motionProps}
    >
      {content}
    </motion.section>
  );
}

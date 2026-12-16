import { useReducer, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileJson,
  Heart,
  Plus,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import SlideRenderer from '../components/slides/SlideRenderer';
import { wrappedSchema } from '../schemas/wrappedSchema';
import { parseWrappedFile } from '../utils/jsonImport';
import {
  cloneProject,
  createBlankProject,
  createDemoProject,
  memoryPhotoOptions,
  newSlide,
  slideLabels,
  slideTypes,
} from './model';
import './Studio.css';

// Keep a bounded edit history so the toolbar can undo and redo project changes.
function historyReducer(state, action) {
  if (action.type === 'open') return { past: [], present: action.project, future: [] };
  if (action.type === 'edit') {
    if (JSON.stringify(state.present) === JSON.stringify(action.project)) return state;
    return {
      past: [...state.past.slice(-79), state.present],
      present: action.project,
      future: [],
    };
  }
  if (action.type === 'undo' && state.past.length) {
    return {
      past: state.past.slice(0, -1),
      present: state.past[state.past.length - 1],
      future: [state.present, ...state.future],
    };
  }
  if (action.type === 'redo' && state.future.length) {
    return {
      past: [...state.past, state.present],
      present: state.future[0],
      future: state.future.slice(1),
    };
  }
  return state;
}

// Turn recipient names into safe, readable filenames for exported JSON.
function safeFilename(value) {
  return (
    String(value || 'friendwrap')
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase()
      .slice(0, 80) || 'friendwrap'
  );
}

// Own template selection, editing sessions, and navigation to or from the editor.
export default function Studio() {
  const [history, dispatch] = useReducer(historyReducer, { past: [], present: null, future: [] });
  const [mode, setMode] = useState('friendship');

  const openProject = (project, projectMode = mode) => {
    setMode(projectMode);
    dispatch({ type: 'open', project });
  };
  const returnHome = () => {
    if (
      history.past.length &&
      !window.confirm('Return to Studio home? Unsaved edits in this session will be discarded.')
    )
      return;
    dispatch({ type: 'open', project: null });
  };

  if (!history.present) {
    return <StudioHome mode={mode} onMode={setMode} onCreate={openProject} />;
  }

  return <StudioEditor mode={mode} history={history} dispatch={dispatch} onHome={returnHome} />;
}

// Create a blank/demo project or validate an existing JSON file before editing.
function StudioHome({ mode, onMode, onCreate }) {
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const importFile = async (file) => {
    setError('');
    try {
      const wrapped = await parseWrappedFile(file);
      onCreate(wrapped, mode);
    } catch (issue) {
      setError(issue.message);
    }
  };

  const modeTemplates =
    mode === 'love'
      ? [
          {
            id: 'blank',
            name: 'Start with a blank Love Wrapped',
            detail: 'Build your own from a clean first slide.',
          },
          {
            id: 'demo',
            name: 'Sweet & sentimental',
            detail: 'Edit the fictional Love Mode demo with 15 story slides.',
          },
        ]
      : [
          {
            id: 'blank',
            name: 'Start with a blank FriendWrap',
            detail: 'Build your own from a clean first slide.',
          },
          {
            id: 'demo',
            name: 'Friendship year in review',
            detail: 'Edit the fictional all-slides friendship demo.',
          },
        ];

  const create = (template) =>
    onCreate(template === 'demo' ? createDemoProject(mode) : createBlankProject(mode), mode);

  return (
    <main className="studio-home">
      <header className="studio-home-nav">
        <Link className="studio-brand" to="/">
          <span>
            <Sparkles size={18} />
          </span>
          FriendWrap <b>Studio</b>
        </Link>
        <Link className="studio-back-link" to="/">
          Back to Viewer home <ArrowLeft size={16} />
        </Link>
      </header>
      <section className="studio-welcome">
        <p className="studio-eyebrow">Create a year worth remembering</p>
        <h1>
          Your people.
          <br />
          <em>Your year.</em>
        </h1>
        <p>
          Make a personal, story-shaped recap. Choose a mode, start from a template, and export a
          JSON your Viewer can open.
        </p>
      </section>
      <section className="studio-mode-select" aria-label="Choose a Wrapped mode">
        <button
          className={mode === 'friendship' ? 'selected' : ''}
          onClick={() => onMode('friendship')}
        >
          <Users size={20} />
          <span>
            <b>Friendship Mode</b>
            <small>Friends, groups, and shared chaos</small>
          </span>
        </button>
        <button
          className={mode === 'love' ? 'selected love' : 'love'}
          onClick={() => onMode('love')}
        >
          <Heart size={20} />
          <span>
            <b>Love Mode</b>
            <small>Partners, little moments, big love</small>
          </span>
        </button>
      </section>
      <section className="studio-create-section">
        <div className="studio-section-heading">
          <div>
            <p className="studio-eyebrow">Choose your starting point</p>
            <h2>{mode === 'love' ? 'Create a Love Wrapped' : 'Create a FriendWrap'}</h2>
          </div>
        </div>
        <div className="studio-template-grid">
          {modeTemplates.map((template, index) => (
            <button
              className={`studio-template-card ${index === 0 ? 'featured' : ''}`}
              key={template.id}
              onClick={() => create(template.id)}
            >
              <span className={`studio-template-art ${mode}`}>
                <span>{mode === 'love' ? <Heart /> : <Sparkles />}</span>
              </span>
              <b>{template.name}</b>
              <small>{template.detail}</small>
              <span className="studio-card-action">
                Choose <ArrowRight size={15} />
              </span>
            </button>
          ))}
          <button
            className="studio-template-card import-card"
            onClick={() => fileRef.current?.click()}
          >
            <span className="studio-template-art import-art">
              <FileJson />
            </span>
            <b>Import existing Wrapped</b>
            <small>Open a compatible FriendWrap JSON file to edit or continue it.</small>
            <span className="studio-card-action">
              Browse JSON <Upload size={15} />
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) => importFile(event.target.files?.[0])}
          />
        </div>
        {error && (
          <p className="studio-error" role="alert">
            {error}
          </p>
        )}
      </section>
      <footer className="studio-privacy">
        <span>
          <Check size={16} /> Your data stays in this browser.
        </span>
        <span>Exported JSON is not encrypted and may contain private content.</span>
        <a href="https://github.com/TsubasaTz/FriendWrap-Studio" target="_blank" rel="noreferrer">
          GitHub <ArrowRight size={15} />
        </a>
      </footer>
    </main>
  );
}

// Manage slide selection, editing actions, validation, and export controls.
function StudioEditor({ mode, history, dispatch, onHome }) {
  const project = history.present;
  const [selectedId, setSelectedId] = useState(project.slides[0]?.id);
  const [panel, setPanel] = useState('slides');
  const [previewIndex, setPreviewIndex] = useState(null);
  const [errors, setErrors] = useState([]);
  const [exportMessage, setExportMessage] = useState('');
  const importRef = useRef(null);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const selectedIndex = project.slides.findIndex((slide) => slide.id === selectedId);
  const selected = project.slides[selectedIndex];
  const metadata = project.metadata;

  // Clone each edit before dispatch so prior snapshots remain available to undo.
  const edit = (updater) => {
    const next = cloneProject(project);
    updater(next);
    dispatch({ type: 'edit', project: next });
    setErrors([]);
    setExportMessage('');
  };
  const updateSlide = (key, value) =>
    edit((next) => {
      const slide = next.slides.find((item) => item.id === selectedId);
      slide[key] = value;
    });
  const addSlide = (type) => {
    const slide = newSlide(type, project.slides.length);
    edit((next) => next.slides.push(slide));
    setSelectedId(slide.id);
    setPanel('properties');
  };
  const duplicateSlide = () => {
    if (!selected || project.slides.length >= 30) return;
    const copy = cloneProject(selected);
    copy.id = `slide-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    copy.title = `${selected.title || slideLabels[selected.type]} Copy`;
    edit((next) => next.slides.splice(selectedIndex + 1, 0, copy));
    setSelectedId(copy.id);
  };
  const deleteSlide = () => {
    if (!selected || project.slides.length <= 1) return;
    const nextSlides = project.slides.filter((slide) => slide.id !== selectedId);
    edit((next) => {
      next.slides = nextSlides;
    });
    setSelectedId(nextSlides[Math.max(0, selectedIndex - 1)].id);
  };
  const moveSlide = (delta) => {
    const target = selectedIndex + delta;
    if (target < 0 || target >= project.slides.length) return;
    edit((next) => {
      next.slides = arrayMove(next.slides, selectedIndex, target);
    });
  };
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    edit((next) => {
      const from = next.slides.findIndex((slide) => slide.id === active.id);
      const to = next.slides.findIndex((slide) => slide.id === over.id);
      next.slides = arrayMove(next.slides, from, to);
    });
  };
  const importJson = async (file) => {
    try {
      if (
        history.past.length &&
        !window.confirm('Replace your current Wrapped with this imported file?')
      )
        return;
      const wrapped = await parseWrappedFile(file);
      onOpenImport(wrapped);
    } catch (issue) {
      setExportMessage(issue.message);
    }
  };
  const onOpenImport = (wrapped) => {
    dispatch({ type: 'open', project: wrapped });
    setSelectedId(wrapped.slides[0]?.id);
    setErrors([]);
  };
  const exportJson = () => {
    const result = wrappedSchema.safeParse(project);
    if (!result.success) {
      const validationErrors = result.error.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      }));
      setErrors(validationErrors);
      const slideIssue = validationErrors.find((issue) => issue.path[0] === 'slides');
      if (slideIssue) {
        const slide = project.slides[Number(slideIssue.path[1])];
        if (slide) {
          setSelectedId(slide.id);
          setPanel('properties');
        }
      }
      return;
    }
    const filename = `${safeFilename(metadata.recipient)}-${mode === 'love' ? 'love' : 'friendwrap'}-${metadata.year}.json`;
    const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setErrors([]);
    setExportMessage(
      `Exported ${filename}. Send the file to your recipient; they can open it in FriendWrap Viewer. JSON files are not encrypted.`,
    );
  };

  return (
    <main className="studio-editor">
      <header className="studio-toolbar">
        <button className="studio-toolbar-brand" title="Return to Studio home" onClick={onHome}>
          <ArrowLeft size={17} />
          <Sparkles size={17} />
          <b>Studio</b>
        </button>
        <input
          aria-label="Project title"
          className="studio-title-input"
          value={metadata.title}
          onChange={(event) =>
            edit((next) => {
              next.metadata.title = event.target.value;
            })
          }
        />
        <span className={`studio-mode-badge ${mode}`}>
          {mode === 'love' ? <Heart size={13} /> : <Users size={13} />}
          {mode === 'love' ? 'Love Mode' : 'Friendship'}
        </span>
        <div className="studio-toolbar-actions">
          <button
            title="Undo"
            aria-label="Undo"
            disabled={!history.past.length}
            onClick={() => dispatch({ type: 'undo' })}
          >
            <Undo2 />
          </button>
          <button
            title="Redo"
            aria-label="Redo"
            disabled={!history.future.length}
            onClick={() => dispatch({ type: 'redo' })}
          >
            <Redo2 />
          </button>
          <button className="studio-toolbar-text" onClick={() => setPreviewIndex(selectedIndex)}>
            <Eye size={16} /> Preview
          </button>
          <button className="studio-export-button" onClick={exportJson}>
            <Download size={16} /> Export JSON
          </button>
        </div>
      </header>
      <nav className="studio-mobile-tabs" aria-label="Editor panels">
        {['slides', 'preview', 'properties'].map((item) => (
          <button
            key={item}
            className={panel === item ? 'active' : ''}
            onClick={() => setPanel(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      {exportMessage && (
        <div className="studio-export-message" role="status">
          {exportMessage}
          <button onClick={() => setExportMessage('')} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}
      <div className={`studio-workspace panel-${panel}`}>
        <aside className="studio-slide-sidebar">
          <div className="studio-panel-header">
            <h2>
              Slides <span>{project.slides.length}</span>
            </h2>
            <button
              className="studio-icon-button"
              title="Add slide"
              onClick={() => addSlide('intro')}
            >
              <Plus size={17} />
            </button>
          </div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext
              items={project.slides.map((slide) => slide.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="studio-slide-list">
                {project.slides.map((slide, index) => (
                  <SortableSlide
                    key={slide.id}
                    slide={slide}
                    index={index}
                    selected={slide.id === selectedId}
                    onSelect={() => setSelectedId(slide.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <div className="studio-slide-order">
            <button
              title="Move slide up"
              disabled={selectedIndex <= 0}
              onClick={() => moveSlide(-1)}
            >
              <ArrowUp size={15} />
            </button>
            <button
              title="Move slide down"
              disabled={selectedIndex >= project.slides.length - 1}
              onClick={() => moveSlide(1)}
            >
              <ArrowDown size={15} />
            </button>
            <button
              title="Duplicate slide"
              disabled={!selected || project.slides.length >= 30}
              onClick={duplicateSlide}
            >
              <Plus size={15} /> Duplicate
            </button>
            <button
              title="Delete slide"
              disabled={!selected || project.slides.length <= 1}
              onClick={deleteSlide}
            >
              <Trash2 size={15} />
            </button>
          </div>
          <div className="studio-add-slides">
            <h3>Add a slide</h3>
            <div>
              {slideTypes.map((type) => (
                <button key={type} onClick={() => addSlide(type)}>
                  {slideLabels[type]}
                </button>
              ))}
            </div>
          </div>
          <button className="studio-import-inline" onClick={() => importRef.current?.click()}>
            <FileJson size={15} /> Import JSON
          </button>
          <input
            ref={importRef}
            hidden
            type="file"
            accept=".json,application/json"
            onChange={(event) => importJson(event.target.files?.[0])}
          />
        </aside>
        <section className="studio-canvas">
          <div className="studio-canvas-toolbar">
            <span>
              {Math.max(0, selectedIndex + 1)} / {project.slides.length}
            </span>
          </div>
          {selected && <SlidePreview slide={selected} project={project} />}
          <div className="studio-preview-hint">
            Preview uses the same slide renderer as FriendWrap Viewer.
          </div>
        </section>
        <aside className="studio-properties">
          <div className="studio-panel-header">
            <h2>Properties</h2>
            {selected && <span className="studio-type-pill">{slideLabels[selected.type]}</span>}
          </div>
          {selected && (
            <PropertiesPanel
              project={project}
              slide={selected}
              mode={mode}
              errors={errors}
              onSlide={updateSlide}
              onEdit={edit}
            />
          )}
        </aside>
      </div>
      {previewIndex !== null && (
        <FullPreview
          project={project}
          index={Math.max(0, Math.min(previewIndex, project.slides.length - 1))}
          onIndex={setPreviewIndex}
          onClose={() => setPreviewIndex(null)}
        />
      )}
    </main>
  );
}

// A draggable row in the editor's slide list.
function SortableSlide({ slide, index, selected, onSelect }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: slide.id,
  });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`studio-slide-row ${selected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
    >
      <button
        className="studio-drag-handle"
        {...attributes}
        {...listeners}
        aria-label={`Reorder slide ${index + 1}`}
        title="Drag to reorder"
      >
        <span>⠿</span>
      </button>
      <button className="studio-slide-select" onClick={onSelect}>
        <span className="studio-slide-number">{String(index + 1).padStart(2, '0')}</span>
        <span className="studio-slide-thumb">{slideLabels[slide.type]?.slice(0, 1)}</span>
        <span className="studio-slide-copy">
          <b>{slide.title || slideLabels[slide.type]}</b>
          <small>{slideLabels[slide.type]}</small>
        </span>
      </button>
    </div>
  );
}

// Reuse the production slide renderer for an accurate editor preview.
function SlidePreview({ slide, project }) {
  return (
    <div className="studio-preview-frame">
      <div className="slide-stage">
        <SlideRenderer slide={slide} theme={project.theme} metadata={project.metadata} />
      </div>
    </div>
  );
}

// Present the current Wrapped in a navigable, full-screen preview.
function FullPreview({ project, index, onIndex, onClose }) {
  const slide = project.slides[index];
  const next = (direction) =>
    onIndex(Math.max(0, Math.min(project.slides.length - 1, index + direction)));
  return (
    <div
      className="studio-preview-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Wrapped preview"
    >
      <header>
        <span>{project.metadata.title}</span>
        <button onClick={onClose} aria-label="Close preview">
          <X />
        </button>
      </header>
      <div className="studio-full-slide">
        <button onClick={() => next(-1)} disabled={index === 0} aria-label="Previous slide">
          <ChevronLeft />
        </button>
        <div className="studio-preview-frame full">
          <div className="slide-stage">
            <SlideRenderer slide={slide} theme={project.theme} metadata={project.metadata} />
          </div>
        </div>
        <button
          onClick={() => next(1)}
          disabled={index === project.slides.length - 1}
          aria-label="Next slide"
        >
          <ChevronRight />
        </button>
      </div>
      <div className="studio-full-progress">
        {project.slides.map((item, i) => (
          <button
            key={item.id}
            className={i === index ? 'active' : ''}
            onClick={() => onIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// Show fields relevant to the selected slide and its project-wide settings.
function PropertiesPanel({ project, slide, mode, errors, onSlide, onEdit }) {
  const themeOverride = Boolean(slide.theme);
  const slideErrors = errors.filter(
    (issue) =>
      issue.path[0] === 'slides' &&
      Number(issue.path[1]) === project.slides.findIndex((item) => item.id === slide.id),
  );
  const setSlideTheme = (key, value) =>
    onEdit((next) => {
      const target = next.slides.find((item) => item.id === slide.id);
      target.theme = { ...(target.theme || {}), [key]: value };
    });
  const field = (label, key, options = {}) => (
    <label className="studio-field" key={key}>
      <span>{label}</span>
      {options.multiline ? (
        <textarea
          maxLength={options.maxLength}
          value={slide[key] ?? ''}
          onChange={(event) => onSlide(key, event.target.value)}
        />
      ) : (
        <input
          type={options.type || 'text'}
          min={options.min}
          max={options.max}
          maxLength={options.maxLength}
          value={slide[key] ?? ''}
          onChange={(event) =>
            onSlide(
              key,
              options.type === 'number' ? Number(event.target.value) : event.target.value,
            )
          }
        />
      )}
    </label>
  );

  return (
    <div className="studio-properties-content">
      <section className="studio-property-section">
        <h3>Slide content</h3>
        {slide.type !== 'letter' && slide.type !== 'summary'
          ? field('Slide title', 'title', { maxLength: 160 })
          : field('Slide title (optional)', 'title', { maxLength: 160 })}
        {slide.type === 'intro' &&
          field('Subtitle', 'subtitle', { multiline: true, maxLength: 300 })}
        {slide.type === 'statistic' && (
          <>
            {field('Value', 'value', { type: 'number' })}
            {field('Unit', 'unit', { maxLength: 40 })}
            {field('Description', 'description', { multiline: true, maxLength: 400 })}
            <label className="studio-field">
              <span>Icon</span>
              <select
                value={slide.icon || 'sparkles'}
                onChange={(event) => onSlide('icon', event.target.value)}
              >
                <option value="sparkles">Sparkles</option>
                <option value="message">Message</option>
              </select>
            </label>
          </>
        )}
        {slide.type === 'ranking' && <RankingEditor slide={slide} onEdit={onEdit} />}
        {slide.type === 'chart' && (
          <>
            <label className="studio-field">
              <span>Chart type</span>
              <select
                value={slide.chartType}
                onChange={(event) => onSlide('chartType', event.target.value)}
              >
                <option value="bar">Bar</option>
                <option value="line">Line</option>
                <option value="pie">Pie</option>
              </select>
            </label>
            <ChartEditor slide={slide} onEdit={onEdit} />
            {field('Description', 'description', { multiline: true, maxLength: 400 })}
          </>
        )}
        {slide.type === 'memory' && (
          <>
            {field('Caption', 'caption', { multiline: true, maxLength: 400 })}
            {field('Date', 'date', { maxLength: 40 })}
            <MemoryPhotoPicker slide={slide} onChange={(images) => onSlide('images', images)} />
          </>
        )}
        {slide.type === 'quote' && (
          <>
            {field('Quote', 'quote', { multiline: true, maxLength: 500 })}
            {field('Attribution', 'attribution', { maxLength: 160 })}
            {field('Description', 'description', { multiline: true, maxLength: 400 })}
          </>
        )}
        {slide.type === 'award' && (
          <>
            {field('Description', 'description', { multiline: true, maxLength: 400 })}
            {field('Icon', 'icon', { maxLength: 40 })}
          </>
        )}
        {slide.type === 'personality' && (
          <>
            {field('Description', 'description', { multiline: true, maxLength: 400 })}
            <StringListEditor
              label="Traits"
              items={slide.traits}
              onChange={(items) => onSlide('traits', items)}
              maxItems={8}
            />
          </>
        )}
        {slide.type === 'timeline' && (
          <TimelineEditor events={slide.events} onChange={(events) => onSlide('events', events)} />
        )}
        {slide.type === 'letter' && (
          <>
            {field('Message', 'message', { multiline: true, maxLength: 2500 })}
            {field('Recipient', 'recipient', { maxLength: 160 })}
            {field('Sender', 'sender', { maxLength: 160 })}
          </>
        )}
        {slide.type === 'summary' && (
          <StringListEditor
            label="Highlights"
            items={slide.highlights}
            onChange={(items) => onSlide('highlights', items)}
            maxItems={12}
          />
        )}
        {slide.type === 'outro' && (
          <>
            {field('Message', 'message', { multiline: true, maxLength: 400 })}
            {field('Sender', 'sender', { maxLength: 160 })}
          </>
        )}
        {slideErrors.map((issue, index) => (
          <p className="studio-field-error" role="alert" key={index}>
            {issue.path.slice(2).join('.') || 'Slide'}: {issue.message}
          </p>
        ))}
      </section>
      <section className="studio-property-section">
        <h3>Slide theme</h3>
        <label className="studio-check">
          <input
            type="checkbox"
            checked={themeOverride}
            onChange={(event) => {
              const enabled = event.target.checked;
              if (!enabled)
                onEdit((next) => {
                  delete next.slides.find((item) => item.id === slide.id).theme;
                });
              else
                onEdit((next) => {
                  next.slides.find((item) => item.id === slide.id).theme = {};
                });
            }}
          />{' '}
          Customize this slide
        </label>
        {themeOverride && (
          <ThemeFields theme={{ ...project.theme, ...slide.theme }} onChange={setSlideTheme} />
        )}
      </section>
      <section className="studio-property-section">
        <h3>Wrapped details</h3>
        <ProjectFields project={project} mode={mode} onEdit={onEdit} />
      </section>
      <section className="studio-property-section">
        <h3>Playback</h3>
        <label className="studio-check">
          <input
            type="checkbox"
            checked={project.settings.autoplay}
            onChange={(event) =>
              onEdit((next) => {
                next.settings.autoplay = event.target.checked;
              })
            }
          />{' '}
          Autoplay
        </label>
        <label className="studio-check">
          <input
            type="checkbox"
            checked={project.settings.showProgressBar}
            onChange={(event) =>
              onEdit((next) => {
                next.settings.showProgressBar = event.target.checked;
              })
            }
          />{' '}
          Show progress bar
        </label>
        <label className="studio-check">
          <input
            type="checkbox"
            checked={project.settings.enableConfetti}
            onChange={(event) =>
              onEdit((next) => {
                next.settings.enableConfetti = event.target.checked;
              })
            }
          />{' '}
          Enable confetti
        </label>
        <label className="studio-field">
          <span>Slide duration (ms)</span>
          <input
            type="number"
            min="2000"
            max="30000"
            step="500"
            value={project.settings.slideDuration}
            onChange={(event) =>
              onEdit((next) => {
                next.settings.slideDuration = Number(event.target.value);
              })
            }
          />
        </label>
      </section>
      {errors.some((issue) => issue.path[0] !== 'slides') && (
        <section className="studio-property-section">
          {errors
            .filter((issue) => issue.path[0] !== 'slides')
            .map((issue, index) => (
              <p className="studio-field-error" role="alert" key={index}>
                {issue.path.join('.')}: {issue.message}
              </p>
            ))}
        </section>
      )}
    </div>
  );
}

// Offer self-contained image choices while retaining imported images by default.
function MemoryPhotoPicker({ slide, onChange }) {
  const selectedSrc = slide.images?.[0]?.src;
  return (
    <fieldset className="studio-memory-picker">
      <legend>Memory photo</legend>
      <div className="studio-memory-options">
        {memoryPhotoOptions.map((option) => (
          <label
            className={`studio-memory-option ${selectedSrc === option.src ? 'selected' : ''}`}
            key={option.id}
          >
            <input
              type="radio"
              name={`memory-photo-${slide.id}`}
              value={option.id}
              checked={selectedSrc === option.src}
              onChange={() => onChange([{ src: option.src, alt: option.alt }])}
            />
            <img src={option.src} alt="" />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      <p className="studio-note">
        Choose an illustration. It will be embedded in the exported JSON.
      </p>
    </fieldset>
  );
}

// Edit Wrapped metadata and global theme settings.
function ProjectFields({ project, onEdit }) {
  const update = (key, value) =>
    onEdit((next) => {
      next.metadata[key] = value;
    });
  return (
    <>
      <label className="studio-field">
        <span>Recipient</span>
        <input
          maxLength={160}
          value={project.metadata.recipient}
          onChange={(event) => update('recipient', event.target.value)}
        />
      </label>
      <label className="studio-field">
        <span>Creator</span>
        <input
          maxLength={160}
          value={project.metadata.creator || ''}
          onChange={(event) => update('creator', event.target.value)}
        />
      </label>
      <label className="studio-field">
        <span>Year</span>
        <input
          type="number"
          min="1900"
          max="2100"
          value={project.metadata.year}
          onChange={(event) => update('year', Number(event.target.value))}
        />
      </label>
      <label className="studio-field">
        <span>Wrapped title</span>
        <input
          maxLength={200}
          value={project.metadata.title}
          onChange={(event) => update('title', event.target.value)}
        />
      </label>
      <label className="studio-field">
        <span>Description</span>
        <textarea
          maxLength={400}
          value={project.metadata.description || ''}
          onChange={(event) => update('description', event.target.value)}
        />
      </label>
      <ThemeFields
        theme={project.theme}
        onChange={(key, value) =>
          onEdit((next) => {
            next.theme[key] = value;
          })
        }
      />
    </>
  );
}

// Share theme controls between project settings and slide-level overrides.
function ThemeFields({ theme, onChange }) {
  const ratio = contrastRatio(theme.text, theme.background);
  return (
    <>
      <div className="studio-theme-colors">
        {[
          ['primary', 'Primary'],
          ['secondary', 'Secondary'],
          ['accent', 'Accent'],
          ['background', 'Background'],
          ['text', 'Text'],
        ].map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type="color"
              value={theme[key]}
              onChange={(event) => onChange(key, event.target.value)}
            />
          </label>
        ))}
      </div>
      <label className="studio-field">
        <span>Font family</span>
        <select
          value={theme.fontFamily}
          onChange={(event) => onChange('fontFamily', event.target.value)}
        >
          <option>Poppins</option>
          <option>Trebuchet MS</option>
          <option>Arial</option>
          <option>Georgia</option>
        </select>
      </label>
      <label className="studio-field">
        <span>Animation style</span>
        <select
          value={theme.animationStyle}
          onChange={(event) => onChange('animationStyle', event.target.value)}
        >
          <option value="energetic">Energetic</option>
          <option value="gentle">Gentle</option>
          <option value="playful">Playful</option>
        </select>
      </label>
      {ratio < 4.5 && (
        <p className="studio-contrast-warning">
          Text and background have low contrast. Choose colors that are easier to read.
        </p>
      )}
    </>
  );
}

// Edit the ordered labels and values used by ranking slides.
function RankingEditor({ slide, onEdit }) {
  const items = slide.items || [];
  const update = (index, key, value) =>
    onEdit((next) => {
      next.slides.find((item) => item.id === slide.id).items[index][key] = value;
    });
  const move = (index, delta) =>
    onEdit((next) => {
      const list = next.slides.find((item) => item.id === slide.id).items;
      list.splice(index + delta, 0, list.splice(index, 1)[0]);
    });
  return (
    <div className="studio-list-field">
      <div className="studio-list-heading">
        <span>Ranked items</span>
        <button
          onClick={() =>
            onEdit((next) =>
              next.slides
                .find((item) => item.id === slide.id)
                .items.push({ label: 'New item', value: 0 }),
            )
          }
        >
          <Plus size={14} /> Add
        </button>
      </div>
      {items.map((item, index) => (
        <div className="studio-ranking-row" key={`${slide.id}-${index}`}>
          <input
            aria-label={`Ranked item ${index + 1}`}
            value={item.label}
            onChange={(event) => update(index, 'label', event.target.value)}
          />
          <input
            aria-label={`Value for ranked item ${index + 1}`}
            type="number"
            value={item.value ?? ''}
            onChange={(event) =>
              update(
                index,
                'value',
                event.target.value === '' ? undefined : Number(event.target.value),
              )
            }
          />
          <div>
            <button title="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
              <ArrowUp size={13} />
            </button>
            <button
              title="Move down"
              disabled={index === items.length - 1}
              onClick={() => move(index, 1)}
            >
              <ArrowDown size={13} />
            </button>
            <button
              title="Remove item"
              onClick={() =>
                onEdit((next) =>
                  next.slides.find((item) => item.id === slide.id).items.splice(index, 1),
                )
              }
            >
              <X size={13} />
            </button>
          </div>
        </div>
      ))}
      <label className="studio-check">
        <input
          type="checkbox"
          checked={Boolean(slide.chart)}
          onChange={(event) =>
            onEdit((next) => {
              next.slides.find((item) => item.id === slide.id).chart = event.target.checked;
            })
          }
        />{' '}
        Show ranking bars
      </label>
    </div>
  );
}

// Edit chart labels and values without changing the slide's chart type.
function ChartEditor({ slide, onEdit }) {
  const rows = slide.data || [];
  const setRows = (rowsNext) =>
    onEdit((next) => {
      next.slides.find((item) => item.id === slide.id).data = rowsNext;
    });
  return (
    <div className="studio-list-field">
      <div className="studio-list-heading">
        <span>Chart data</span>
        <button onClick={() => setRows([...rows, { label: 'New label', value: 0 }])}>
          <Plus size={14} /> Add
        </button>
      </div>
      {rows.map((row, index) => (
        <div className="studio-chart-row" key={`${slide.id}-${index}`}>
          <input
            aria-label={`Chart label ${index + 1}`}
            value={row.label}
            onChange={(event) => {
              const next = [...rows];
              next[index] = { ...row, label: event.target.value };
              setRows(next);
            }}
          />
          <input
            aria-label={`Chart value ${index + 1}`}
            type="number"
            value={row.value}
            onChange={(event) => {
              const next = [...rows];
              next[index] = { ...row, value: Number(event.target.value) };
              setRows(next);
            }}
          />
          <button
            title="Remove chart row"
            disabled={rows.length <= 1}
            onClick={() => setRows(rows.filter((_, itemIndex) => itemIndex !== index))}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

// Manage bounded lists such as personality traits and summary highlights.
function StringListEditor({ label, items = [], onChange, maxItems }) {
  return (
    <div className="studio-list-field">
      <div className="studio-list-heading">
        <span>{label}</span>
        <button
          disabled={items.length >= maxItems}
          onClick={() => onChange([...items, 'New item'])}
        >
          <Plus size={14} /> Add
        </button>
      </div>
      {items.map((item, index) => (
        <div className="studio-string-row" key={`${label}-${index}`}>
          <input
            aria-label={`${label} ${index + 1}`}
            value={item}
            onChange={(event) => {
              const next = [...items];
              next[index] = event.target.value;
              onChange(next);
            }}
          />
          <button
            title={`Remove ${label.toLowerCase()}`}
            disabled={items.length <= 1}
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

// Edit the dated events displayed on a timeline slide.
function TimelineEditor({ events = [], onChange }) {
  const update = (index, key, value) => {
    const next = [...events];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  };
  return (
    <div className="studio-list-field">
      <div className="studio-list-heading">
        <span>Timeline events</span>
        <button
          disabled={events.length >= 20}
          onClick={() =>
            onChange([...events, { date: 'JAN', title: 'New event', description: '' }])
          }
        >
          <Plus size={14} /> Add
        </button>
      </div>
      {events.map((event, index) => (
        <div className="studio-event-editor" key={`${event.date}-${index}`}>
          <input
            aria-label={`Event date ${index + 1}`}
            value={event.date}
            onChange={(e) => update(index, 'date', e.target.value)}
          />
          <input
            aria-label={`Event title ${index + 1}`}
            value={event.title}
            onChange={(e) => update(index, 'title', e.target.value)}
          />
          <textarea
            aria-label={`Event description ${index + 1}`}
            value={event.description || ''}
            onChange={(e) => update(index, 'description', e.target.value)}
          />
          <button
            title="Remove event"
            disabled={events.length <= 1}
            onClick={() => onChange(events.filter((_, eventIndex) => eventIndex !== index))}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

// Calculate text/background contrast so the editor can flag hard-to-read colors.
function contrastRatio(foreground, background) {
  const luminance = (color) => {
    const channels = [1, 3, 5]
      .map((index) => parseInt(color.slice(index, index + 2), 16) / 255)
      .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const high = Math.max(luminance(foreground), luminance(background));
  const low = Math.min(luminance(foreground), luminance(background));
  return (high + 0.05) / (low + 0.05);
}

import friendshipDemo from '../data/demo.json';
import loveDemo from '../data/love-demo.json';

// Embedded illustrations keep new Memory slides self-contained and offline-safe.
export const memoryPhotoOptions = [
  {
    id: 'heart',
    label: 'Heart',
    alt: 'A heart illustration',
    svg: '<rect width="800" height="800" fill="#FFC2DB"/><circle cx="400" cy="400" r="290" fill="#FFF8EE"/><path d="M400 590 190 390C55 255 245 75 400 230 555 75 745 255 610 390Z" fill="#D94F83"/>',
  },
  {
    id: 'smiling-face',
    label: 'Smiling face',
    alt: 'A smiling face illustration',
    svg: '<rect width="800" height="800" fill="#FF79B8"/><circle cx="400" cy="400" r="285" fill="#FFE082"/><circle cx="300" cy="345" r="28" fill="#24134D"/><circle cx="500" cy="345" r="28" fill="#24134D"/><path d="M255 455Q400 610 545 455" fill="none" stroke="#24134D" stroke-width="32" stroke-linecap="round"/>',
  },
  {
    id: 'camera',
    label: 'Camera',
    alt: 'A camera illustration',
    svg: '<rect width="800" height="800" fill="#FFE082"/><rect x="135" y="255" width="530" height="365" rx="60" fill="#24134D"/><path d="M265 255l45-75h180l45 75" fill="#A855F7"/><circle cx="400" cy="435" r="132" fill="#FFC2DB"/><circle cx="400" cy="435" r="88" fill="#D94F83"/><circle cx="580" cy="325" r="24" fill="#FF79B8"/>',
  },
  {
    id: 'picture-frame',
    label: 'Picture frame',
    alt: 'A framed landscape illustration',
    svg: '<rect width="800" height="800" fill="#FFC2DB"/><rect x="115" y="115" width="570" height="570" rx="34" fill="#24134D"/><rect x="165" y="165" width="470" height="470" rx="12" fill="#FF79B8"/><circle cx="505" cy="300" r="76" fill="#FFE082"/><path d="M165 545 325 360l105 125 82-90 123 143v97H165Z" fill="#A855F7"/><path d="M165 545 325 430l105 125 82-90 123 143v27H165Z" fill="#D94F83"/>',
  },
].map(({ svg, ...option }) => ({
  ...option,
  src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">${svg}</svg>`)}`,
}));

export const slideTypes = [
  'intro',
  'statistic',
  'ranking',
  'chart',
  'memory',
  'quote',
  'award',
  'personality',
  'timeline',
  'letter',
  'summary',
  'outro',
];

export const slideLabels = {
  intro: 'Introduction',
  statistic: 'Statistic',
  ranking: 'Ranking',
  chart: 'Chart',
  memory: 'Memory',
  quote: 'Quote',
  award: 'Award',
  personality: 'Personality',
  timeline: 'Timeline',
  letter: 'Letter',
  summary: 'Summary',
  outro: 'Outro',
};

// Templates and editor history use JSON-safe copies of these project objects.
const clone = (value) => JSON.parse(JSON.stringify(value));

// Create schema-compatible defaults whenever the editor adds a slide.
export function newSlide(type, index = 0) {
  const id = `slide-${Date.now()}-${index}-${Math.random().toString(16).slice(2, 8)}`;
  const slide = { id, type, title: slideLabels[type] };
  switch (type) {
    case 'intro':
      return { ...slide, subtitle: 'A year worth remembering.' };
    case 'statistic':
      return { ...slide, value: 0, unit: 'moments', description: '' };
    case 'ranking':
      return { ...slide, items: [{ label: 'Top moment', value: 1 }], chart: true };
    case 'chart':
      return { ...slide, chartType: 'bar', data: [{ label: 'First', value: 0 }], description: '' };
    case 'memory':
      return {
        ...slide,
        caption: '',
        date: '',
        images: [{ src: memoryPhotoOptions[0].src, alt: memoryPhotoOptions[0].alt }],
      };
    case 'quote':
      return { ...slide, quote: 'A favorite line goes here.', attribution: '', description: '' };
    case 'award':
      return {
        ...slide,
        description: 'A little recognition for a memorable moment.',
        icon: 'trophy',
      };
    case 'personality':
      return { ...slide, description: 'A personality worth celebrating.', traits: ['Thoughtful'] };
    case 'timeline':
      return { ...slide, events: [{ date: 'JAN', title: 'A new chapter', description: '' }] };
    case 'letter':
      return { ...slide, message: 'Write a note to someone special.', recipient: '', sender: '' };
    case 'summary':
      return { ...slide, highlights: ['A favorite moment'] };
    case 'outro':
      return { ...slide, message: "Here's to the next chapter.", sender: '' };
    default:
      return { ...slide, type: 'intro', subtitle: '' };
  }
}

export function createBlankProject(mode = 'friendship') {
  const love = mode === 'love';
  const year = new Date().getFullYear();
  return {
    version: 1,
    metadata: {
      recipient: love ? 'My Love' : 'My Friend',
      creator: '',
      year,
      title: love ? `Our ${year} Love Wrapped` : `Our ${year} FriendWrap`,
      description: love
        ? 'A year full of little things and big love.'
        : 'A year worth remembering.',
    },
    theme: love
      ? {
          primary: '#D94F83',
          secondary: '#FFC2DB',
          accent: '#FFE082',
          background: '#24134D',
          text: '#FFFFFF',
          fontFamily: 'Trebuchet MS',
          animationStyle: 'gentle',
        }
      : {
          primary: '#A855F7',
          secondary: '#FFC2DB',
          accent: '#FF79B8',
          background: '#24134D',
          text: '#FFFFFF',
          fontFamily: 'Trebuchet MS',
          animationStyle: 'energetic',
        },
    settings: { autoplay: false, slideDuration: 6000, showProgressBar: true, enableConfetti: true },
    slides: [newSlide('intro')],
  };
}

// Load the matching fictional template without sharing mutable demo data.
export function createDemoProject(mode = 'friendship') {
  return clone(mode === 'love' ? loveDemo : friendshipDemo);
}

export function cloneProject(project) {
  return clone(project);
}

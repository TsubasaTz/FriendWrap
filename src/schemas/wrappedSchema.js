import { z } from 'zod';

const text = (max = 300) => z.string().trim().min(1).max(max);
const optionalText = (max = 300) => z.string().trim().max(max).optional();
const themeOverride = z
  .object({
    primary: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    secondary: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    accent: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    background: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    text: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    fontFamily: optionalText(80),
    animationStyle: z.enum(['energetic', 'gentle', 'playful']).optional(),
  })
  .optional();

const base = z.object({
  id: text(100),
  theme: themeOverride,
});

// Each variant validates the content required by one supported slide type.
const slideSchemas = [
  base.extend({ type: z.literal('intro'), title: text(160), subtitle: optionalText(300) }),
  base.extend({
    type: z.literal('statistic'),
    title: text(160),
    value: z.number().finite(),
    unit: optionalText(40),
    description: optionalText(400),
    icon: optionalText(40),
  }),
  base.extend({
    type: z.literal('ranking'),
    title: text(160),
    items: z
      .array(z.object({ label: text(80), value: z.number().finite().optional() }))
      .min(1)
      .max(20),
    chart: z.boolean().optional(),
    description: optionalText(400),
  }),
  base.extend({
    type: z.literal('chart'),
    title: text(160),
    chartType: z.enum(['bar', 'line', 'pie']),
    data: z
      .array(z.object({ label: text(80), value: z.number().finite() }))
      .min(1)
      .max(30),
    description: optionalText(400),
  }),
  base.extend({
    type: z.literal('memory'),
    title: text(160),
    caption: optionalText(400),
    date: optionalText(40),
    images: z
      .array(
        z.object({
          src: z.string().startsWith('data:image/').max(6000000),
          alt: optionalText(160),
        }),
      )
      .min(1)
      .max(6),
  }),
  base.extend({
    type: z.literal('quote'),
    quote: text(500),
    attribution: optionalText(160),
    description: optionalText(400),
  }),
  base.extend({
    type: z.literal('award'),
    title: text(160),
    description: text(400),
    icon: optionalText(40),
  }),
  base.extend({
    type: z.literal('personality'),
    title: text(160),
    description: text(400),
    traits: z.array(text(40)).min(1).max(8),
    icon: optionalText(40),
  }),
  base.extend({
    type: z.literal('timeline'),
    title: text(160),
    events: z
      .array(z.object({ date: text(40), title: text(160), description: optionalText(400) }))
      .min(1)
      .max(20),
  }),
  base.extend({
    type: z.literal('letter'),
    title: optionalText(160),
    message: text(2500),
    recipient: optionalText(160),
    sender: optionalText(160),
  }),
  base.extend({
    type: z.literal('summary'),
    title: optionalText(160),
    highlights: z.array(text(160)).min(1).max(12),
    excludeSensitive: z.boolean().optional(),
  }),
  base.extend({
    type: z.literal('outro'),
    title: text(160),
    message: optionalText(400),
    sender: optionalText(160),
  }),
];

// Validate the full document shape and its cross-slide ID uniqueness.
export const wrappedSchema = z.object({
  version: z.literal(1, { message: 'Unsupported FriendWrap schema version.' }),
  metadata: z.object({
    recipient: text(160),
    creator: optionalText(160),
    year: z.number().int().min(1900).max(2100),
    title: text(200),
    description: optionalText(400),
  }),
  theme: z.object({
    primary: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .default('#A855F7'),
    secondary: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .default('#FFC2DB'),
    accent: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .default('#FF79B8'),
    background: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .default('#24134D'),
    text: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .default('#FFFFFF'),
    fontFamily: z.enum(['Poppins', 'Arial', 'Georgia', 'Trebuchet MS']).default('Poppins'),
    animationStyle: z.enum(['energetic', 'gentle', 'playful']).default('energetic'),
  }),
  settings: z
    .object({
      autoplay: z.boolean().default(false),
      slideDuration: z.number().int().min(2000).max(30000).default(6000),
      showProgressBar: z.boolean().default(true),
      enableConfetti: z.boolean().default(true),
    })
    .default({}),
  slides: z
    .array(z.discriminatedUnion('type', slideSchemas))
    .min(1)
    .max(30)
    .superRefine((slides, ctx) => {
      const ids = new Set();
      slides.forEach((slide, index) => {
        if (ids.has(slide.id))
          ctx.addIssue({
            code: 'custom',
            message: `Duplicate slide ID: ${slide.id}`,
            path: [index, 'id'],
          });
        ids.add(slide.id);
      });
    }),
});

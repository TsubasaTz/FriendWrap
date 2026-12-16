# FriendWrap JSON Format

FriendWrap uses a versioned, client-validated JSON document. The current version is `1`.

## Top level

| Field      | Description                                                              |
| ---------- | ------------------------------------------------------------------------ |
| `version`  | Must be `1`.                                                             |
| `metadata` | Recipient, creator, year, title, and optional description.               |
| `theme`    | Primary, secondary, accent, background, text, font, and animation style. |
| `settings` | Autoplay, duration, progress bar, and confetti preferences.              |
| `slides`   | One to thirty slide objects with unique `id` values.                     |

## Slide types

- `intro`: `title`, optional `subtitle`
- `statistic`: `title`, numeric `value`, optional `unit`, `description`, and `icon`
- `ranking`: `title`, ordered `items` with `label` and optional `value`, optional `chart`
- `chart`: `title`, `chartType` (`bar`, `line`, or `pie`), and labeled numeric `data`
- `memory`: `title`, optional `caption` and `date`, and one to six embedded data-URI images
- `quote`: `quote`, optional `attribution` and `description`
- `award`: `title` and `description`
- `personality`: `title`, `description`, and personality `traits`
- `timeline`: `title` and dated `events`
- `letter`: optional `title`, `message`, recipient, and sender
- `summary`: optional `title` and `highlights`
- `outro`: `title`, optional `message` and `sender`

Every slide supports an optional `theme` object overriding `primary`, `secondary`, `accent`, `background`, `text`, `fontFamily`, or `animationStyle`.

## Privacy

JSON files and embedded photographs remain in browser memory and are never uploaded. Images must use embedded `data:image/*` URLs; remote image URLs are rejected. Exported JSON is not encrypted.

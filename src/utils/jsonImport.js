import { wrappedSchema } from '../schemas/wrappedSchema';

// Reject malformed or oversized files before they enter the editor or viewer.
export async function parseWrappedFile(file) {
  if (!file) throw new Error('Choose a JSON file to continue.');
  if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json')
    throw new Error('Please select a .json file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('JSON files must be smaller than 10 MB.');

  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error('This file contains invalid JSON.');
  }

  const result = wrappedSchema.safeParse(data);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new Error(issue?.message || 'This file does not match the FriendWrap format.');
  }
  return result.data;
}

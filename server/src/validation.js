export const STATUSES = ['Open', 'In progress', 'Blocked', 'Done'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

export function validateRequest(input, { partial = false } = {}) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { errors: { body: 'Request body must be a JSON object.' }, value: {} };
  }
  const allowed = ['title', 'description', 'status', 'priority', 'owner', 'dueDate'];
  for (const key of Object.keys(input ?? {})) {
    if (!allowed.includes(key)) errors[key] = 'This field is not supported.';
  }
  const value = {};
  for (const key of allowed) {
    if (input?.[key] === undefined) continue;
    value[key] = typeof input[key] === 'string' ? input[key].trim() : input[key];
  }
  if (!partial || value.title !== undefined) {
    if (typeof value.title !== 'string' || value.title.length < 3 || value.title.length > 90) {
      errors.title = 'Title must be between 3 and 90 characters.';
    }
  }
  if (value.description !== undefined && (typeof value.description !== 'string' || value.description.length > 500)) {
    errors.description = 'Description must be 500 characters or fewer.';
  }
  if (value.status !== undefined && !STATUSES.includes(value.status)) errors.status = 'Choose a valid status.';
  if (value.priority !== undefined && !PRIORITIES.includes(value.priority)) errors.priority = 'Choose a valid priority.';
  if (value.owner !== undefined && (typeof value.owner !== 'string' || value.owner.length > 40)) errors.owner = 'Owner must be 40 characters or fewer.';
  if (value.dueDate !== undefined && value.dueDate !== '') {
    const date = new Date(value.dueDate);
    if (Number.isNaN(date.valueOf())) errors.dueDate = 'Enter a valid due date.';
    else value.dueDate = date;
  } else if (value.dueDate === '') value.dueDate = null;
  return { errors, value };
}

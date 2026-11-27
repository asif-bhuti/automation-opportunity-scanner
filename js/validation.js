/**
 * Input validation for assessment answers (supports single and multi-select questions).
 */

import { QUESTIONS, getQuestionByKey } from './data/questions.js';

export function validateField(key, value) {
  const q = getQuestionByKey(key);
  if (!q) return { valid: false, error: `Unknown field: ${key}` };

  const isEmpty =
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0);

  if (q.required && isEmpty) {
    return { valid: false, error: `${q.label} is required` };
  }

  if (isEmpty) {
    return { valid: true };
  }

  const allowed = (q.options || []).map((o) => o.value);

  if (q.type === 'single') {
    if (!allowed.includes(value)) {
      return { valid: false, error: `Invalid option for ${q.label}` };
    }
  } else if (q.type === 'multi') {
    const items = Array.isArray(value) ? value : [value];
    if (!items.every((v) => allowed.includes(v))) {
      return { valid: false, error: `Invalid option for ${q.label}` };
    }
  }

  return { valid: true };
}

export function validateFields(answers, keys) {
  const errors = {};
  let ok = true;
  for (const key of keys) {
    const result = validateField(key, answers[key]);
    if (!result.valid) {
      ok = false;
      errors[key] = result.error;
    }
  }
  return { valid: ok, errors };
}

export function applicableQuestions(answers = {}) {
  return QUESTIONS.filter((q) => {
    if (!q.industries) return true;
    return q.industries.includes(answers.industry || 'general');
  });
}

export function validateAll(answers) {
  const keys = applicableQuestions(answers || {})
    .filter((q) => q.required)
    .map((q) => q.key);
  return validateFields(answers || {}, keys);
}

export function validateStep(step, answers) {
  const keys = applicableQuestions(answers || {})
    .filter((q) => q.step === step)
    .map((q) => q.key);
  return validateFields(answers || {}, keys);
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCurrency,
  formatDate,
  formatDay,
  formatDuration,
  formatTime,
  personName,
  titleCase,
} from './format.js';

test('formatCurrency displays whole Rwandan francs', () => {
  const formatted = formatCurrency(45000);
  assert.match(formatted, /RWF/);
  assert.match(formatted, /45,000/);
  assert.doesNotMatch(formatted, /\.\d{2}/);
});

test('formatDuration switches from minutes to hours', () => {
  assert.equal(formatDuration(45), '45 min');
  assert.equal(formatDuration(60), '1 hr');
  assert.equal(formatDuration(90), '1 hr 30 min');
});

test('formatDay maps numeric weekdays and falls back safely', () => {
  assert.equal(formatDay(0), 'Sunday');
  assert.equal(formatDay(6), 'Saturday');
  assert.equal(formatDay(12), 'Day');
});

test('formatTime trims MySQL TIME values', () => {
  assert.equal(formatTime('09:30:00'), '09:30');
  assert.equal(formatTime(null), '—');
});

test('formatDate falls back to the raw date string', () => {
  assert.match(formatDate('2026-12-01'), /2026/);
  assert.equal(formatDate('not-a-date'), 'not-a-date');
});

test('titleCase and personName produce display values', () => {
  assert.equal(titleCase('pending'), 'Pending');
  assert.equal(titleCase(''), '');
  assert.equal(personName('Amina', 'Diallo'), 'Amina Diallo');
  assert.equal(personName(null, null, 'Professional'), 'Professional');
});

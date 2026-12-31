const $ = (s) => document.querySelector(s);
const icons = {
  home: 'M3 4a1 1 0 0 1 1-1h6v7H3z M14 3h6a1 1 0 0 1 1 1v6h-7z M3 14h7v7H4a1 1 0 0 1-1-1z M14 14h7v6a1 1 0 0 1-1 1h-6z',
  projects: 'M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18',
  agenda:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M7 3v4m10-4v4M3 11h18m-13 5h2m4 0h2',
  people:
    'M16 21v-1.7A4.3 4.3 0 0 0 11.7 15H7.3A4.3 4.3 0 0 0 3 19.3V21m10-13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 5a3.5 3.5 0 0 1 0 6.7m5 9.3v-1.7a4 4 0 0 0-3-4',
  money: 'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15V8M21 12h-5a2 2 0 1 0 0 4h5z',
  crew: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M7 18a5 5 0 0 1 10 0',
  plus: 'M12 5v14M5 12h14',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16.2 16.2 21 21',
  x: 'm6 6 12 12M6 18 18 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  go: 'M6 18 18 6M6 6h12v12',
  pause: 'M9 6v12M15 6v12',
  play: 'M7 5l11 7-11 7z',
  next: 'm9 5 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  tick: 'm5 12 4 4L19 6',
  pencil: 'm15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  pin: 'M19 10q0 4-7 11Q5 14 5 10a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  cam: 'M5 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm11 4 5-3v10l-5-3',
  focus: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  alert: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6m0 3v.1',
  check: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  review: 'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 3V6a2 2 0 0 1 2-2zM8 9h8m-8 4h5',
  more: 'M5 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M21 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  rupee: 'M6 5h12M6 9h12M7 5h3a4 4 0 0 1 0 8H7l8 7',
};
export function icon(name, cl = '') {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" class="ic ${cl}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
export const logo = `<svg aria-hidden="true" viewBox="0 0 42 42"><rect width="42" height="42" rx="12" fill="#d9fa68"/><path fill="#222031" d="M7 31 13 11h6l6.5 10.8L29 11h6l-6 20h-6L16.3 20 13 31z"/></svg>`;

/** cobe, fetched when the first globe is on the page. A module of its own so a test can replace it. */
export const loadCobe = () => import('cobe').then((module) => module.default);

import editions from './editions.json';

const host = document.documentElement.dataset.edition ?? location.hostname.split('.')[0];
export const edition = editions.find(item => item.host === host) ?? editions[0];
export const guide = `/blog/${edition.slug}`;

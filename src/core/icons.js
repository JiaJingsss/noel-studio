
'use strict';
const ASSETS=JSON.parse(document.getElementById('media').textContent);
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const paths={
help:'<circle cx="12" cy="12" r="9.2"/><path d="M9 9a3 3 0 0 1 6 .2c0 2.4-3 2.6-3 4.4M12 17h.01"/>',
undo:'<path d="m8.5 4.7-5 5 5 5M4 9.7h10a6.3 6.3 0 0 1 6.3 6.3v2.5"/>',
redo:'<path d="m15.5 4.7 5 5-5 5M20 9.7H10A6.3 6.3 0 0 0 3.7 16v2.5"/>',
eye:'<path d="M1.5 12C6 2.5 18 2.5 22.5 12 18 21.5 6 21.5 1.5 12Z"/><circle cx="12" cy="12" r="3.6"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M3.5 14v4a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-4"/>',
upload:'<path d="M12 16V3m-5 5 5-5 5 5M3.5 14v4a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-4"/>',
cover:'<rect x="4.5" y="2.5" width="15" height="19" rx="2"/><path d="m12 7 1.3 3.7L17 12l-3.7 1.3L12 17l-1.3-3.7L7 12l3.7-1.3Z" stroke-width="1.35"/>',
book:'<path d="M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
layers:'<path d="m2.4 7.8 9.1-5q.6-.3 1.1 0l9 5-9.1 4.9q-.5.3-1 0ZM2.4 12l9.1 4.9q.6.3 1.1 0l9-4.9M2.4 16.3l9.1 4.9q.6.3 1.1 0l9-4.9"/>',
type:'<path stroke-width="2" d="M3 8V4h13v4M9.5 4v16M6.5 20h6M14.5 11h7v2M18 11v9M16 20h4"/>',
star:'<path d="m10 3 2.7 5.9 6.2.7-4.6 4.6 1.2 6.2L10 17.3l-5.6 3.1 1.2-6.2L1 9.6l6.3-.7ZM19 2v5m-2.5-2.5h5M20 15.5V20m-2.2-2.2h4.5"/>',
image:'<rect x="2.8" y="3.3" width="18.4" height="17.4" rx="2.6"/><circle cx="8.3" cy="8.7" r="1.65"/><path d="m3.4 17.4 4.4-4.2a1.7 1.7 0 0 1 2.3 0l1.6 1.6 4.5-4.6a1.6 1.6 0 0 1 2.2 0l2.7 2.7"/>',
frame:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><rect x="6.5" y="6.5" width="11" height="11" rx=".8"/>',
snow:'<g stroke-width="1.5"><path id="a" d="M12 1.7v20.6M9 3.4l3 3 3-3M9 20.6l3-3 3 3"/><path d="M3 6.8 21 17.2M3 10.3l4.1-1.1L6.1 5M17.9 19l-1-4.2 4.1-1.1M21 6.8 3 17.2M21 10.3l-4.1-1.1L17.9 5M6.1 19l1-4.2L3 13.7"/></g>',
sparkle:'<path d="M10 4q1.4 7.7 8 8.5Q11.3 14 10 21q-1.4-7-8-8.5Q8.7 11.7 10 4ZM18.5 2v6m-3-3h6M20 16v4m-2-2h4"/>',
wand:'<path d="m3 18 12-12 3 3L6 21ZM12 9l3 3M7 2v4M5 4h4m10 9v6m-3-3h6M19 2v3m-1.5-1.5h3"/>',
check:'<path d="m5 12 4.5 4.5L19 7"/>',
flip:'<path d="M4 8h16l-4-4M20 16H4l4 4"/>',
reset:'<path d="M4 4v6h6M4 10a8.2 8.2 0 1 1 1.4 6.8"/>',
turn:'<path d="M20 4v6h-6m6 0A8.2 8.2 0 1 0 18 17"/>',
trash:'<path d="M3 6h18M9 6V3h6v3M5.6 6l1 14.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8l1-14.2M10 10v7m4-7v7"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14v3"/>',
pen:'<path d="M17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1 1-5ZM15 5l4 4"/>',
arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
long:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 12h14"/>',
expand:'<path d="M5 11V5h6m2 14h6v-6M5 5l14 14"/>'
};
function icon(n){return `<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">${paths[n]}</svg>`}


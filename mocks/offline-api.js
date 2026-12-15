localStorage.removeItem("cachedJSONDatacs");

import { clubs } from "./clubs.js";
import "./google-maps-adapter.js";
// Local Form Factory mock API. Google Maps is the only external exception.
const originalFetch = window.fetch.bind(window);
const offlineRoot = new URL('.', document.currentScript.src);


function localUrl(value, asset = false) {
    if (!value) return value;
    const u = new URL(value);
    const path = u.pathname.replace(/^\/+|\/+$/g, '');
    return new URL(asset ? `assets/${u.host}/${path}` :
        `${u.host}/${path ? path + '/' : ''}index.html`, offlineRoot).href;
}
function localClub(club) {
    return {...club, image: localUrl(club.image, true),
        link: localUrl(club.link), timetable: localUrl(club.timetable)};
}
window.get = async function(url) {
    console.log('GET:', url);
    const u = new URL(url, window.OFFLINE_ORIGIN || location.href);
    if (u.pathname.endsWith('json-club.php')) {
        if (u.searchParams.has('clubid')) {
            const id = u.searchParams.get('clubid');
            const club = clubs.find(c => String(c.ID) === id);
            return {ID: id, type: [], slug: '', ...(club ? localClub(club) : {})};
        }
        return clubs.map(localClub);
    }
    throw Error('Unmocked GET: ' + u.pathname);
};
window.post = async function(url, body) {
    console.log('POST:', url);
    const b = body instanceof FormData || body instanceof URLSearchParams ? body : new URLSearchParams(body);
    if (b.has('getdate')) return '<option value="2027-01-15">15. 1. 2027</option>';
    if (b.has('gettime')) return '<option value="10:00">10:00</option>';
    return 'true';
};
window.fetch = async function(input, options = {}) {
    const url = input instanceof Request ? input.url : String(input);
    const target = new URL(url, document.baseURI);
    const method = (options.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    if (target.protocol === 'https:' && /(^|\.)(googleapis\.com|gstatic\.com|google\.com)$/.test(target.hostname)) {
        return originalFetch(input, options);
    }
    const body = options.body ?? (input instanceof Request && method !== 'GET' && method !== 'HEAD' ? await input.clone().text() : undefined);
    const data = method === 'GET' ? await window.get(url) : await window.post(url, body);
    return new Response(typeof data === 'string' ? data : JSON.stringify(data), {
        status: 200, headers: {'Content-Type': typeof data === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8'}
    });
};
document.addEventListener('submit',e=>{e.preventDefault();},true);
function blockedNavigation(event) {
    const link = event.target.closest('a[data-original-href]');
    if (!link) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const url = link.dataset.originalHref;
    console.warn('[OFFLINE] Unresolved navigation:', url);
    alert('[OFFLINE] Unresolved navigation:\n' + url);
}
document.addEventListener('click', blockedNavigation, true);
document.addEventListener('auxclick', blockedNavigation, true);

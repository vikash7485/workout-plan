// FitCoach service worker: lets the app open from the home screen and work offline in the gym.
// Bump VERSION whenever files change so phones pick up the update.
const VERSION = 'fitcoach-v1';
const CORE = ['./', './index.html', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon.png'];
const PHOTOS = [
  './images/Barbell_Bench_Press_-_Medium_Grip/0.jpg', './images/Barbell_Bench_Press_-_Medium_Grip/1.jpg',
  './images/Barbell_Curl/0.jpg', './images/Barbell_Curl/1.jpg',
  './images/Barbell_Deadlift/0.jpg', './images/Barbell_Deadlift/1.jpg',
  './images/Barbell_Squat/0.jpg', './images/Barbell_Squat/1.jpg',
  './images/Bent_Over_Barbell_Row/0.jpg', './images/Bent_Over_Barbell_Row/1.jpg',
  './images/Cable_Crossover/0.jpg', './images/Cable_Crossover/1.jpg',
  './images/Crunches/0.jpg', './images/Crunches/1.jpg',
  './images/Dips_-_Chest_Version/0.jpg', './images/Dips_-_Chest_Version/1.jpg',
  './images/Dumbbell_Flyes/0.jpg', './images/Dumbbell_Flyes/1.jpg',
  './images/Dumbbell_Lunges/0.jpg', './images/Dumbbell_Lunges/1.jpg',
  './images/Dumbbell_Shrug/0.jpg', './images/Dumbbell_Shrug/1.jpg',
  './images/Face_Pull/0.jpg', './images/Face_Pull/1.jpg',
  './images/Farmers_Walk/0.jpg', './images/Farmers_Walk/1.jpg',
  './images/Hammer_Curls/0.jpg', './images/Hammer_Curls/1.jpg',
  './images/Hanging_Leg_Raise/0.jpg', './images/Hanging_Leg_Raise/1.jpg',
  './images/Incline_Dumbbell_Press/0.jpg', './images/Incline_Dumbbell_Press/1.jpg',
  './images/Leg_Extensions/0.jpg', './images/Leg_Extensions/1.jpg',
  './images/Leg_Press/0.jpg', './images/Leg_Press/1.jpg',
  './images/Lying_Leg_Curls/0.jpg', './images/Lying_Leg_Curls/1.jpg',
  './images/One-Arm_Dumbbell_Row/0.jpg', './images/One-Arm_Dumbbell_Row/1.jpg',
  './images/Plank/0.jpg', './images/Plank/1.jpg',
  './images/Pullups/0.jpg', './images/Pullups/1.jpg',
  './images/Romanian_Deadlift/0.jpg', './images/Romanian_Deadlift/1.jpg',
  './images/Seated_Cable_Rows/0.jpg', './images/Seated_Cable_Rows/1.jpg',
  './images/Side_Lateral_Raise/0.jpg', './images/Side_Lateral_Raise/1.jpg',
  './images/Standing_Calf_Raises/0.jpg', './images/Standing_Calf_Raises/1.jpg',
  './images/Standing_Dumbbell_Triceps_Extension/0.jpg', './images/Standing_Dumbbell_Triceps_Extension/1.jpg',
  './images/Standing_Military_Press/0.jpg', './images/Standing_Military_Press/1.jpg',
  './images/Triceps_Pushdown_-_Rope_Attachment/0.jpg', './images/Triceps_Pushdown_-_Rope_Attachment/1.jpg',
  './images/Wide-Grip_Lat_Pulldown/0.jpg', './images/Wide-Grip_Lat_Pulldown/1.jpg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(CORE);
    await Promise.allSettled(PHOTOS.map(u => c.add(u)));   // a missing photo must not break install
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // page: try network first (to get updates), fall back to the saved copy when offline
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // photos, icons: saved copy first, network if missing
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return r;
  })));
});

// Public service URL only. Never place database credentials here.
// Leave deployed URL blank until a separately hosted, read-only service is ready.
window.PLATEABLE_REVIEWS_URL = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? 'http://127.0.0.1:4001'
  : '';

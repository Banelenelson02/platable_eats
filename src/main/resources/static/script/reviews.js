// Independent Axios-powered reviews UI. The existing Fetch-based menu and checkout stay unchanged.
const section = document.getElementById('reviews');
const configuredUrl = window.PLATEABLE_REVIEWS_URL;

if (section && configuredUrl) {
  section.hidden = false;
  document.getElementById('reviews-footer-link').hidden = false;
  const form = document.getElementById('reviews-form');
  const list = document.getElementById('reviews-list');
  const summary = document.getElementById('reviews-summary');
  const status = document.getElementById('reviews-status');
  const writeNote = document.getElementById('reviews-write-note');
  const submitStatus = document.getElementById('reviews-submit-status');
  const submit = document.getElementById('reviews-submit');
  const retry = document.getElementById('reviews-retry');
  let client;
  let loading = false;

  async function getClient() {
    if (!client) {
      // Trust only the service URL configured by the site owner.
      const base = new URL(configuredUrl);
      const { default: axios } = await import(new URL('/vendor/axios.min.js', base).href);
      client = axios.create({ baseURL: new URL('/api/', base).href, timeout: 5000 });
    }
    return client;
  }

  function renderReviews(data) {
    list.replaceChildren();
    const { count, average } = data.summary;
    summary.textContent = count === 0
      ? 'No demo reviews yet'
      : Number(average).toFixed(1) + ' / 5 · ' + count + ' demo review' + (count === 1 ? '' : 's');
    for (const review of data.reviews) {
      const card = document.createElement('article');
      card.className = 'reviews__card';
      const name = document.createElement('h4');
      name.textContent = review.displayName;
      const stars = document.createElement('div');
      stars.className = 'reviews__stars';
      stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating) + ' (' + review.rating + '/5)';
      const comment = document.createElement('p');
      // textContent deliberately avoids interpreting user-controlled HTML.
      comment.textContent = review.comment;
      const time = document.createElement('time');
      time.dateTime = review.createdAt;
      time.textContent = new Date(review.createdAt).toLocaleDateString('en-ZA');
      card.append(name, stars, comment, time);
      list.append(card);
    }
    form.hidden = data.allowWrites !== true;
    writeNote.textContent = data.allowWrites ? 'Choose a rating and share fictional feedback.' : 'This hosted demo is read-only.';
  }

  async function loadReviews() {
    if (loading) return;
    loading = true;
    form.hidden = true;
    retry.hidden = true;
    status.textContent = 'Loading reviews…';
    try {
      const api = await getClient();
      const response = await api.get('reviews');
      renderReviews(response.data);
      status.textContent = '';
    } catch {
      status.textContent = 'Reviews are temporarily unavailable. Please reload or try again.';
      writeNote.textContent = 'Review submissions are unavailable.';
      retry.hidden = false;
    } finally {
      loading = false;
    }
  }

  retry.addEventListener('click', loadReviews);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const fields = new FormData(form);
    submit.disabled = true;
    submitStatus.textContent = 'Submitting…';
    try {
      const api = await getClient();
      await api.post('reviews', {
        displayName: String(fields.get('displayName')).trim(),
        rating: Number(fields.get('rating')),
        comment: String(fields.get('comment')).trim(),
      });
      form.reset();
      submitStatus.textContent = 'Demo review submitted. Thank you!';
      await loadReviews();
    } catch (error) {
      submitStatus.textContent = error?.response?.status === 400
        ? 'Please enter a valid fictional name, rating and comment.'
        : 'Could not confirm submission. Reload reviews before trying again.';
    } finally {
      submit.disabled = false;
    }
  });

  // Load only when the section is close to the viewport, avoiding checkout startup traffic.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        void loadReviews();
      }
    }, { rootMargin: '200px' });
    observer.observe(section);
  } else {
    void loadReviews();
  }
}

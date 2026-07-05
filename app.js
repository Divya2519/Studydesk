const starterNotes = [
  {
    id: 'math-revision',
    title: 'Math Revision',
    subject: 'Algebra',
    body: 'Review quadratic equations and finish practice set 4 before Friday.',
    priority: 'High',
  },
  {
    id: 'history-outline',
    title: 'History Outline',
    subject: 'World History',
    body: 'Prepare a short timeline for the industrial revolution chapter.',
    priority: 'Medium',
  },
];

const state = {
  route: getRoute(),
  query: '',
  form: {
    title: '',
    subject: '',
    body: '',
    priority: 'Medium',
  },
  notes: loadNotes(),
};

function loadNotes() {
  try {
    const saved = localStorage.getItem('student-notes');
    return saved ? JSON.parse(saved) : starterNotes;
  } catch {
    return starterNotes;
  }
}

function saveNotes() {
  localStorage.setItem('student-notes', JSON.stringify(state.notes));
}

function getRoute() {
  return window.location.hash.replace('#', '') || '/';
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function navigate(route) {
  window.location.hash = route;
}

function renderNavLink(route, label, icon) {
  const isActive = state.route === route;
  return `
    <a href="#${route}" class="${isActive ? 'active' : ''}">
      ${label}
    </a>
  `;
}

function renderLayout(page) {
  return `
    <div class="app-shell">
      <aside class="sidebar" aria-label="Main navigation">
        <div class="brand">
          <div class="brand-icon">
            SD
          </div>
          <div>
            <strong>StudyDesk</strong>
            <span>Notes Manager</span>
          </div>
        </div>

        <nav class="nav-links">
          ${renderNavLink('/', 'Home')}
          ${renderNavLink('/notes', 'Notes')}
          ${renderNavLink('/contact', 'Contact')}
        </nav>
      </aside>

      <main class="content">
        ${page}
      </main>
    </div>
  `;
}

function renderHome() {
  const nextNote = state.notes[0];
  const highPriorityNotes = state.notes.filter((note) => note.priority === 'High').length;

  return `
    <section class="page page-home">
      <div class="page-heading">
        <span class="eyebrow">Student workspace</span>
        <h1>Keep class notes, tasks, and revision ideas in one calm place.</h1>
        <p>
          Move between pages instantly, add study notes, and keep your list available across the
          whole app with shared state.
        </p>
      </div>

      <div class="stats-grid">
        ${renderStatCard('L', 'Total notes', state.notes.length)}
        ${renderStatCard('!', 'High priority', highPriorityNotes)}
        ${renderStatCard('B', 'Latest topic', nextNote ? nextNote.subject : 'Ready')}
      </div>

      <div class="focus-panel">
        <div>
          <span class="eyebrow">Next focus</span>
          <h2>${escapeHtml(nextNote ? nextNote.title : 'Create your first note')}</h2>
          <p>${escapeHtml(nextNote ? nextNote.body : 'Open the Notes page and capture what you want to study next.')}</p>
        </div>
        <a class="primary-link" href="#/notes">
          Add note
        </a>
      </div>
    </section>
  `;
}

function renderStatCard(icon, label, value) {
  return `
    <article class="stat-card">
      <span>${label}</span>
      <strong>${escapeHtml(value)}</strong>
    </article>
  `;
}

function renderNotes() {
  const normalizedQuery = state.query.trim().toLowerCase();
  const filteredNotes = normalizedQuery
    ? state.notes.filter((note) =>
        [note.title, note.subject, note.body, note.priority].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        ),
      )
    : state.notes;

  return `
    <section class="page">
      <div class="page-heading compact">
        <span class="eyebrow">Notes</span>
        <h1>Capture what matters before it slips away.</h1>
      </div>

      <div class="notes-layout">
        <form class="note-form" id="note-form">
          <label>
            Title
            <input name="title" value="${escapeHtml(state.form.title)}" placeholder="Physics formulas" />
          </label>

          <label>
            Subject
            <input name="subject" value="${escapeHtml(state.form.subject)}" placeholder="Science" />
          </label>

          <label>
            Details
            <textarea name="body" placeholder="Key points, homework, or revision plan" rows="5">${escapeHtml(state.form.body)}</textarea>
          </label>

          <label>
            Priority
            <select name="priority">
              ${['Low', 'Medium', 'High']
                .map(
                  (priority) =>
                    `<option ${state.form.priority === priority ? 'selected' : ''}>${priority}</option>`,
                )
                .join('')}
            </select>
          </label>

          <button type="submit">
            Save note
          </button>
        </form>

        <div class="notes-panel">
          <label class="search-box">
            <input id="search-input" value="${escapeHtml(state.query)}" placeholder="Search notes" />
          </label>

          <div class="note-list">
            ${
              filteredNotes.length
                ? filteredNotes.map(renderNoteCard).join('')
                : `<div class="empty-state"><p>No notes match your search.</p></div>`
            }
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderNoteCard(note) {
  return `
    <article class="note-card">
      <div class="note-card-header">
        <div>
          <span>${escapeHtml(note.subject)}</span>
          <h2>${escapeHtml(note.title)}</h2>
        </div>
        <button class="icon-button" type="button" data-delete-note="${escapeHtml(note.id)}" aria-label="Delete ${escapeHtml(note.title)}" title="Delete note">X</button>
      </div>
      <p>${escapeHtml(note.body)}</p>
      <small class="priority priority-${note.priority.toLowerCase()}">${escapeHtml(note.priority)}</small>
    </article>
  `;
}

function renderContact() {
  return `
    <section class="page">
      <div class="page-heading compact">
        <span class="eyebrow">Contact</span>
        <h1>Need help organizing your study plan?</h1>
        <p>Send your teacher, mentor, or study partner a quick message from here.</p>
      </div>

      <form class="contact-form">
        <label>
          Name
          <input placeholder="Student name" />
        </label>
        <label>
          Email
          <input type="email" placeholder="student@example.com" />
        </label>
        <label>
          Message
          <textarea rows="6" placeholder="What do you need help with?"></textarea>
        </label>
        <button type="button">
          Send message
        </button>
      </form>
    </section>
  `;
}

function render() {
  state.route = getRoute();

  const pages = {
    '/': renderHome,
    '/notes': renderNotes,
    '/contact': renderContact,
  };

  document.getElementById('root').innerHTML = renderLayout((pages[state.route] || renderHome)());
  bindEvents();
}

function bindEvents() {
  const noteForm = document.getElementById('note-form');
  if (noteForm) {
    noteForm.addEventListener('input', (event) => {
      if (event.target.name) {
        state.form[event.target.name] = event.target.value;
      }
    });

    noteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!state.form.title.trim() || !state.form.subject.trim()) {
        return;
      }

      state.notes = [
        {
          id: crypto.randomUUID(),
          title: state.form.title.trim(),
          subject: state.form.subject.trim(),
          body: state.form.body.trim() || 'No details added yet.',
          priority: state.form.priority,
        },
        ...state.notes,
      ];
      state.form = { title: '', subject: '', body: '', priority: 'Medium' };
      saveNotes();
      render();
    });
  }

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      state.query = event.target.value;
      render();
    });
  }

  document.querySelectorAll('[data-delete-note]').forEach((button) => {
    button.addEventListener('click', () => {
      state.notes = state.notes.filter((note) => note.id !== button.dataset.deleteNote);
      saveNotes();
      render();
    });
  });
}

window.addEventListener('hashchange', render);
if (!window.location.hash) {
  navigate('/');
}
render();

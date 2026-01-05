const Search = {
  query: '',
  searchInput: null,

  init() {
    this.searchInput = document.querySelector('.search-input');
    if (!this.searchInput) return;

    this.bindEvents();
  },

  bindEvents() {
    this.searchInput.addEventListener('input', (e) => {
      this.query = e.target.value.toLowerCase().trim();
      this.applyFilter();
    });

    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.clear();
        this.searchInput.blur();
      }
    });
  },

  focus() {
    if (this.searchInput) {
      this.searchInput.focus();
      this.searchInput.select();
    }
  },

  applyFilter() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(cardEl => {
      const card = Kanban.cards.find(c => c.id === cardEl.dataset.id);
      if (!card) return;

      let visible = true;

      if (this.query) {
        const title = card.title.toLowerCase();
        const description = (card.description || '').toLowerCase();
        visible = title.includes(this.query) || description.includes(this.query);
      }

      cardEl.style.display = visible ? '' : 'none';
    });
  },

  clear() {
    this.query = '';
    if (this.searchInput) {
      this.searchInput.value = '';
    }

    document.querySelectorAll('.card').forEach(card => {
      card.style.display = '';
    });
  }
};

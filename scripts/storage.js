const Storage = {
  KEYS: {
    CARDS: 'flow_cards',
    TODOS: 'flow_todos',
    NOTES: 'flow_notes'
  },

  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Storage.get error:', e);
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage.set error:', e);
      return false;
    }
  },

  getCards() {
    return this.get(this.KEYS.CARDS) || [];
  },

  setCards(cards) {
    return this.set(this.KEYS.CARDS, cards);
  },

  getTodos() {
    return this.get(this.KEYS.TODOS) || [];
  },

  setTodos(todos) {
    return this.set(this.KEYS.TODOS, todos);
  },

  getNotes() {
    return this.get(this.KEYS.NOTES) || '';
  },

  setNotes(notes) {
    return this.set(this.KEYS.NOTES, notes);
  }
};

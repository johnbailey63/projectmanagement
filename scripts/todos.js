const Todos = {
  items: [],

  init() {
    this.items = Storage.getTodos();
    this.render();
    this.bindEvents();
    this.updateCount();
  },

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  add(text) {
    const todo = {
      id: this.generateId(),
      text: text.trim(),
      completed: false,
      createdAt: Date.now()
    };
    this.items.push(todo);
    this.save();
    return todo;
  },

  toggle(id) {
    const todo = this.items.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.save();
    }
    return todo;
  },

  delete(id) {
    this.items = this.items.filter(t => t.id !== id);
    this.save();
  },

  save() {
    Storage.setTodos(this.items);
    this.updateCount();
  },

  updateCount() {
    const countEl = document.querySelector('.todo-count');
    if (countEl) {
      const incomplete = this.items.filter(t => !t.completed).length;
      countEl.textContent = incomplete;
    }
  },

  render() {
    const list = document.querySelector('.todos-list');
    list.innerHTML = '';

    this.items.forEach(todo => {
      list.appendChild(this.renderItem(todo));
    });

    this.updateCount();
  },

  renderItem(todo) {
    const template = document.getElementById('todo-template');
    const element = template.content.cloneNode(true).querySelector('.todo-item');

    element.dataset.id = todo.id;
    if (todo.completed) {
      element.classList.add('completed');
    }

    element.querySelector('.todo-checkbox').checked = todo.completed;
    element.querySelector('.todo-text').textContent = todo.text;

    return element;
  },

  bindEvents() {
    const input = document.querySelector('.todo-input');
    const list = document.querySelector('.todos-list');

    // Add todo on Enter
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const text = input.value.trim();
        if (text) {
          const todo = this.add(text);
          list.appendChild(this.renderItem(todo));
          input.value = '';
        }
      }
    });

    // Toggle and delete
    list.addEventListener('click', (e) => {
      const item = e.target.closest('.todo-item');
      if (!item) return;

      if (e.target.classList.contains('todo-checkbox')) {
        this.toggle(item.dataset.id);
        item.classList.toggle('completed');
      }

      if (e.target.classList.contains('todo-delete')) {
        this.delete(item.dataset.id);
        item.remove();
      }
    });
  }
};

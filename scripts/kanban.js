const Kanban = {
  cards: [],
  draggedCard: null,

  init() {
    this.cards = Storage.getCards();
    this.migrateCards();
    this.render();
    this.bindEvents();
  },

  // Migrate old cards to new format
  migrateCards() {
    let needsSave = false;
    this.cards = this.cards.map(card => {
      if (!('priority' in card)) {
        needsSave = true;
        return {
          priority: null,
          dueDate: null,
          description: '',
          checklist: [],
          ...card
        };
      }
      return card;
    });
    if (needsSave) {
      this.save();
    }
  },

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  createCard(title, status, color = 'none') {
    const card = {
      id: this.generateId(),
      title: title.trim(),
      status,
      color,
      priority: null,
      dueDate: null,
      description: '',
      checklist: [],
      createdAt: Date.now()
    };
    this.cards.push(card);
    this.save();
    return card;
  },

  updateCard(id, updates) {
    const card = this.cards.find(c => c.id === id);
    if (card) {
      Object.assign(card, updates);
      this.save();
    }
    return card;
  },

  deleteCard(id) {
    this.cards = this.cards.filter(c => c.id !== id);
    this.save();
  },

  moveCard(id, newStatus) {
    const card = this.cards.find(c => c.id === id);
    if (card) {
      card.status = newStatus;
      this.save();
    }
  },

  save() {
    Storage.setCards(this.cards);
    this.updateCounts();
  },

  render() {
    const columns = ['todo', 'in-progress', 'complete'];

    columns.forEach(status => {
      const container = document.querySelector(`.cards-container[data-status="${status}"]`);
      container.innerHTML = '';

      const statusCards = this.cards.filter(c => c.status === status);
      statusCards.forEach(card => {
        container.appendChild(this.renderCard(card));
      });
    });

    this.updateCounts();
  },

  renderCard(card) {
    const template = document.getElementById('card-template');
    const element = template.content.cloneNode(true).querySelector('.card');

    element.dataset.id = card.id;
    if (card.color && card.color !== 'none') {
      element.dataset.color = card.color;
    }

    // Title
    element.querySelector('.card-title').textContent = card.title;

    // Priority badge
    if (card.priority) {
      const priorityBadge = element.querySelector('.priority-badge');
      priorityBadge.classList.remove('hidden');
      priorityBadge.dataset.priority = card.priority;
      priorityBadge.querySelector('.priority-label').textContent = this.capitalize(card.priority);
    }

    // Due date badge
    if (card.dueDate) {
      const dueBadge = element.querySelector('.due-badge');
      dueBadge.classList.remove('hidden');
      dueBadge.querySelector('.due-text').textContent = this.formatDueDate(card.dueDate);

      // Check if overdue or due soon
      const dueDate = new Date(card.dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dueDate.setHours(0, 0, 0, 0);

      const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        dueBadge.classList.add('overdue');
      } else if (diffDays <= 2) {
        dueBadge.classList.add('due-soon');
      }
    }

    // Description preview
    if (card.description) {
      const descEl = element.querySelector('.card-description');
      descEl.classList.remove('hidden');
      const preview = card.description.length > 80
        ? card.description.substring(0, 80) + '...'
        : card.description;
      descEl.textContent = preview;
    }

    // Checklist progress
    if (card.checklist && card.checklist.length > 0) {
      const checklistEl = element.querySelector('.card-checklist');
      checklistEl.classList.remove('hidden');

      const completed = card.checklist.filter(i => i.completed).length;
      const total = card.checklist.length;
      const percentage = Math.round((completed / total) * 100);

      checklistEl.querySelector('.checklist-count').textContent = `${completed}/${total}`;
      checklistEl.querySelector('.checklist-progress-bar').style.width = `${percentage}%`;
    }

    return element;
  },

  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  formatDueDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Reset time components for comparison
    date.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);

    if (date.getTime() === today.getTime()) {
      return 'Today';
    } else if (date.getTime() === tomorrow.getTime()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  },

  updateCounts() {
    const columns = ['todo', 'in-progress', 'complete'];
    columns.forEach(status => {
      const count = this.cards.filter(c => c.status === status).length;
      const column = document.querySelector(`.kanban-column[data-status="${status}"]`);
      if (column) {
        column.querySelector('.card-count').textContent = count;
      }
    });
  },

  bindEvents() {
    // Add card buttons
    document.querySelectorAll('.add-card-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const status = e.currentTarget.dataset.status;
        this.showCardInput(status);
      });
    });

    // Delegate card events
    document.querySelector('.kanban').addEventListener('click', (e) => {
      const card = e.target.closest('.card');
      if (!card) return;

      // Delete button
      if (e.target.classList.contains('card-delete-btn') || e.target.closest('.card-delete-btn')) {
        e.stopPropagation();
        this.deleteCard(card.dataset.id);
        card.remove();
        return;
      }

      // Expand/Edit button
      if (e.target.classList.contains('card-expand-btn') || e.target.closest('.card-expand-btn')) {
        e.stopPropagation();
        CardModal.open(card.dataset.id);
        return;
      }

      // Color button
      if (e.target.classList.contains('card-color-btn') || e.target.closest('.card-color-btn')) {
        e.stopPropagation();
        this.toggleColorPicker(card);
        return;
      }

      // Color option
      if (e.target.classList.contains('color-option')) {
        e.stopPropagation();
        const color = e.target.dataset.color;
        this.setCardColor(card, color);
        return;
      }

      // Click on card title to edit inline
      if (e.target.classList.contains('card-title')) {
        this.editCard(card);
      }
    });

    // Double-click to open modal
    document.querySelector('.kanban').addEventListener('dblclick', (e) => {
      const card = e.target.closest('.card');
      if (card && !e.target.classList.contains('card-title')) {
        CardModal.open(card.dataset.id);
      }
    });

    // Close color picker when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.card-color-btn') && !e.target.closest('.color-picker')) {
        document.querySelectorAll('.color-picker').forEach(p => p.classList.add('hidden'));
      }
    });

    // Drag and drop
    this.bindDragEvents();
  },

  bindDragEvents() {
    const kanban = document.querySelector('.kanban');

    kanban.addEventListener('dragstart', (e) => {
      const card = e.target.closest('.card');
      if (!card) return;

      this.draggedCard = card;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', card.dataset.id);
    });

    kanban.addEventListener('dragend', (e) => {
      const card = e.target.closest('.card');
      if (card) {
        card.classList.remove('dragging');
      }
      this.draggedCard = null;
      document.querySelectorAll('.cards-container').forEach(c => c.classList.remove('drag-over'));
    });

    kanban.addEventListener('dragover', (e) => {
      e.preventDefault();
      const container = e.target.closest('.cards-container');
      if (container) {
        container.classList.add('drag-over');
      }
    });

    kanban.addEventListener('dragleave', (e) => {
      const container = e.target.closest('.cards-container');
      if (container && !container.contains(e.relatedTarget)) {
        container.classList.remove('drag-over');
      }
    });

    kanban.addEventListener('drop', (e) => {
      e.preventDefault();
      const container = e.target.closest('.cards-container');
      if (!container || !this.draggedCard) return;

      container.classList.remove('drag-over');

      const newStatus = container.dataset.status;
      const cardId = this.draggedCard.dataset.id;

      // Move in DOM
      container.appendChild(this.draggedCard);

      // Update data
      this.moveCard(cardId, newStatus);
    });
  },

  showCardInput(status) {
    const container = document.querySelector(`.cards-container[data-status="${status}"]`);

    // Remove any existing input
    const existing = container.querySelector('.card-input');
    if (existing) existing.remove();

    const inputHtml = `
      <div class="card-input">
        <textarea placeholder="Enter card title..." rows="2"></textarea>
        <div class="card-input-actions">
          <button class="btn-add">Add</button>
          <button class="btn-cancel">Cancel</button>
        </div>
      </div>
    `;

    container.insertAdjacentHTML('beforeend', inputHtml);

    const input = container.querySelector('.card-input');
    const textarea = input.querySelector('textarea');
    textarea.focus();

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.addCardFromInput(input, status);
      }
      if (e.key === 'Escape') {
        input.remove();
      }
    });

    input.querySelector('.btn-add').addEventListener('click', () => {
      this.addCardFromInput(input, status);
    });

    input.querySelector('.btn-cancel').addEventListener('click', () => {
      input.remove();
    });
  },

  addCardFromInput(inputElement, status) {
    const textarea = inputElement.querySelector('textarea');
    const title = textarea.value.trim();

    if (title) {
      const card = this.createCard(title, status);
      const cardElement = this.renderCard(card);
      inputElement.before(cardElement);
    }

    inputElement.remove();
  },

  toggleColorPicker(cardElement) {
    const picker = cardElement.querySelector('.color-picker');
    const wasHidden = picker.classList.contains('hidden');

    // Close all pickers first
    document.querySelectorAll('.color-picker').forEach(p => p.classList.add('hidden'));

    if (wasHidden) {
      picker.classList.remove('hidden');
    }
  },

  setCardColor(cardElement, color) {
    const id = cardElement.dataset.id;

    if (color === 'none') {
      delete cardElement.dataset.color;
    } else {
      cardElement.dataset.color = color;
    }

    this.updateCard(id, { color });
    cardElement.querySelector('.color-picker').classList.add('hidden');
  },

  editCard(cardElement) {
    const titleEl = cardElement.querySelector('.card-title');
    const originalText = titleEl.textContent;

    titleEl.contentEditable = true;
    titleEl.focus();

    // Select all text
    const range = document.createRange();
    range.selectNodeContents(titleEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    const save = () => {
      titleEl.contentEditable = false;
      const newTitle = titleEl.textContent.trim();

      if (newTitle && newTitle !== originalText) {
        this.updateCard(cardElement.dataset.id, { title: newTitle });
      } else if (!newTitle) {
        titleEl.textContent = originalText;
      }
    };

    titleEl.addEventListener('blur', save, { once: true });

    titleEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        titleEl.blur();
      }
      if (e.key === 'Escape') {
        titleEl.textContent = originalText;
        titleEl.blur();
      }
    });
  }
};

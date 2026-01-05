const CardModal = {
  modal: null,
  currentCardId: null,

  init() {
    this.modal = document.getElementById('card-modal');
    if (!this.modal) return;

    this.bindEvents();
  },

  open(cardId) {
    const card = Kanban.cards.find(c => c.id === cardId);
    if (!card) return;

    this.currentCardId = cardId;

    // Populate fields
    this.modal.querySelector('.modal-title-input').value = card.title || '';
    this.modal.querySelector('.modal-description').value = card.description || '';
    this.modal.querySelector('.modal-due-date').value = card.dueDate || '';

    // Set priority
    this.modal.querySelectorAll('.priority-option').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.priority === card.priority);
    });

    // Load checklist
    this.loadChecklist(card.checklist || []);

    // Show modal
    this.modal.classList.add('visible');
    this.modal.querySelector('.modal-title-input').focus();
  },

  close() {
    this.modal.classList.remove('visible');
    this.currentCardId = null;
    this.clearChecklist();
  },

  save() {
    if (!this.currentCardId) return;

    const updates = {
      title: this.modal.querySelector('.modal-title-input').value.trim() || 'Untitled',
      description: this.modal.querySelector('.modal-description').value.trim(),
      dueDate: this.modal.querySelector('.modal-due-date').value || null,
      priority: this.getSelectedPriority(),
      checklist: this.getChecklist()
    };

    Kanban.updateCard(this.currentCardId, updates);
    Kanban.render();
    this.close();
  },

  delete() {
    if (!this.currentCardId) return;

    if (confirm('Delete this card?')) {
      Kanban.deleteCard(this.currentCardId);
      Kanban.render();
      this.close();
    }
  },

  getSelectedPriority() {
    const active = this.modal.querySelector('.priority-option.active');
    return active ? active.dataset.priority : null;
  },

  loadChecklist(items) {
    const container = this.modal.querySelector('.modal-checklist');
    container.innerHTML = '';

    items.forEach((item, index) => {
      container.appendChild(this.createChecklistItem(item, index));
    });
  },

  createChecklistItem(item, index) {
    const div = document.createElement('div');
    div.className = 'checklist-item';
    div.innerHTML = `
      <input type="checkbox" ${item.completed ? 'checked' : ''} data-index="${index}">
      <input type="text" value="${this.escapeHtml(item.text)}" placeholder="Checklist item..." data-index="${index}">
      <button class="checklist-delete" data-index="${index}">&times;</button>
    `;
    return div;
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  getChecklist() {
    const items = [];
    this.modal.querySelectorAll('.checklist-item').forEach(item => {
      const text = item.querySelector('input[type="text"]').value.trim();
      if (text) {
        items.push({
          text,
          completed: item.querySelector('input[type="checkbox"]').checked
        });
      }
    });
    return items;
  },

  addChecklistItem() {
    const container = this.modal.querySelector('.modal-checklist');
    const index = container.children.length;
    const item = this.createChecklistItem({ text: '', completed: false }, index);
    container.appendChild(item);
    item.querySelector('input[type="text"]').focus();
  },

  clearChecklist() {
    this.modal.querySelector('.modal-checklist').innerHTML = '';
  },

  bindEvents() {
    // Close on overlay click
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });

    // Close button
    this.modal.querySelector('.modal-close-btn').addEventListener('click', () => {
      this.close();
    });

    // Save button
    this.modal.querySelector('.modal-save-btn').addEventListener('click', () => {
      this.save();
    });

    // Delete button
    this.modal.querySelector('.modal-delete-btn').addEventListener('click', () => {
      this.delete();
    });

    // Priority selection
    this.modal.querySelectorAll('.priority-option').forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle - if already active, deselect it
        const wasActive = btn.classList.contains('active');
        this.modal.querySelectorAll('.priority-option').forEach(b => b.classList.remove('active'));
        if (!wasActive) {
          btn.classList.add('active');
        }
      });
    });

    // Add checklist item
    this.modal.querySelector('.add-checklist-item-btn').addEventListener('click', () => {
      this.addChecklistItem();
    });

    // Delete checklist item
    this.modal.querySelector('.modal-checklist').addEventListener('click', (e) => {
      if (e.target.classList.contains('checklist-delete')) {
        e.target.closest('.checklist-item').remove();
      }
    });

    // Save on Cmd+Enter
    this.modal.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        this.save();
      }
    });
  }
};

const Shortcuts = {
  selectedCard: null,
  selectedColumnIndex: 0,
  shortcutsModal: null,

  init() {
    this.shortcutsModal = document.getElementById('shortcuts-modal');
    this.bindGlobalShortcuts();
    this.bindShortcutsModal();
  },

  bindGlobalShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ignore if typing in input/textarea (unless Escape)
      if (this.isTyping(e.target) && e.key !== 'Escape') return;

      // Ignore if card modal is open (except Escape)
      const cardModal = document.getElementById('card-modal');
      if (cardModal && cardModal.classList.contains('visible') && e.key !== 'Escape') return;

      switch(e.key) {
        case 'n':
        case 'N':
          e.preventDefault();
          this.newCard();
          break;

        case 'e':
        case 'E':
          e.preventDefault();
          this.editSelectedCard();
          break;

        case 'd':
        case 'D':
          e.preventDefault();
          this.deleteSelectedCard();
          break;

        case 'c':
        case 'C':
          e.preventDefault();
          this.toggleColorPicker();
          break;

        case '?':
          e.preventDefault();
          this.showShortcuts();
          break;

        case 'Escape':
          this.handleEscape();
          break;

        case 'ArrowUp':
          e.preventDefault();
          this.navigateCards('up');
          break;

        case 'ArrowDown':
          e.preventDefault();
          this.navigateCards('down');
          break;

        case 'ArrowLeft':
          e.preventDefault();
          this.navigateColumns('left');
          break;

        case 'ArrowRight':
          e.preventDefault();
          this.navigateColumns('right');
          break;

        case 'Enter':
          if (this.selectedCard && !this.isTyping(e.target)) {
            e.preventDefault();
            CardModal.open(this.selectedCard.dataset.id);
          }
          break;
      }

      // Cmd/Ctrl combinations
      if (e.metaKey || e.ctrlKey) {
        switch(e.key) {
          case 'k':
            e.preventDefault();
            Search.focus();
            break;

          case 'b':
            e.preventDefault();
            Sidebar.toggle();
            break;
        }
      }
    });
  },

  isTyping(element) {
    const tagName = element.tagName.toLowerCase();
    return tagName === 'input' || tagName === 'textarea' || element.isContentEditable;
  },

  selectCard(card) {
    // Deselect previous
    if (this.selectedCard) {
      this.selectedCard.classList.remove('selected');
    }

    this.selectedCard = card;

    if (card) {
      card.classList.add('selected');
      card.focus();

      // Update column index
      const column = card.closest('.kanban-column');
      const columns = Array.from(document.querySelectorAll('.kanban-column'));
      this.selectedColumnIndex = columns.indexOf(column);
    }
  },

  navigateCards(direction) {
    const columns = document.querySelectorAll('.kanban-column');
    const currentColumn = columns[this.selectedColumnIndex];
    if (!currentColumn) return;

    const cards = Array.from(currentColumn.querySelectorAll('.card:not([style*="display: none"])'));
    if (cards.length === 0) return;

    let currentIndex = this.selectedCard ? cards.indexOf(this.selectedCard) : -1;

    if (direction === 'up') {
      currentIndex = currentIndex <= 0 ? cards.length - 1 : currentIndex - 1;
    } else {
      currentIndex = currentIndex >= cards.length - 1 || currentIndex === -1 ? 0 : currentIndex + 1;
    }

    this.selectCard(cards[currentIndex]);
  },

  navigateColumns(direction) {
    const columns = document.querySelectorAll('.kanban-column');

    if (direction === 'left') {
      this.selectedColumnIndex = Math.max(0, this.selectedColumnIndex - 1);
    } else {
      this.selectedColumnIndex = Math.min(columns.length - 1, this.selectedColumnIndex + 1);
    }

    const column = columns[this.selectedColumnIndex];
    const cards = Array.from(column.querySelectorAll('.card:not([style*="display: none"])'));

    if (cards.length > 0) {
      this.selectCard(cards[0]);
    } else {
      // Deselect if column has no cards
      if (this.selectedCard) {
        this.selectedCard.classList.remove('selected');
        this.selectedCard = null;
      }
    }
  },

  newCard() {
    const columns = document.querySelectorAll('.kanban-column');
    const column = columns[this.selectedColumnIndex];
    if (column) {
      const status = column.dataset.status;
      Kanban.showCardInput(status);
    }
  },

  editSelectedCard() {
    if (this.selectedCard) {
      CardModal.open(this.selectedCard.dataset.id);
    }
  },

  deleteSelectedCard() {
    if (this.selectedCard && confirm('Delete this card?')) {
      const cardId = this.selectedCard.dataset.id;
      Kanban.deleteCard(cardId);
      this.selectedCard.remove();
      this.selectedCard = null;
    }
  },

  toggleColorPicker() {
    if (this.selectedCard) {
      Kanban.toggleColorPicker(this.selectedCard);
    }
  },

  handleEscape() {
    // Close modals
    const cardModal = document.getElementById('card-modal');
    if (cardModal && cardModal.classList.contains('visible')) {
      CardModal.close();
      return;
    }

    if (this.shortcutsModal && this.shortcutsModal.classList.contains('visible')) {
      this.hideShortcuts();
      return;
    }

    // Clear search
    if (Search.query) {
      Search.clear();
      return;
    }

    // Deselect card
    if (this.selectedCard) {
      this.selectedCard.classList.remove('selected');
      this.selectedCard = null;
    }
  },

  showShortcuts() {
    if (this.shortcutsModal) {
      this.shortcutsModal.classList.add('visible');
    }
  },

  hideShortcuts() {
    if (this.shortcutsModal) {
      this.shortcutsModal.classList.remove('visible');
    }
  },

  bindShortcutsModal() {
    if (!this.shortcutsModal) return;

    // Close on overlay click
    this.shortcutsModal.addEventListener('click', (e) => {
      if (e.target === this.shortcutsModal) {
        this.hideShortcuts();
      }
    });

    // Close button
    const closeBtn = this.shortcutsModal.querySelector('.modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.hideShortcuts());
    }
  }
};

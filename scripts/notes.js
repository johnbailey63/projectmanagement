const Notes = {
  saveTimeout: null,
  textarea: null,
  savedIndicator: null,

  init() {
    this.textarea = document.querySelector('.notes-area');
    this.savedIndicator = document.querySelector('.notes-saved');

    if (!this.textarea) return;

    this.textarea.value = Storage.getNotes();
    this.bindEvents();
  },

  save() {
    Storage.setNotes(this.textarea.value);
    this.showSavedIndicator();
  },

  showSavedIndicator() {
    if (!this.savedIndicator) return;

    this.savedIndicator.classList.remove('hidden');

    // Hide after 2 seconds
    setTimeout(() => {
      this.savedIndicator.classList.add('hidden');
    }, 2000);
  },

  bindEvents() {
    // Hide saved indicator while typing
    this.textarea.addEventListener('input', () => {
      if (this.savedIndicator) {
        this.savedIndicator.classList.add('hidden');
      }

      clearTimeout(this.saveTimeout);
      this.saveTimeout = setTimeout(() => {
        this.save();
      }, 500);
    });

    // Save on blur immediately
    this.textarea.addEventListener('blur', () => {
      clearTimeout(this.saveTimeout);
      this.save();
    });
  }
};

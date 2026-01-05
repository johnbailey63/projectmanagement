document.addEventListener('DOMContentLoaded', () => {
  // Core modules
  Kanban.init();
  Todos.init();
  Notes.init();

  // New modules
  Sidebar.init();
  Search.init();
  CardModal.init();
  Shortcuts.init();
});

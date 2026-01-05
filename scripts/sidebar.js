const Sidebar = {
  isCollapsed: false,
  sidebar: null,
  toggleBtn: null,

  init() {
    this.sidebar = document.querySelector('.sidebar');
    this.toggleBtn = document.querySelector('.sidebar-toggle');

    if (!this.sidebar || !this.toggleBtn) return;

    // Load saved state
    const savedState = Storage.get('flow_sidebar_collapsed');
    if (savedState) {
      this.collapse(false);
    }

    this.bindEvents();
  },

  bindEvents() {
    this.toggleBtn.addEventListener('click', () => this.toggle());
  },

  toggle() {
    if (this.isCollapsed) {
      this.expand();
    } else {
      this.collapse();
    }
  },

  collapse(animate = true) {
    this.isCollapsed = true;
    this.sidebar.dataset.collapsed = 'true';
    Storage.set('flow_sidebar_collapsed', true);

    if (!animate) {
      this.sidebar.style.transition = 'none';
      requestAnimationFrame(() => {
        this.sidebar.style.transition = '';
      });
    }
  },

  expand() {
    this.isCollapsed = false;
    this.sidebar.dataset.collapsed = 'false';
    Storage.set('flow_sidebar_collapsed', false);
  }
};

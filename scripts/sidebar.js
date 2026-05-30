const Sidebar = {
  isCollapsed: false,
  sidebar: null,
  toggleBtn: null,
  backdrop: null,

  init() {
    this.sidebar = document.querySelector('.sidebar');
    this.toggleBtn = document.querySelector('.sidebar-toggle');

    if (!this.sidebar || !this.toggleBtn) return;

    this.createBackdrop();

    // On phones the sidebar is an off-canvas overlay, so start it closed to
    // give the board the full width. On larger screens restore the saved state.
    if (this.isMobile()) {
      this.collapse(false, false);
    } else if (Storage.get('flow_sidebar_collapsed')) {
      this.collapse(false);
    }

    this.bindEvents();
  },

  isMobile() {
    return window.matchMedia('(max-width: 768px)').matches;
  },

  createBackdrop() {
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(this.backdrop);
  },

  bindEvents() {
    this.toggleBtn.addEventListener('click', () => this.toggle());
    this.backdrop.addEventListener('click', () => this.collapse(true, !this.isMobile()));
    window.addEventListener('resize', () => this.handleResize());
  },

  toggle() {
    if (this.isCollapsed) {
      this.expand(!this.isMobile());
    } else {
      this.collapse(true, !this.isMobile());
    }
  },

  collapse(animate = true, persist = true) {
    this.isCollapsed = true;
    this.sidebar.dataset.collapsed = 'true';
    if (persist) Storage.set('flow_sidebar_collapsed', true);
    this.updateBackdrop();

    if (!animate) {
      this.sidebar.style.transition = 'none';
      requestAnimationFrame(() => {
        this.sidebar.style.transition = '';
      });
    }
  },

  expand(persist = true) {
    this.isCollapsed = false;
    this.sidebar.dataset.collapsed = 'false';
    if (persist) Storage.set('flow_sidebar_collapsed', false);
    this.updateBackdrop();
  },

  updateBackdrop() {
    if (!this.backdrop) return;
    // The dimmed backdrop only applies to the mobile overlay drawer.
    const show = this.isMobile() && !this.isCollapsed;
    this.backdrop.classList.toggle('visible', show);
  },

  handleResize() {
    if (this.isMobile()) {
      this.updateBackdrop();
    } else {
      // Back on a large screen: drop the overlay backdrop and honor the
      // saved preference instead of the mobile auto-collapse.
      this.backdrop.classList.remove('visible');
      if (Storage.get('flow_sidebar_collapsed')) {
        this.collapse(false);
      } else {
        this.expand();
      }
    }
  }
};

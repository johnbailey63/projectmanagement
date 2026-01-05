const { contextBridge } = require('electron');

// Expose any APIs to the renderer process here if needed
// For now, we're using localStorage directly which doesn't require IPC
contextBridge.exposeInMainWorld('flow', {
  platform: process.platform
});

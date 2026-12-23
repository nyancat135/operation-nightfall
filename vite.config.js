import { defineConfig } from 'vite';

// Build for Safari 15 / iOS 15 and newer: older iPhone Safari cannot parse some
// ES2022 class syntax (for example private static fields in the multiplayer library).
export default defineConfig({
  build: {
    target: 'safari15',
  },
});

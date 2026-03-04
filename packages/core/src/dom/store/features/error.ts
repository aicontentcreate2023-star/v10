import { listen } from '@videojs/utils/dom';

import type { MediaErrorState } from '../../../core/media/state';
import { definePlayerFeature } from '../../feature';

export const errorFeature = definePlayerFeature({
  name: 'error',
  state: (): MediaErrorState => ({
    error: null,
    dismissed: false,
    dismissError() {
      // Replaced by `attach`.
    },
  }),

  attach({ target, signal, set }) {
    const { media } = target;

    set({
      dismissError() {
        set({ dismissed: true });
      },
    });

    const syncError = () => {
      const err = media.error;
      set({
        error: err ? { code: err.code, message: err.message } : null,
        dismissed: false,
      });
    };

    listen(media, 'error', syncError, { signal });

    // Reset error state when a new source is loaded.
    listen(media, 'emptied', () => set({ error: null, dismissed: false }), { signal });
  },
});

import { flush } from '@videojs/store';
import { describe, expect, it, vi } from 'vitest';

import type { MediaErrorState } from '../../../media/state';
import { ErrorDialogCore } from '../error-dialog-core';

function createErrorState(overrides: Partial<MediaErrorState> = {}): MediaErrorState {
  return {
    error: null,
    dismissed: false,
    dismissError: vi.fn(),
    ...overrides,
  };
}

describe('ErrorDialogCore', () => {
  describe('update', () => {
    it('visible is false when no error', () => {
      const core = new ErrorDialogCore();

      core.update(createErrorState());

      expect(core.state.current.visible).toBe(false);
    });

    it('visible is true when error exists and not dismissed', () => {
      const core = new ErrorDialogCore();

      core.update(createErrorState({ error: { code: 4, message: 'Not supported' } }));

      expect(core.state.current.visible).toBe(true);
    });

    it('visible is false when error exists but is dismissed', () => {
      const core = new ErrorDialogCore();

      core.update(
        createErrorState({
          error: { code: 4, message: 'Not supported' },
          dismissed: true,
        })
      );

      expect(core.state.current.visible).toBe(false);
    });

    it('visible resets to true on new error after dismiss', () => {
      const core = new ErrorDialogCore();

      // First error
      core.update(createErrorState({ error: { code: 4, message: 'Not supported' } }));
      expect(core.state.current.visible).toBe(true);

      // Dismissed
      core.update(
        createErrorState({
          error: { code: 4, message: 'Not supported' },
          dismissed: true,
        })
      );
      expect(core.state.current.visible).toBe(false);

      // New error (dismissed resets)
      core.update(createErrorState({ error: { code: 3, message: 'Decode error' } }));
      expect(core.state.current.visible).toBe(true);
    });

    it('visible becomes false when error clears', () => {
      const core = new ErrorDialogCore();

      core.update(createErrorState({ error: { code: 4, message: 'Not supported' } }));
      expect(core.state.current.visible).toBe(true);

      core.update(createErrorState({ error: null }));
      expect(core.state.current.visible).toBe(false);
    });
  });

  describe('state.subscribe', () => {
    it('notifies subscribers when visible becomes true', () => {
      const core = new ErrorDialogCore();
      const callback = vi.fn();

      core.state.subscribe(callback);

      core.update(createErrorState({ error: { code: 4, message: 'Not supported' } }));
      flush();

      expect(callback).toHaveBeenCalledOnce();
    });

    it('notifies subscribers when visible becomes false', () => {
      const core = new ErrorDialogCore();
      const callback = vi.fn();

      core.update(createErrorState({ error: { code: 4, message: 'Not supported' } }));
      flush();

      core.state.subscribe(callback);

      core.update(createErrorState({ error: null }));
      flush();

      expect(callback).toHaveBeenCalledOnce();
    });

    it('does not notify if visible stays the same', () => {
      const core = new ErrorDialogCore();
      const callback = vi.fn();

      core.state.subscribe(callback);

      // Two updates with no error — visible stays false
      core.update(createErrorState());
      core.update(createErrorState());
      flush();

      expect(callback).not.toHaveBeenCalled();
    });

    it('supports unsubscribe', () => {
      const core = new ErrorDialogCore();
      const callback = vi.fn();

      const unsubscribe = core.state.subscribe(callback);
      unsubscribe();

      core.update(createErrorState({ error: { code: 4, message: 'Not supported' } }));
      flush();

      expect(callback).not.toHaveBeenCalled();
    });
  });
});

import { createState } from '@videojs/store';

import type { MediaErrorState } from '../../media/state';

export interface ErrorDialogState {
  /** Whether the error dialog should be visible. True when an error exists and has not been dismissed. */
  visible: boolean;
}

export class ErrorDialogCore {
  readonly state = createState<ErrorDialogState>({ visible: false });

  update(media: MediaErrorState): void {
    this.state.patch({ visible: media.error !== null && !media.dismissed });
  }
}

export namespace ErrorDialogCore {
  export type State = ErrorDialogState;
}

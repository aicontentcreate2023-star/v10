import type { StateAttrMap } from '../types';
import type { ErrorDialogState } from './error-dialog-core';

export const ErrorDialogDataAttrs = {
  /** Present when the error dialog is visible. */
  visible: 'data-visible',
} as const satisfies StateAttrMap<ErrorDialogState>;

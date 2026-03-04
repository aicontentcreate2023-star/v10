'use client';

import { ErrorDialogCore, ErrorDialogDataAttrs } from '@videojs/core';
import { logMissingFeature, selectError } from '@videojs/core/dom';
import type { ForwardedRef } from 'react';
import { forwardRef, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { usePlayer } from '../../player/context';
import type { UIComponentProps } from '../../utils/types';
import { renderElement } from '../../utils/use-render';

type ErrorDialogRenderState = { visible: boolean; onDismiss: () => void };

export interface ErrorDialogProps extends UIComponentProps<'div', ErrorDialogRenderState> {
  'aria-labelledby': string;
  'aria-describedby'?: string;
}

/**
 * Displays an error dialog when media playback encounters an error.
 *
 * @example
 * ```tsx
 * <ErrorDialog
 *   aria-labelledby="media-error-title"
 *   aria-describedby="media-error-description"
 * />
 *
 * <ErrorDialog
 *   aria-labelledby="media-error-title"
 *   render={(props, { onDismiss }) => (
 *     <div {...props}>
 *       <p id="media-error-title">Something went wrong.</p>
 *       <button onClick={onDismiss}>OK</button>
 *     </div>
 *   )}
 * />
 * ```
 */
export const ErrorDialog = forwardRef(function ErrorDialog(
  componentProps: ErrorDialogProps,
  forwardedRef: ForwardedRef<HTMLDivElement>
) {
  const { render, className, style, ...elementProps } = componentProps;
  const dialogRef = useRef<HTMLDivElement>(null);

  const errorState = usePlayer(selectError);

  const [core] = useState(() => new ErrorDialogCore());

  if (errorState) core.update(errorState);

  const state = useSyncExternalStore(
    (cb) => core.state.subscribe(cb),
    () => core.state.current,
    () => core.state.current
  );

  // Focus the dialog when it becomes visible to ensure it's announced by screen readers.
  // Wait a frame for the accessibility tree to update with the dialog before focusing.
  useEffect(() => {
    if (!state.visible) return;
    requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });
  }, [state.visible]);

  if (!errorState) {
    if (__DEV__) logMissingFeature('ErrorDialog', 'error');
    return null;
  }

  return renderElement(
    'div',
    { render, className, style },
    {
      state: {
        visible: state.visible,
        onDismiss: () => errorState.dismissError(),
      },
      stateAttrMap: ErrorDialogDataAttrs,
      ref: [forwardedRef, dialogRef],
      props: [
        {
          role: 'alertdialog',
          tabIndex: -1,
        },
        elementProps,
      ],
    }
  );
});

export namespace ErrorDialog {
  export type Props = ErrorDialogProps;
  export type State = ErrorDialogRenderState;
}

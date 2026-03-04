import { ErrorDialogCore, ErrorDialogDataAttrs } from '@videojs/core';
import { applyStateDataAttrs, logMissingFeature, selectError } from '@videojs/core/dom';
import type { PropertyValues } from '@videojs/element';

import { playerContext } from '../../player/context';
import { PlayerController } from '../../player/player-controller';
import { MediaElement } from '../media-element';

export class ErrorDialogElement extends MediaElement {
  static readonly tagName = 'media-error-dialog';

  readonly #core = new ErrorDialogCore();
  readonly #state = new PlayerController(this, playerContext, selectError);

  #disconnect: AbortController | null = null;
  #wasVisible = false;

  override connectedCallback(): void {
    super.connectedCallback();

    this.#disconnect = new AbortController();

    this.#core.state.subscribe(() => this.requestUpdate(), {
      signal: this.#disconnect.signal,
    });

    if (__DEV__ && !this.#state.value) {
      logMissingFeature(this.localName, this.#state.displayName!);
    }

    // Wire dismiss button click.
    this.addEventListener(
      'click',
      (event) => {
        const target = event.target;
        if (target instanceof HTMLButtonElement) {
          this.#state.value?.dismissError();
        }
      },
      { signal: this.#disconnect.signal }
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#disconnect?.abort();
    this.#disconnect = null;
  }

  protected override update(changed: PropertyValues): void {
    super.update(changed);

    const media = this.#state.value;
    if (!media) return;

    this.#core.update(media);

    const { visible } = this.#core.state.current;
    applyStateDataAttrs(this, this.#core.state.current, ErrorDialogDataAttrs);

    // Focus the dialog when it becomes visible to ensure it's announced by screen readers.
    if (visible && !this.#wasVisible) {
      requestAnimationFrame(() => this.focus());
    }

    this.#wasVisible = visible;
  }
}

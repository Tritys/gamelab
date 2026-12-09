import { t } from '../i18n/locale.js';
export class Modal {
    constructor() {
        Object.defineProperty(this, "closeCurrent", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
    }
    get open() { return !!this.closeCurrent; }
    ask(message, yes = 'Подтвердить') {
        if (this.open)
            return Promise.resolve(false);
        const previous = document.activeElement;
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.innerHTML = t('<section class="game-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-message"><h2 id="modal-title">Подтверждение</h2><p id="modal-message"></p><div class="modal-actions"><button class="primary-button" data-no>Отмена</button><button class="primary-button" data-yes></button></div></section>');
        overlay.querySelector('#modal-message').textContent = t(message);
        const no = overlay.querySelector('[data-no]'), ok = overlay.querySelector('[data-yes]');
        ok.textContent = t(yes);
        const shell = document.querySelector('#ui-layer');
        if (shell)
            shell.inert = true;
        document.body.append(overlay);
        no.focus();
        return new Promise(resolve => {
            const finish = (value) => { if (!this.closeCurrent)
                return; this.closeCurrent = null; overlay.remove(); if (shell)
                shell.inert = false; previous?.focus(); resolve(value); };
            this.closeCurrent = () => finish(false);
            no.onclick = () => finish(false);
            ok.onclick = () => finish(true);
            overlay.onclick = e => { if (e.target === overlay)
                finish(false); };
            overlay.onkeydown = e => { if (e.key === 'Escape') {
                e.preventDefault();
                finish(false);
            }
            else if (e.key === 'Tab') {
                e.preventDefault();
                (document.activeElement === no ? ok : no).focus();
            } };
        });
    }
    destroy() { this.closeCurrent?.(); }
}

export class AudioManager {
    constructor() {
        Object.defineProperty(this, "context", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "lastSound", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
    }
    play(kind, volume) {
        if (volume <= 0)
            return;
        try {
            const Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor)
                return;
            const ctx = this.context ?? (this.context = new Ctor());
            if (kind === 'gather' && ctx.currentTime - this.lastSound < 0.045 && this.lastSound !== 0)
                return;
            this.lastSound = ctx.currentTime;
            if (ctx.state === 'suspended')
                void ctx.resume().catch(() => undefined);
            const frequencies = { gather: 560, purchase: 740, achievement: 880, event: 440, victory: 1047 };
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            const duration = kind === 'gather' ? 0.075 : 0.24;
            osc.type = 'sine';
            osc.frequency.value = frequencies[kind];
            gain.gain.setValueAtTime(Math.max(.001, volume * .07), ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + duration);
            osc.onended = () => { osc.disconnect(); gain.disconnect(); };
        }
        catch { /* Optional audio */ }
    }
    suspend() { void this.context?.suspend().catch(() => undefined); }
    destroy() { void this.context?.close().catch(() => undefined); this.context = null; }
}

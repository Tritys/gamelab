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
            const frequencies = { gather: 560, critical: 880, golden: 1318, purchase: 740, achievement: 880, event: 440, victory: 1047 };
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            const duration = kind === 'gather' ? 0.075 : kind === 'victory' ? 0.65 : 0.24;
            osc.type = kind === 'critical' || kind === 'golden' ? 'triangle' : 'sine';
            osc.frequency.value = frequencies[kind];
            if (kind === 'critical' || kind === 'golden' || kind === 'victory')
                osc.frequency.exponentialRampToValueAtTime(frequencies[kind] * 1.45, ctx.currentTime + duration * .75);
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
    resume() { if (this.context?.state === 'suspended')
        void this.context.resume().catch(() => undefined); }
    suspend() { void this.context?.suspend().catch(() => undefined); }
    destroy() { void this.context?.close().catch(() => undefined); this.context = null; }
}

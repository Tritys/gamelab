// A single clock for visibility, SDK pause, ads and long frame stalls.
export class SessionClock {
    constructor(lastTick, active, offline, onPaused) {
        Object.defineProperty(this, "lastTick", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: lastTick
        });
        Object.defineProperty(this, "active", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: active
        });
        Object.defineProperty(this, "offline", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: offline
        });
        Object.defineProperty(this, "onPaused", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: onPaused
        });
        Object.defineProperty(this, "reasons", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Set()
        });
        Object.defineProperty(this, "absent", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
    }
    get paused() { return this.reasons.size > 0; }
    advance(now) {
        if (this.paused)
            return;
        const from = this.lastTick;
        this.lastTick = Math.max(from, now);
        const seconds = Math.max(0, (now - from) / 1000);
        if (seconds > 60)
            this.offline(seconds, now, from);
        else if (seconds > 0)
            this.active(seconds, now);
    }
    pause(reason, now, absence = false) {
        if (this.reasons.has(reason))
            return;
        if (!this.paused)
            this.advance(now);
        this.reasons.add(reason);
        this.absent || (this.absent = absence);
        if (this.reasons.size === 1)
            this.onPaused(true);
    }
    resume(reason, now) {
        if (!this.reasons.delete(reason) || this.paused)
            return;
        const from = this.lastTick;
        this.lastTick = Math.max(from, now);
        if (this.absent && now > from)
            this.offline((now - from) / 1000, now, from);
        this.absent = false;
        this.onPaused(false);
    }
    reset(now) { this.lastTick = now; }
}

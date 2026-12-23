// The screen stays on while you cook or shop. The first way is the wake lock of the device. Some
// phones refuse it, or give it and let the screen go dark. Then a silent video keeps the screen on.

import { SilentVideo } from './silent-video';

// A lock that goes this soon is a refusal.
const REFUSED_MS = 1000;
// When you leave the app, you touched the screen just before. With no touch for this time, the
// screen went dark by itself, so the lock does not work on this device.
const NO_TOUCH_MS = 15_000;
// The video can need a few touches: one starts the recording, and the next one plays it.
const TRIES = 4;

class ScreenOn {
	// True: the two ways failed, and the screen can go dark.
	fails = $state(false);

	// More than one screen can ask at the same time, such as Cook day and its open dishes.
	private users = 0;
	private lock: WakeLockSentinel | null = null;
	private needsVideo = false;
	private video: SilentVideo | null = null;
	private tries = 0;
	private touched = 0;

	start() {
		if (this.users++) return;
		this.touched = Date.now();
		this.tries = 0;
		document.addEventListener('visibilitychange', this.onview);
		document.addEventListener('click', this.ontouch, true);
		void this.askLock();
	}

	stop() {
		if (--this.users) return;
		document.removeEventListener('visibilitychange', this.onview);
		document.removeEventListener('click', this.ontouch, true);
		const lock = this.lock;
		this.lock = null;
		void lock?.release();
		this.video?.stop();
	}

	private readonly onview = () => {
		if (document.visibilityState === 'visible') return void this.askLock();
		if (this.lock && Date.now() - this.touched > NO_TOUCH_MS) this.needsVideo = true;
	};

	private readonly ontouch = () => {
		this.touched = Date.now();
		if (this.needsVideo) void this.playVideo();
		else void this.askLock();
	};

	private async askLock() {
		if (this.lock || !this.users || document.visibilityState !== 'visible') return;
		const lock = await this.request();
		if (!lock) return void (this.needsVideo = true);
		// Two calls can wait for a lock at the same time, or the last screen can close.
		if (!this.users || this.lock) return void lock.release();

		this.lock = lock;
		const start = Date.now();
		lock.addEventListener('release', () => {
			if (this.lock !== lock) return;
			this.lock = null;
			// The device releases the lock when the app is not in view. That is no refusal.
			if (document.visibilityState !== 'visible') return;
			if (Date.now() - start < REFUSED_MS) this.needsVideo = true;
			else void this.askLock();
		});
	}

	// Null: the device has no wake lock, or it refuses it, for example when the battery is low.
	private async request(): Promise<WakeLockSentinel | null> {
		try {
			return (await navigator.wakeLock?.request('screen')) ?? null;
		} catch {
			return null;
		}
	}

	private async playVideo() {
		this.video ??= new SilentVideo();
		if (this.video.isPlaying || this.fails) return;
		const result = await this.video.play();
		if (!this.users) return this.video.stop();
		if (result === 'plays') this.tries = 0;
		else if (result === 'fails' || ++this.tries >= TRIES) this.fails = this.lock === null;
	}
}

export const screenOn = new ScreenOn();

// It gives the function that lets the screen go off again, so that an effect can return it.
export function keepScreenOn(): () => void {
	screenOn.start();
	return () => screenOn.stop();
}

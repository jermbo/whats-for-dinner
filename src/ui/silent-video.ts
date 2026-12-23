// A short video with no picture and no sound. A phone keeps its screen on while a video plays, so
// this is the second way to keep the screen on. The plugin records it on the device, so that it
// needs no file and no package.

const CLIP_MS = 1000;
const FRAME_MS = 100;
const SIZE = 64;
const TYPES = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Null: the device cannot record a video.
async function recordClip(video: HTMLVideoElement): Promise<Blob | null> {
	if (typeof MediaRecorder === 'undefined') return null;
	const type = TYPES.find((one) => MediaRecorder.isTypeSupported(one) && video.canPlayType(one));
	const canvas = document.createElement('canvas');
	canvas.width = SIZE;
	canvas.height = SIZE;
	const paint = canvas.getContext('2d');
	if (!type || !paint) return null;

	// A video with no sound track does not keep each phone on, so the clip has a track of silence.
	const sound = new AudioContext();
	const track = sound.createMediaStreamDestination();
	const silence = sound.createGain();
	silence.gain.value = 0;
	const tone = sound.createOscillator();
	tone.connect(silence).connect(track);
	tone.start();

	// The canvas gives a frame only when its picture changes.
	let frame = 0;
	const draw = setInterval(() => {
		paint.fillStyle = frame++ % 2 ? '#000' : '#010101';
		paint.fillRect(0, 0, SIZE, SIZE);
	}, FRAME_MS);

	try {
		const picture = canvas.captureStream(1000 / FRAME_MS);
		const stream = new MediaStream([...picture.getTracks(), ...track.stream.getTracks()]);
		const recorder = new MediaRecorder(stream, { mimeType: type });
		const parts: Blob[] = [];
		recorder.addEventListener('dataavailable', (event) => parts.push(event.data));
		const stopped = new Promise((resolve) => recorder.addEventListener('stop', resolve));
		recorder.start();
		await wait(CLIP_MS);
		recorder.stop();
		await stopped;
		const clip = new Blob(parts, { type });
		return clip.size ? clip : null;
	} finally {
		clearInterval(draw);
		void sound.close();
	}
}

// waits: the device wants a touch first. fails: the device cannot play the clip.
export type PlayResult = 'plays' | 'waits' | 'fails';

export class SilentVideo {
	private readonly video = document.createElement('video');
	private clip: Promise<Blob | null> | null = null;
	private url: string | null = null;

	constructor() {
		this.video.className = 'wfd-silent-video';
		this.video.playsInline = true;
		this.video.setAttribute('aria-hidden', 'true');
		this.video.tabIndex = -1;
		// Phones do not count a video with the attribute "loop" and a short length, so the clip starts
		// again by itself.
		this.video.addEventListener('ended', () => void this.video.play().catch(() => {}));
	}

	get isPlaying() {
		return this.video.isConnected && !this.video.paused;
	}

	// Call it from a touch: a page can start sound and video only then.
	async play(): Promise<PlayResult> {
		this.clip ??= recordClip(this.video).catch(() => null);
		const clip = await this.clip;
		if (!clip) return 'fails';
		if (!this.url) {
			this.url = URL.createObjectURL(clip);
			this.video.src = this.url;
		}
		document.body.append(this.video);
		try {
			await this.video.play();
			return 'plays';
		} catch (error) {
			const isEarly = error instanceof DOMException && error.name === 'NotAllowedError';
			return isEarly ? 'waits' : 'fails';
		}
	}

	stop() {
		this.video.pause();
		this.video.remove();
	}
}

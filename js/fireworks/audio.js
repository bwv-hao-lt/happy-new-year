/*
 * Derived from NianBroken/Firework_Simulator (Apache-2.0 License).
 * Adapted for reliable iOS / in-app browser Web Audio unlock.
 */

"use strict";

const soundManager = {
	baseURL: "./audio/",
	ctx: null,
	userInteracted: false,
	preloadPromise: null,
	decodePromise: null,
	sources: {
		lift: {
			volume: 0.9,
			playbackRateMin: 0.85,
			playbackRateMax: 0.95,
			fileNames: ["lift1.mp3", "lift2.mp3", "lift3.mp3"],
		},
		burst: {
			volume: 0.95,
			playbackRateMin: 0.8,
			playbackRateMax: 0.9,
			fileNames: ["burst1.mp3", "burst2.mp3"],
		},
		burstSmall: {
			volume: 0.25,
			playbackRateMin: 0.8,
			playbackRateMax: 1,
			fileNames: ["burst-sm-1.mp3", "burst-sm-2.mp3"],
		},
		crackle: {
			volume: 0.2,
			playbackRateMin: 1,
			playbackRateMax: 1,
			fileNames: ["crackle1.mp3"],
		},
		crackleSmall: {
			volume: 0.3,
			playbackRateMin: 1,
			playbackRateMax: 1,
			fileNames: ["crackle-sm-1.mp3"],
		},
	},
	registerInteraction() {
		this.userInteracted = true;
		const ctx = this.ensureContext();
		if (ctx && ctx.state === "suspended") {
			ctx.resume().catch(() => {});
		}
		this.resumeAll();
	},
	ensureContext() {
		if (!this.ctx) {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) {
				return null;
			}
			this.ctx = new AudioCtx();
		}

		if (!this.decodePromise) {
			const ready = this.preloadPromise || this.preload();
			this.decodePromise = ready
				.then(() => this.decodeBuffers())
				.catch(() => this.decodeBuffers());
		}

		return this.ctx;
	},
	preload() {
		if (this.preloadPromise) {
			return this.preloadPromise;
		}

		const requests = [];
		const ensureSuccessfulResponse = (response) => {
			if (response.ok) {
				return response;
			}
			throw new Error(response.statusText);
		};

		Object.keys(this.sources).forEach((type) => {
			const source = this.sources[type];
			const sourceRequests = source.fileNames.map((fileName) =>
				fetch(this.baseURL + fileName)
					.then(ensureSuccessfulResponse)
					.then((response) => response.arrayBuffer())
			);

			const groupPromise = Promise.all(sourceRequests)
				.then((buffers) => {
					source.rawBuffers = buffers;
				})
				.catch(() => {
					source.rawBuffers = source.rawBuffers || [];
				});
			requests.push(groupPromise);
		});

		this.preloadPromise = Promise.all(requests);
		return this.preloadPromise;
	},
	decodeBuffers() {
		const context = this.ctx;
		if (!context) {
			return Promise.resolve();
		}

		const tasks = [];
		Object.keys(this.sources).forEach((type) => {
			const source = this.sources[type];
			const rawBuffers = source.rawBuffers || [];
			if (rawBuffers.length === 0) {
				source.buffers = source.buffers || [];
				return;
			}

			const decodeTasks = rawBuffers.map(
				(rawBuffer) =>
					new Promise((resolve, reject) => {
						context.decodeAudioData(rawBuffer.slice(0), resolve, reject);
					})
			);

			tasks.push(
				Promise.all(decodeTasks).then((buffers) => {
					source.buffers = buffers;
				})
			);
		});

		return Promise.all(tasks).catch(() => {
			Object.keys(this.sources).forEach((type) => {
				this.sources[type].buffers = this.sources[type].buffers || [];
			});
		});
	},
	pauseAll() {
		if (this.ctx && this.ctx.state === "running") {
			this.ctx.suspend().catch(() => {});
		}
	},
	resumeAll() {
		if (!this.userInteracted) {
			return;
		}

		const ctx = this.ensureContext();
		if (!ctx) {
			return;
		}

		if (ctx.state === "suspended") {
			ctx.resume().catch(() => {});
		}

		// Silent pulse unlocks iOS Safari / WKWebView audio graph immediately on gesture
		try {
			const silentBuffer = ctx.createBuffer(1, 1, 22050);
			const silentSource = ctx.createBufferSource();
			silentSource.buffer = silentBuffer;
			silentSource.connect(ctx.destination);
			silentSource.start(0);
		} catch (_) {
			// Ignore if AudioContext is not ready yet
		}
	},
	_lastSmallBurstTime: 0,
	playSound(type, scale = 1) {
		scale = MyMath.clamp(scale, 0, 1);
		if (!canPlaySoundSelector() || simSpeed < 0.95 || !this.userInteracted) {
			return;
		}

		if (type === "burstSmall") {
			const now = Date.now();
			if (now - this._lastSmallBurstTime < 24) {
				return;
			}
			this._lastSmallBurstTime = now;
		}

		const source = this.sources[type];
		if (!source) {
			return;
		}

		const ctx = this.ensureContext();
		if (!ctx || !source.buffers || source.buffers.length === 0) {
			return;
		}

		if (ctx.state === "suspended") {
			ctx.resume().catch(() => {});
		}

		const initialVolume = source.volume;
		const initialPlaybackRate = MyMath.random(source.playbackRateMin, source.playbackRateMax);
		const scaledVolume = initialVolume * scale;
		const scaledPlaybackRate = initialPlaybackRate * (2 - scale);
		const gainNode = ctx.createGain();
		gainNode.gain.value = scaledVolume;

		const buffer = MyMath.randomChoice(source.buffers);
		const bufferSource = ctx.createBufferSource();
		bufferSource.playbackRate.value = scaledPlaybackRate;
		bufferSource.buffer = buffer;
		bufferSource.connect(gainNode);
		gainNode.connect(ctx.destination);
		bufferSource.start(0);
	},
};

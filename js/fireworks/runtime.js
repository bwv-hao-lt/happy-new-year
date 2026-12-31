/*
 * Derived from NianBroken/Firework_Simulator (Apache-2.0 License).
 * Streamlined runtime for New Year 2027 personal card (no Chinese UI / settings menu).
 */

"use strict";

const IS_MOBILE = window.innerWidth <= 640;
const IS_DESKTOP = window.innerWidth > 800;
const IS_HEADER = false;
const IS_HIGH_END_DEVICE = (() => {
	const hardwareConcurrency = navigator.hardwareConcurrency;
	if (!hardwareConcurrency) {
		return false;
	}
	const minimumCoreCount = window.innerWidth <= 1024 ? 4 : 8;
	return hardwareConcurrency >= minimumCoreCount;
})();

const MAX_WIDTH = 7680;
const MAX_HEIGHT = 4320;
const GRAVITY = 0.9;

const QUALITY_LOW = 1;
const QUALITY_NORMAL = 2;
const QUALITY_HIGH = 3;

const SKY_LIGHT_NONE = 0;
const SKY_LIGHT_DIM = 1;
const SKY_LIGHT_NORMAL = 2;

const cardConfig = window.CARD_CONFIG || {};

const appConfig = {
	wordFontFamily: "'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif",
	wordPointDensity: IS_MOBILE ? 3 : 3,
	wordFontSizeMin: IS_MOBILE ? 48 : 76,
	wordFontSizeMax: IS_MOBILE ? 64 : 108,
	wordBurstInterval: 4,
};

const COLOR = {
	Red: "#ff0043",
	Green: "#14fc56",
	Blue: "#1e7fff",
	Purple: "#e60aff",
	Gold: "#ffbf36",
	White: "#ffffff",
};

const INVISIBLE = "_INVISIBLE_";
const PI_2 = Math.PI * 2;
const PI_HALF = Math.PI * 0.5;

const COLOR_CODES = Object.values(COLOR);
const COLOR_CODES_W_INVIS = [...COLOR_CODES, INVISIBLE];
const COLOR_TUPLES = COLOR_CODES.reduce((tuples, colorCode) => {
	tuples[colorCode] = {
		r: Number.parseInt(colorCode.slice(1, 3), 16),
		g: Number.parseInt(colorCode.slice(3, 5), 16),
		b: Number.parseInt(colorCode.slice(5, 7), 16),
	};
	return tuples;
}, {});

function getDefaultScaleFactor() {
	return IS_MOBILE ? 0.88 : 1;
}

let simSpeed = 1;
let stageW = window.innerWidth;
let stageH = window.innerHeight;
let quality = IS_HIGH_END_DEVICE ? QUALITY_HIGH : QUALITY_NORMAL;
let isLowQuality = quality === QUALITY_LOW;
let isNormalQuality = quality === QUALITY_NORMAL;
let isHighQuality = quality === QUALITY_HIGH;

const trailsStage = new Stage("trails-canvas");
const mainStage = new Stage("main-canvas");
const stages = [trailsStage, mainStage];

const configuredWords =
	Array.isArray(cardConfig.wordFireworks) && cardConfig.wordFireworks.length > 0
		? cardConfig.wordFireworks.slice()
		: ["2027", "Nguyệt", "1000+"];
const randomWords = configuredWords;
const wordDotCache = new Map();

const appNodes = {
	stageContainer: document.querySelector(".stage-container"),
	canvasContainer: document.querySelector(".canvas-container"),
};

const store = {
	state: {
		paused: false,
		soundEnabled: true,
		pace: "calm", // 'calm' | 'normal' | 'celebrate'
		config: {
			quality: String(quality),
			shell: "Random",
			size: IS_DESKTOP ? "3" : "2",
			wordShell: false,
			autoLaunch: true,
			finale: false,
			skyLighting: String(SKY_LIGHT_DIM),
			longExposure: false,
			scaleFactor: getDefaultScaleFactor(),
		},
	},
	setState(patch) {
		const prev = this.state;
		this.state = { ...this.state, ...patch };
		if (prev.soundEnabled !== this.state.soundEnabled || prev.paused !== this.state.paused) {
			if (canPlaySoundSelector(this.state)) {
				soundManager.resumeAll();
			} else {
				soundManager.pauseAll();
			}
		}
	},
};

let wordQueueIndex = 0;

function nextQueuedWord() {
	if (randomWords.length === 0) {
		return "";
	}
	const word = randomWords[wordQueueIndex % randomWords.length];
	wordQueueIndex += 1;
	return word;
}

const wordBurstTracker = {
	shellsSinceLastBurst: 0,
	forceNextBurst: false,
	reset() {
		this.shellsSinceLastBurst = 0;
		this.forceNextBurst = false;
	},
	queueBurst() {
		this.forceNextBurst = true;
	},
	shouldCreateBurst(shell) {
		if (shell.customWord) {
			return true;
		}
		if (!store.state.config.wordShell || shell.disableWord || !shell.comet) {
			return false;
		}
		if (shell.forceWordBurst || this.forceNextBurst) {
			this.reset();
			return true;
		}
		this.shellsSinceLastBurst += 1;
		if (this.shellsSinceLastBurst >= appConfig.wordBurstInterval) {
			this.shellsSinceLastBurst = 0;
			return true;
		}
		return false;
	},
};

function configDidUpdate() {
	quality = qualitySelector();
	isLowQuality = quality === QUALITY_LOW;
	isNormalQuality = quality === QUALITY_NORMAL;
	isHighQuality = quality === QUALITY_HIGH;
	Spark.drawWidth = quality === QUALITY_HIGH ? 0.8 : 1;
}

const isRunning = (state = store.state) => !state.paused;
const soundEnabledSelector = (state = store.state) => state.soundEnabled;
const canPlaySoundSelector = (state = store.state) => isRunning(state) && soundEnabledSelector(state);
const qualitySelector = () => Number(store.state.config.quality);
const shellNameSelector = () => store.state.config.shell;
const shellSizeSelector = () => Number(store.state.config.size);
const finaleSelector = () => store.state.config.finale;
const skyLightingSelector = () => Number(store.state.config.skyLighting);
const scaleFactorSelector = () => store.state.config.scaleFactor;

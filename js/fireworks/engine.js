/*
 * Derived from NianBroken/Firework_Simulator (Apache-2.0 License).
 * Bootstrapper & public API for the New Year 2027 card.
 */

"use strict";

let celebrationFinaleTimer = null;

function launchWordBurst(word, xNorm, yNorm) {
	const chosenWord = typeof word === "string" && word.trim() ? word.trim() : nextQueuedWord();
	const shell = new Shell(crysanthemumShell(Math.max(1.5, shellSizeSelector() - 0.5)));
	shell.customWord = chosenWord;
	shell.forceWordBurst = true;
	const x = typeof xNorm === "number" ? xNorm : 0.5 + (Math.random() * 0.16 - 0.08);
	const y = typeof yNorm === "number" ? yNorm : IS_MOBILE ? 0.58 : 0.56;
	shell.launch(x, y);
}

function triggerCelebrationSequence(durationMs) {
	const finaleMs = Number.isFinite(durationMs) ? durationMs : 12000;
	store.state.pace = "celebrate";
	store.state.config.finale = true;
	store.state.config.wordShell = true;
	store.state.config.skyLighting = String(SKY_LIGHT_NORMAL);
	autoLaunchTime = 50;

	// Immediate dramatic opening barrage
	seqSmallBarrage();

	// Sequential personalized word fireworks in the sky
	const openingWords = randomWords.slice(0, 3);
	openingWords.forEach((word, idx) => {
		setTimeout(() => {
			if (!isRunning()) return;
			const xPositions = [0.5, 0.36, 0.64];
			const yPositions = [0.62, 0.52, 0.56];
			launchWordBurst(word, xPositions[idx % xPositions.length], yPositions[idx % yPositions.length]);
		}, 900 + idx * 2400);
	});

	if (celebrationFinaleTimer) {
		clearTimeout(celebrationFinaleTimer);
	}
	celebrationFinaleTimer = setTimeout(() => {
		store.state.config.finale = false;
		store.state.pace = "normal";
	}, finaleMs);
}

window.FireworksCard = {
	unlockAudio() {
		soundManager.registerInteraction();
	},
	setSoundEnabled(enabled) {
		store.setState({ soundEnabled: Boolean(enabled) });
	},
	isSoundEnabled() {
		return Boolean(store.state.soundEnabled);
	},
	setPaused(paused) {
		store.setState({ paused: Boolean(paused) });
	},
	setPace(pace) {
		if (pace === "calm" || pace === "normal" || pace === "celebrate") {
			store.state.pace = pace;
		}
	},
	setWordShellEnabled(enabled) {
		store.state.config.wordShell = Boolean(enabled);
	},
	launchWordBurst,
	triggerCelebrationSequence,
	launchRandom() {
		launchShellFromConfig();
	},
};

function initFireworksEngine() {
	mainStage.addEventListener("pointerstart", handlePointerStart);
	mainStage.addEventListener("ticker", update);
	window.addEventListener("resize", handleResize);

	configDidUpdate();
	handleResize();
	soundManager.preload().catch(() => {});
}

initFireworksEngine();

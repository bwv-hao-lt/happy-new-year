/*
 * Derived from NianBroken/Firework_Simulator (Apache-2.0 License).
 * Clean pointer interaction: tap anywhere on the open sky to launch a firework.
 */

"use strict";

let currentFrame = 0;
let speedBarOpacity = 0;
let autoLaunchTime = 600;

function registerUserInteraction() {
	soundManager.registerInteraction();
}

function handlePointerStart(event) {
	registerUserInteraction();
	if (!isRunning()) {
		return;
	}
	if (event.onCanvas) {
		launchShellFromConfig(event);
	}
}

function handleResize() {
	const viewportWidth = window.innerWidth;
	const viewportHeight = window.innerHeight;
	const containerWidth = Math.min(viewportWidth, MAX_WIDTH);
	const containerHeight = Math.min(viewportHeight, MAX_HEIGHT);

	appNodes.stageContainer.style.width = `${containerWidth}px`;
	appNodes.stageContainer.style.height = `${containerHeight}px`;
	stages.forEach((stage) => stage.resize(containerWidth, containerHeight));

	const scaleFactor = scaleFactorSelector();
	stageW = containerWidth / scaleFactor;
	stageH = containerHeight / scaleFactor;
}

function updateGlobals(timeStep) {
	currentFrame += 1;

	if (store.state.config.autoLaunch) {
		autoLaunchTime -= timeStep;
		if (autoLaunchTime <= 0) {
			const paceMultiplier =
				store.state.pace === "calm" ? 1.85 : store.state.pace === "celebrate" ? 0.72 : 1.15;
			autoLaunchTime = startSequence() * paceMultiplier;
		}
	}
}

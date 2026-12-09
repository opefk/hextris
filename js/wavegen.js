// [Round 2 #6] 다음 블록 색 대기열 (미리보기 표시용)
var upcomingColors = [];
function peekNextColor() {
	if (upcomingColors.length === 0) upcomingColors.push(colors[randInt(0, colors.length)]);
	return upcomingColors[0];
}
function takeNextColor() {
	var c = peekNextColor();
	upcomingColors.shift();
	return c;
}

// [Round 2 #5] 첫 블록 등장까지 남은 초 (카운트다운 표시용, 표시하지 않을 때는 0)
var COUNTDOWN_SECONDS = 3;
function getFirstBlockCountdown() {
	if (gameState !== 1 || !waveone || waveone.firstBlockSpawned !== false) return 0;
	var frameMs = (settings.platform == 'mobile' ? 14 : 16.6667);
	var remainingFrames = (waveone.lastGen + waveone.nextGen - waveone.dt) / frameMs;
	var remainingSec = remainingFrames / 60;
	if (remainingSec <= 0 || remainingSec > COUNTDOWN_SECONDS) return 0;
	return Math.ceil(remainingSec);
}

function blockDestroyed() {
	if (waveone.nextGen > 1350) {
		waveone.nextGen -= 30 * settings.creationSpeedModifier;
	} else if (waveone.nextGen > 600) {
		waveone.nextGen -= 8 * settings.creationSpeedModifier;
	} else {
		waveone.nextGen = 600;
	}

	if (waveone.difficulty < 35) {
		waveone.difficulty += 0.085 * settings.speedModifier;
	} else {
		waveone.difficulty = 35;
	}
}

function waveGen(hex) {
	// [Round 1 #3] 첫 블록 등장을 늦춰 시작 안내 문구를 읽을 시간 확보 (단위: ms)
	var FIRST_BLOCK_DELAY = 2500;
	this.lastGen = FIRST_BLOCK_DELAY;
	// [Round 2 #5] 첫 블록 생성 여부 (카운트다운 표시용)
	this.firstBlockSpawned = false;
	// [Round 2 #6] 색 대기열 사용 여부 (예전 저장 게임에서는 미리보기 숨김)
	this.usesColorQueue = true;
	this.last = 0;
	this.nextGen = 2700;
	this.start = 0;
	this.colors = colors;
	this.ct = 0;
	this.hex = hex;
	this.difficulty = 1;
	this.dt = 0;
	this.update = function() {
		this.currentFunction();
		this.dt = (settings.platform == 'mobile' ? 14 : 16.6667) * MainHex.ct;
		this.computeDifficulty();
		if ((this.dt - this.lastGen) * settings.creationSpeedModifier > this.nextGen) {
			if (this.nextGen > 600) {
				this.nextGen -= 11 * ((this.nextGen / 1300)) * settings.creationSpeedModifier;
			}
		}
	};

	this.randomGeneration = function() {
		if (this.dt - this.lastGen > this.nextGen) {
			this.ct++;
			this.lastGen = this.dt;
			this.firstBlockSpawned = true;
			var fv = randInt(0, MainHex.sides);
			addNewBlock(fv, takeNextColor(), 1.6 + (this.difficulty / 15) * 3);
			var lim = 5;
			if (this.ct > lim) {
				var nextPattern = randInt(0, 3 + 21);
				// [Round 5 #13] 6방향 동시(circle) 3/24 → 1/24, 3방향 동시(halfCircle) 3/24 → 2/24로 줄이고 나머지는 1개씩(random) 유지
				if (nextPattern > 15) {
					this.ct = 0;
					this.currentFunction = this.doubleGeneration;
				} else if (nextPattern > 10) {
					this.ct = 0;
					this.currentFunction = this.crosswiseGeneration;
				} else if (nextPattern > 7) {
					this.ct = 0;
					this.currentFunction = this.spiralGeneration;
				} else if (nextPattern > 6) {
					this.ct = 0;
					this.currentFunction = this.circleGeneration;
				} else if (nextPattern > 4) {
					this.ct = 0;
					this.currentFunction = this.halfCircleGeneration;
				}
			}
		}
	};

	this.computeDifficulty = function() {
		if (this.difficulty < 35) {
			var increment;
			if (this.difficulty < 8) {
				 increment = (this.dt - this.last) / (5166667) * settings.speedModifier;
			} else if (this.difficulty < 15) {
				increment = (this.dt - this.last) / (72333333) * settings.speedModifier;
			} else {
				increment = (this.dt - this.last) / (90000000) * settings.speedModifier;
			}

			this.difficulty += increment * (1/2);
		}
	};

	this.circleGeneration = function() {
		if (this.dt - this.lastGen > this.nextGen + 500) {
			var numColors = randInt(1, 4);
			if (numColors == 3) {
				numColors = randInt(1, 4);
			}

			var colorList = [];
			nextLoop: for (var i = 0; i < numColors; i++) {
				var qc = takeNextColor();
				for (var j in colorList) {
					if (colorList[j] == qc) {
						i--;
						continue nextLoop;
					}
				}
				colorList.push(qc);
			}

			for (var i = 0; i < MainHex.sides; i++) {
				addNewBlock(i, colorList[i % numColors], 1.5 + (this.difficulty / 15) * 3);
			}

			this.ct += 15;
			this.lastGen = this.dt;
			this.shouldChangePattern(1);
		}
	};

	this.halfCircleGeneration = function() {
		if (this.dt - this.lastGen > (this.nextGen + 500) / 2) {
			var numColors = randInt(1, 3);
			var c = takeNextColor();
			var colorList = [c, c, c];
			if (numColors == 2) {
				colorList = [c, takeNextColor(), c];
			}

			var d = randInt(0, 6);
			for (var i = 0; i < 3; i++) {
				addNewBlock((d + i) % 6, colorList[i], 1.5 + (this.difficulty / 15) * 3);
			}

			this.ct += 8;
			this.lastGen = this.dt;
			this.shouldChangePattern();
		}
	};

	this.crosswiseGeneration = function() {
		if (this.dt - this.lastGen > this.nextGen) {
			var rc = takeNextColor();
			var i = randInt(0, colors.length);
			addNewBlock(i, rc, 0.6 + (this.difficulty / 15) * 3);
			addNewBlock((i + 3) % MainHex.sides, rc, 0.6 + (this.difficulty / 15) * 3);
			this.ct += 1.5;
			this.lastGen = this.dt;
			this.shouldChangePattern();
		}
	};

	this.spiralGeneration = function() {
		var dir = randInt(0, 2);
		if (this.dt - this.lastGen > this.nextGen * (2 / 3)) {
			if (dir) {
				addNewBlock(5 - (this.ct % MainHex.sides), takeNextColor(), 1.5 + (this.difficulty / 15) * (3 / 2));
			} else {
				addNewBlock(this.ct % MainHex.sides, takeNextColor(), 1.5 + (this.difficulty / 15) * (3 / 2));
			}
			this.ct += 1;
			this.lastGen = this.dt;
			this.shouldChangePattern();
		}
	};

	this.doubleGeneration = function() {
		if (this.dt - this.lastGen > this.nextGen) {
			var i = randInt(0, colors.length);
			addNewBlock(i, takeNextColor(), 1.5 + (this.difficulty / 15) * 3);
			addNewBlock((i + 1) % MainHex.sides, takeNextColor(), 1.5 + (this.difficulty / 15) * 3);
			this.ct += 2;
			this.lastGen = this.dt;
			this.shouldChangePattern();
		}
	};

	this.setRandom = function() {
		this.ct = 0;
		this.currentFunction = this.randomGeneration;
	};

	this.shouldChangePattern = function(x) {
		if (x) {
			var q = randInt(0, 4);
			this.ct = 0;
			switch (q) {
				case 0:
					this.currentFunction = this.doubleGeneration;
					break;
				case 1:
					this.currentFunction = this.spiralGeneration;
					break;
				case 2:
					this.currentFunction = this.crosswiseGeneration;
					break;
				// [Round 5 #13] 원래는 3이 나오면 패턴이 그대로 유지돼 circle이 연속으로 나왔음 → random으로 복귀
				default:
					this.setRandom();
					break;
			}
		} else if (this.ct > 8) {
			if (randInt(0, 2) === 0) {
				this.setRandom();
				return 1;
			}
		}

		return 0;
	};

	// rest of generation functions

	this.currentFunction = this.randomGeneration;
}

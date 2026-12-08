// [Round 2 #4] 회전 입력 처리 (회전 방향 설정 반영)
// Hex.rotate()는 저장된 게임(saveState)에서 예전 코드로 복원될 수 있어 입력 단계에서 방향을 뒤집음
function rotateByInput(steps) {
	if (isRotateReversed()) steps = -steps;
	var beforeAngle = MainHex.targetAngle;
	MainHex.rotate(steps);
	// [Round 3 #8] 실제로 회전했을 때만 방향 표시 (입력 제한·게임 상태로 무시된 경우 제외)
	if (MainHex.targetAngle !== beforeAngle) showRotateIndicator(steps);
}

// [Round 3 #8] 회전 방향 표시 상태 (saveState에 저장되지 않도록 MainHex가 아닌 전역 변수로 관리)
// [Round 4 #11] 게임마다 처음 ROTATE_INDICATOR_LIMIT번 회전할 때만 표시 (방향을 익히는 용도)
var ROTATE_INDICATOR_LIMIT = 8;
var rotateIndicator = { dir: 0, time: 0, count: 0, hex: null };
function showRotateIndicator(steps) {
	if (rotateIndicator.hex !== MainHex) {
		rotateIndicator.hex = MainHex;
		rotateIndicator.count = 0;
	}
	if (rotateIndicator.count >= ROTATE_INDICATOR_LIMIT) return;
	rotateIndicator.count++;
	rotateIndicator.dir = steps > 0 ? 1 : -1;
	rotateIndicator.time = Date.now();
}

// [Round 4 #10] 모바일 빠르게 내리기: 가운데 육각형을 누르고 있는 동안 블록 속도 4배 (PC ↓ 키와 동일)
// 가운데 육각형은 게임 중 회전하므로 육각형 대신 원으로 판정, 손가락으로 누르기 쉽게 범위를 1.3배로 넓힘
var FAST_DROP_TOUCH_MARGIN = 1.3;
var touchFastDrop = false;
function isInsideCenterHex(x, y) {
	var dx = x - trueCanvas.width / 2;
	var dy = y - trueCanvas.height / 2;
	return Math.sqrt(dx * dx + dy * dy) <= settings.hexWidth * FAST_DROP_TOUCH_MARGIN;
}
function startFastDrop() {
	if (settings.speedUpKeyHeld) return;
	settings.speedUpKeyHeld = true;
	touchFastDrop = true;
	window.rush *= 4;
}
function endFastDrop() {
	if (!touchFastDrop) return;
	touchFastDrop = false;
	settings.speedUpKeyHeld = false;
	window.rush /= 4;
}
document.addEventListener('touchend', endFastDrop, false);
document.addEventListener('touchcancel', endFastDrop, false);

function addKeyListeners() {
	keypress.register_combo({
		keys: "left",
		on_keydown: function() {
			if (MainHex && gameState !== 0) {
				rotateByInput(1);
			}
		}
	});

	keypress.register_combo({
		keys: "right",
		on_keydown: function() {
			if (MainHex && gameState !== 0){
				rotateByInput(-1);
			}
		}
	});
		keypress.register_combo({
		keys: "down",
		on_keydown: function() {
			var tempSpeed = settings.speedModifier;
			if (MainHex && gameState !== 0){
				//speed up block temporarily
				if(settings.speedUpKeyHeld == false){
					settings.speedUpKeyHeld = true;
					window.rush *=4;
				}
			}
			//settings.speedModifier = tempSpeed;
		},
		on_keyup:function(){
			if (MainHex && gameState !== 0){
				//speed up block temporarily
				
				window.rush /=4;
				settings.speedUpKeyHeld = false;
			}
		}	
	});
	
	keypress.register_combo({
		keys: "a",
		on_keydown: function() {
			if (MainHex && gameState !== 0) {
				rotateByInput(1);
			}
		}
	});

	keypress.register_combo({
		keys: "d",
		on_keydown: function() {
			if (MainHex && gameState !== 0){
				rotateByInput(-1);
			}
		}
	});
	
	keypress.register_combo({
		keys: "s",
		on_keydown: function() {
			var tempSpeed = settings.speedModifier;
			if (MainHex && gameState !== 0){
				//speed up block temporarily
				if(settings.speedUpKeyHeld == false){
					settings.speedUpKeyHeld = true;
					window.rush *=4;
				}
			}
			//settings.speedModifier = tempSpeed;
		},
		on_keyup:function(){
			if (MainHex && gameState !== 0){
				//speed up block temporarily
				
				window.rush /=4;
				settings.speedUpKeyHeld = false;
			}
		}	
	});
	keypress.register_combo({
		keys: "p",
		on_keydown: function(){pause();}
	});

	keypress.register_combo({
		keys: "space",
		on_keydown: function(){pause();}
	});

	keypress.register_combo({
		keys: "q",
		on_keydown: function() {
			if (devMode) toggleDevTools();
		}
	});

	keypress.register_combo({
		keys: "enter",
		on_keydown: function() {
			if (gameState==1 || importing == 1) {
				init(1);
			}
			if (gameState == 2) {
				init();
				$("#gameoverscreen").fadeOut();
			}
			if (gameState===0) {
				resumeGame();
			}
		}
	});

	$("#pauseBtn").on('touchstart mousedown', function() {
		if (gameState != 1 && gameState != -1) {
			return;
		}

		if ($('#helpScreen').is(":visible")) {
			$('#helpScreen').fadeOut(150, "linear");
		}
		pause();
		return false;
	});

	$("#colorBlindBtn").on('touchstart mousedown', function() {
	window.colors = ["#8e44ad", "#f1c40f", "#3498db", "#d35400"];

	window.hexColorsToTintedColors = {
		"#8e44ad": "rgb(229,152,102)",
		"#f1c40f": "rgb(246,223,133)",
		"#3498db": "rgb(151,201,235)",
		"#d35400": "rgb(210,180,222)"
	};

	window.rgbToHex = {
		"rgb(142,68,173)": "#8e44ad",
		"rgb(241,196,15)": "#f1c40f",
		"rgb(52,152,219)": "#3498db",
		"rgb(211,84,0)": "#d35400"
	};

	window.rgbColorsToTintedColors = {
		"rgb(142,68,173)": "rgb(229,152,102)",
		"rgb(241,196,15)": "rgb(246,223,133)",
		"rgb(52,152,219)": "rgb(151,201,235)",
		"rgb(46,204,113)": "rgb(210,180,222)"
	};
	});


	if(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
			$("#restart").on('touchstart', function() {
			init();
			canRestart = false;
			$("#gameoverscreen").fadeOut();
		});

	}
	else {
		$("#restart").on('mousedown', function() {
			init();
			canRestart = false;
			$("#gameoverscreen").fadeOut();
		});

	}
	if(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
			$("#restartBtn").on('touchstart', function() {
			init(1);
			canRestart = false;
			$("#gameoverscreen").fadeOut();
		});

	}
	else {
		$("#restartBtn").on('mousedown', function() {
			init(1);
			canRestart = false;
			$("#gameoverscreen").fadeOut();
		});


	}

}
function inside (point, vs) {
	// ray-casting algorithm based on
	// http://www.ecse.rpi.edu/Homepages/wrf/Research/Short_Notes/pnpoly.html
	
	var x = point[0], y = point[1];
	
	var inside = false;
	for (var i = 0, j = vs.length - 1; i < vs.length; j = i++) {
		var xi = vs[i][0], yi = vs[i][1];
		var xj = vs[j][0], yj = vs[j][1];
		
		var intersect = ((yi > y) != (yj > y))
			&& (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
		if (intersect) inside = !inside;
	}
	
	return inside;
};

function handleClickTap(x,y) {
	if (x < 120 && y < 83 && $('.helpText').is(':visible')) {
		showHelp();
		return;
	}
	var radius = settings.hexWidth ;
	var halfRadius = radius/2;
	var triHeight = radius *(Math.sqrt(3)/2);
	var Vertexes =[
		[radius,0],
		[halfRadius,-triHeight],
		[-halfRadius,-triHeight],
		[-radius,0],
		[-halfRadius,triHeight],
		[halfRadius,triHeight]];
	Vertexes = Vertexes.map(function(coord){ 
		return [coord[0] + trueCanvas.width/2, coord[1] + trueCanvas.height/2]});

	if (!MainHex || gameState === 0 || gameState==-1) {
		return;
	}
	// [Round 4 #10] 모바일: 가운데 육각형을 누르면 회전 대신 빠르게 내리기
	if (settings.platform == 'mobile' && isInsideCenterHex(x, y)) {
		startFastDrop();
		return;
	}
	if (x < window.innerWidth/2) {
		rotateByInput(1);
	}
	if (x > window.innerWidth/2) {
		rotateByInput(-1);
	}
}


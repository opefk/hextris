function scaleCanvas() {
	canvas.width = $(window).width();
	canvas.height = $(window).height();

	if (canvas.height > canvas.width) {
		settings.scale = (canvas.width / 800) * settings.baseScale;
	} else {
		settings.scale = (canvas.height / 800) * settings.baseScale;
	}

	trueCanvas = {
		width: canvas.width,
		height: canvas.height
	};

	if (window.devicePixelRatio) {
		var cw = $("#canvas").attr('width');
		var ch = $("#canvas").attr('height');

		$("#canvas").attr('width', cw * window.devicePixelRatio);
		$("#canvas").attr('height', ch * window.devicePixelRatio);
		$("#canvas").css('width', cw);
		$("#canvas").css('height', ch);

		trueCanvas = {
			width: cw,
			height: ch
		};

		ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
	}
    setBottomContainer();
    set_score_pos();
}

function setBottomContainer() {
    var buttonOffset = $("#buttonCont").offset().top;
    var playOffset = trueCanvas.height / 2 + 100 * settings.scale;
    var delta = buttonOffset - playOffset - 29;
    if (delta < 0) {
        $("#bottomContainer").css("margin-bottom", "-" + Math.abs(delta) + "px");
    }
}

function set_score_pos() {
    $("#container").css('margin-top', '0');
    var middle_of_container = ($("#container").height()/2 + $("#container").offset().top);
    var top_of_bottom_container = $("#buttonCont").offset().top
    var igt = $("#highScoreInGameText")
    var igt_bottom = igt.offset().top + igt[0].offsetHeight
    var target_midpoint = (top_of_bottom_container + igt_bottom)/2
    var diff = (target_midpoint-middle_of_container)
    $("#container").css("margin-top",diff + "px");
}

function toggleDevTools() {
	$('#devtools').toggle();
}

function resumeGame() {
	gameState = 1;
	hideUIElements();
	$('#pauseBtn').show();
	$('#restartBtn').hide();
	importing = 0;
	startTime = Date.now();
	setTimeout(function() {
		if ((gameState == 1 || gameState == 2) && !$('#helpScreen').is(':visible')) {
			$('#openSideBar').fadeOut(150, "linear");
		}
	}, 7000);

	checkVisualElements(0);
}

function checkVisualElements(arg) {
	if (arg && $('#openSideBar').is(":visible")) $('#openSideBar').fadeOut(150, "linear");
	if (!$('#pauseBtn').is(':visible')) $('#pauseBtn').fadeIn(150, "linear");
	$('#fork-ribbon').fadeOut(150);
	if (!$('#restartBtn').is(':visible')) $('#restartBtn').fadeOut(150, "linear");
	if ($('#buttonCont').is(':visible')) $('#buttonCont').fadeOut(150, "linear");
}

function hideUIElements() {
	$('#pauseBtn').hide();
	$('#restartBtn').hide();
	$('#startBtn').hide();
}

function init(b) {
	if(settings.ending_block && b == 1){return;}
	if (b) {
		$("#pauseBtn").attr('src',"./images/btn_pause.svg");
		if ($('#helpScreen').is(":visible")) {
			$('#helpScreen').fadeOut(150, "linear");
		}

		setTimeout(function() {
            if (gameState == 1) {
			    $('#openSideBar').fadeOut(150, "linear");
            }
			infobuttonfading = false;
		}, 7000);
		clearSaveState();
		checkVisualElements(1);
	}
	if (highscores.length === 0 ){
		$("#currentHighScore").text(0);
	}
	else {
		$("#currentHighScore").text(highscores[0])
	}
	infobuttonfading = true;
	$("#pauseBtn").attr('src',"./images/btn_pause.svg");
	hideUIElements();
	var saveState = localStorage.getItem("saveState") || "{}";
	saveState = JSONfn.parse(saveState);
	document.getElementById("canvas").className = "";
	history = {};
	importedHistory = undefined;
	importing = 0;
	score = saveState.score || 0;
	prevScore = 0;
	spawnLane = 0;
	op = 0;
	tweetblock=false;
	scoreOpacity = 0;
	gameState = 1;
	$("#restartBtn").hide();
	$("#pauseBtn").show();
	if (saveState.hex !== undefined) gameState = 1;

	settings.blockHeight = settings.baseBlockHeight * settings.scale;
	settings.hexWidth = settings.baseHexWidth * settings.scale;
	MainHex = saveState.hex || new Hex(settings.hexWidth);
	if (saveState.hex) {
		MainHex.playThrough += 1;
	}
	MainHex.sideLength = settings.hexWidth;

	var i;
	var block;
	if (saveState.blocks) {
		saveState.blocks.map(function(o) {
			if (rgbToHex[o.color]) {
				o.color = rgbToHex[o.color];
			}
		});

		for (i = 0; i < saveState.blocks.length; i++) {
			block = saveState.blocks[i];
			blocks.push(block);
		}
	} else {
		blocks = [];
	}

	gdx = saveState.gdx || 0;
	gdy = saveState.gdy || 0;
	comboTime = saveState.comboTime || 0;

	for (i = 0; i < MainHex.blocks.length; i++) {
		for (var j = 0; j < MainHex.blocks[i].length; j++) {
			MainHex.blocks[i][j].height = settings.blockHeight;
			MainHex.blocks[i][j].settled = 0;
		}
	}

	MainHex.blocks.map(function(i) {
		i.map(function(o) {
			if (rgbToHex[o.color]) {
				o.color = rgbToHex[o.color];
			}
		});
	});

	MainHex.y = -100;

	startTime = Date.now();
	waveone = saveState.wavegen || new waveGen(MainHex);

	MainHex.texts = []; //clear texts
	MainHex.delay = 15;
	hideText();
}

function addNewBlock(blocklane, color, iter, distFromHex, settled) { //last two are optional parameters
	iter *= settings.speedModifier;
	if (!history[MainHex.ct]) {
		history[MainHex.ct] = {};
	}

	history[MainHex.ct].block = {
		blocklane: blocklane,
		color: color,
		iter: iter
	};

	if (distFromHex) {
		history[MainHex.ct].distFromHex = distFromHex;
	}
	if (settled) {
		blockHist[MainHex.ct].settled = settled;
	}
	blocks.push(new Block(blocklane, color, iter, distFromHex, settled));
}

function exportHistory() {
	$('#devtoolsText').html(JSON.stringify(history));
	toggleDevTools();
}

function setStartScreen() {
	$('#startBtn').show();
	init();
	if (isStateSaved()) {
		importing = 0;
	} else {
		importing = 1;
	}

	$('#pauseBtn').hide();
	$('#restartBtn').hide();
	$('#startBtn').show();

	gameState = 0;
	requestAnimFrame(animLoop);
}

var spd = 1;

function animLoop() {
	switch (gameState) {
	case 1:
		requestAnimFrame(animLoop);
		render();
		var now = Date.now();
		var dt = (now - lastTime)/16.666 * rush;
		if (spd > 1) {
			dt *= spd;
		}

		if(gameState == 1 ){
			if(!MainHex.delay) {
				update(dt);
			}
			else{
				MainHex.delay--;
			}
		}

		lastTime = now;

		if (checkGameOver() && !importing) {
			var saveState = localStorage.getItem("saveState") || "{}";
			saveState = JSONfn.parse(saveState);
			gameState = 2;

			setTimeout(function() {
				enableRestart();
			}, 150);

			if ($('#helpScreen').is(':visible')) {
				$('#helpScreen').fadeOut(150, "linear");
			}

			if ($('#pauseBtn').is(':visible')) $('#pauseBtn').fadeOut(150, "linear");
			if ($('#restartBtn').is(':visible')) $('#restartBtn').fadeOut(150, "linear");
			if ($('#openSideBar').is(':visible')) $('.openSideBar').fadeOut(150, "linear");

			canRestart = 0;
			clearSaveState();
		}
		break;

	case 0:
		requestAnimFrame(animLoop);
		render();
		break;

	case -1:
		requestAnimFrame(animLoop);
		render();
		break;

	case 2:
		var now = Date.now();
		var dt = (now - lastTime)/16.666 * rush;
		requestAnimFrame(animLoop);
		update(dt);
		render();
		lastTime = now;
		break;

	case 3:
		requestAnimFrame(animLoop);
		fadeOutObjectsOnScreen();
		render();
		break;

	case 4:
		setTimeout(function() {
			initialize(1);
		}, 1);
		render();
		return;

	default:
		initialize();
		setStartScreen();
		break;
	}

	if (!(gameState == 1 || gameState == 2)) {
		lastTime = Date.now();
	}
}

function enableRestart() {
	canRestart = 1;
}

function isInfringing(hex) {
	for (var i = 0; i < hex.sides; i++) {
		var subTotal = 0;
		for (var j = 0; j < hex.blocks[i].length; j++) {
			subTotal += hex.blocks[i][j].deleted;
		}

		if (hex.blocks[i].length - subTotal > settings.rows) {
			return true;
		}
	}
	return false;
}

function checkGameOver() {
	for (var i = 0; i < MainHex.sides; i++) {
		if (isInfringing(MainHex)) {
			// [Round 6 #19] 신기록 여부는 이번 점수를 기록에 넣기 전에 판단
			var prevBest = highscores.length ? parseInt(highscores[0], 10) : 0;
			window.isNewRecord = score > 0 && score > prevBest;
			if (highscores.indexOf(score) == -1) {
				highscores.push(score);
			}
			writeHighScores();
			gameOverDisplay();
			return true;
		}
	}
	return false;
}

// [Round 2 #4] 회전 방향 설정 (localStorage 'rotateReverse' = '1'이면 반대 방향)
function isRotateReversed() {
	try { return localStorage.getItem('rotateReverse') === '1'; } catch (e) { return false; }
}
function rotateDirLabel() {
	var left = settings.platform != 'mobile' ? '← 키' : '왼쪽 터치';
	return '회전 방향: ' + left + ' = ' + (isRotateReversed() ? '시계 방향 ↻' : '반시계 방향 ↺');
}

// [Round 6 #18] 색약 모드 (localStorage 'colorBlind' = '1')
// 원작에 색약용 색 코드는 있었지만 버튼이 HTML에 없어 쓸 수 없었고, 연한 색 매핑도 잘못돼 있었음
var NORMAL_COLORS = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71"];
var COLORBLIND_COLORS = ["#8e44ad", "#f1c40f", "#3498db", "#d35400"];
function isColorBlind() {
	try { return localStorage.getItem('colorBlind') === '1'; } catch (e) { return false; }
}
function colorModeLabel() {
	return '색약 모드: ' + (isColorBlind() ? '켜짐' : '꺼짐');
}
function applyColorMode() {
	window.colors = (isColorBlind() ? COLORBLIND_COLORS : NORMAL_COLORS).slice();
	// 두 모드의 색을 모두 등록해 두어, 게임 중에 바꿔도 이미 쌓인 블록이 정상적으로 그려지게 함
	hexColorsToTintedColors["#8e44ad"] = "rgb(210,180,222)";
	hexColorsToTintedColors["#d35400"] = "rgb(229,152,102)";
	rgbToHex["rgb(142,68,173)"] = "#8e44ad";
	rgbToHex["rgb(211,84,0)"] = "#d35400";
	rgbColorsToTintedColors["rgb(142,68,173)"] = "rgb(210,180,222)";
	rgbColorsToTintedColors["rgb(211,84,0)"] = "rgb(229,152,102)";
	// 미리 뽑아 둔 다음 블록 색(#6)은 이전 모드 색일 수 있어 비움
	upcomingColors = [];
}

// [Round 6 #19] 게임별 통계 (saveState에 저장되지 않도록 전역 변수, 새 게임이면 MainHex가 바뀌어 초기화)
var gameStats = { hex: null, cleared: 0, maxCombo: 1 };
function getGameStats() {
	if (gameStats.hex !== MainHex) {
		gameStats.hex = MainHex;
		gameStats.cleared = 0;
		gameStats.maxCombo = 1;
	}
	return gameStats;
}

function showHelp() {
	if ($('#openSideBar').attr('src') == './images/btn_back.svg') {
		$('#openSideBar').attr('src', './images/btn_help.svg');
		if (gameState != 0 && gameState != -1 && gameState != 2) {
			$('#fork-ribbon').fadeOut(150, 'linear');
		}
	} else {
		$('#openSideBar').attr('src', './images/btn_back.svg');
		if (gameState == 0 && gameState == -1 && gameState == 2) {
			$('#fork-ribbon').fadeIn(150, 'linear');
		}
	}

		$("#inst_main_body").html(
		"<div id='instructions_head'>게임 방법</div>" +
		"<p><b>🎯 목표</b><br>가운데 육각형에 쌓이는 블록이 <b>바깥쪽 회색 육각형 밖으로 넘치지 않게</b> 막는 게임이에요.</p>" +
		"<p><b>🕹️ 조작</b><br>" + (settings.platform != 'mobile'
			? "키보드 <b>← → 방향키</b>로 가운데 육각형을 돌려요.<br><b>↓ 방향키</b>를 누르면 블록이 빨리 떨어져요.<br><b>P</b> 또는 <b>스페이스바</b>: 일시정지 · <b>Enter</b>: 시작 / 처음부터 다시"
			: "<b>화면 왼쪽 / 오른쪽</b>을 눌러 가운데 육각형을 돌려요.<br><b>가운데 육각형을 꾹 누르고 있으면</b> 블록이 빨리 떨어져요.") + "</p>" +
		"<p><b>⭐ 점수</b><br><b>같은 색</b> 블록이 <b>3개 이상</b> 붙으면 사라지고 점수를 얻어요.</p>" +
		"<p><b>🔥 콤보</b><br>블록을 없애면 바깥 육각형에 <b>색깔 선</b>이 생겨요.<br>선이 <b>다 사라지기 전에</b> 또 없애면 콤보! 점수가 <b>2배, 3배</b>로 늘어요.</p>" +
		"<div style='text-align:center;'><svg width='120' height='104' viewBox='0 0 120 104'>" +
			"<polygon points='110,52 85,8.7 35,8.7 10,52 35,95.3 85,95.3' fill='#bdc3c7'/>" +
			"<polygon points='78,52 69,36.4 51,36.4 42,52 51,67.6 69,67.6' fill='#2c3e50'/>" +
			"<polyline points='10,52 35,95.3 85,95.3 110,52' fill='none' stroke='#2ecc71' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/>" +
		"</svg></div>" +
		"<div style='text-align:center;'><button id='rotateDirBtn'>" + rotateDirLabel() + "</button></div>" +
		"<div style='text-align:center;'><button id='colorModeBtn'>" + colorModeLabel() + "</button></div>" +
		"<div style='text-align:center;'><button id='helpCloseBtn'>알겠어요!</button></div>" +
		"<hr><p id='afterhr'></p>원작: <a href='https://github.com/Hextris/hextris' target='_blank'>Hextris</a> by <a href='http://loganengstrom.com' target='_blank'>Logan Engstrom</a> & <a href='http://github.com/garrettdreyfus' target='_blank'>Garrett Finucane</a> (GPL v3)"
	);
	if (gameState == 1) {
		pause();
	}

	if($("#pauseBtn").attr('src') == "./images/btn_pause.svg" && gameState != 0 && !infobuttonfading) {
		return;
	}

	$("#openSideBar").fadeIn(150,"linear");
	$('#helpScreen').fadeToggle(150, "linear");
}
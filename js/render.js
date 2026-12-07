function render() {
	var grey = '#bdc3c7';
	if (gameState === 0) {
		grey = "rgb(220, 223, 225)";
	}
	
	ctx.clearRect(0, 0, trueCanvas.width, trueCanvas.height);
	clearGameBoard();
	if (gameState === 1 || gameState === 2 || gameState === -1 || gameState === 0) {
		if (op < 1) {
			op += 0.01;
		}
		ctx.globalAlpha = op;
		drawPolygon(trueCanvas.width / 2 , trueCanvas.height / 2 , 6, (settings.rows * settings.blockHeight) * (2/Math.sqrt(3)) + settings.hexWidth, 30, grey, false,6);
		drawTimer();
		ctx.globalAlpha = 1;
	}

	var i;
	for (i = 0; i < MainHex.blocks.length; i++) {
		for (var j = 0; j < MainHex.blocks[i].length; j++) {
			var block = MainHex.blocks[i][j];
			block.draw(true, j);
		}
	}
	for (i = 0; i < blocks.length; i++) {
		blocks[i].draw();
	}

	MainHex.draw();
	if (gameState ==1 || gameState ==-1 || gameState === 0) {
		drawScoreboard();
	}

	// [Round 2 #6] 다음 블록 미리보기
	if (gameState === 1 && waveone && waveone.usesColorQueue) {
		drawNextBlockPreview();
	}

		// [Round 3 #8] 회전 방향 화살표
	if (gameState === 1) {
		drawRotateIndicator();
	}

	for (i = 0; i < MainHex.texts.length; i++) {
		var alive = MainHex.texts[i].draw();
		if(!alive){
			MainHex.texts.splice(i,1);
			i--;
		}
	}

	if ((MainHex.ct < 650 && (gameState !== 0) && !MainHex.playThrough)) {
		if (MainHex.ct > (650 - 50)) {
			ctx.globalAlpha = (50 - (MainHex.ct - (650 - 50)))/50;
		}

		if (MainHex.ct < 50) {
			ctx.globalAlpha = (MainHex.ct)/50;
		}

		renderBeginningText();
		ctx.globalAlpha = 1;
	}

	if (gameState == -1) {
		ctx.globalAlpha = 0.9;
		ctx.fillStyle = 'rgb(236,240,241)';
		ctx.fillRect(0, 0, trueCanvas.width, trueCanvas.height);
		ctx.globalAlpha = 1;
	}

	settings.prevScale = settings.scale;
	settings.hexWidth = settings.baseHexWidth * settings.scale;
	settings.blockHeight = settings.baseBlockHeight * settings.scale;
}

function renderBeginningText() {
	var upperheight = (trueCanvas.height/2) - ((settings.rows * settings.blockHeight) * (2/Math.sqrt(3))) * (5/6);
	var lowerheight = (trueCanvas.height/2) + ((settings.rows * settings.blockHeight) * (2/Math.sqrt(3))) * (11/16);
    var mob, fontSize, input_text, action_text, score_text, score_text2;
    if(/mobile|Mobile|iOS|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        mob = true;
        input_text = '화면 왼쪽·오른쪽을 눌러';
        action_text = '육각형을 돌려요';
        score_text = '같은 색 3개 이상 붙이면';
        score_text2 = '사라지고 점수 획득!';
        fontSize = 36;
    } else {
        mob = false;
        input_text = '키보드 ← → 방향키로';
        action_text = '육각형을 돌려요';
        score_text = '같은 색 3개 이상 붙이면';
        score_text2 = '사라지고 점수 획득!';
        fontSize = 32;
    }
	// [Round 1 #2] 글자가 커져도 줄이 겹치지 않도록 줄 간격을 글자 크기에 비례하게 계산
	var lineHeight = fontSize * 1.25 * settings.scale;
	var x = (trueCanvas.width)/2 + 2 * settings.scale;
	var actionY = upperheight + 33 * settings.scale;
	renderText(x, actionY - lineHeight, fontSize, '#2c3e50', input_text);
	renderText(x, actionY, fontSize, '#2c3e50', action_text);
    if (!mob) {
	    drawKey("", x - 2.5, upperheight + 38 * settings.scale);
    }

	renderText(x, lowerheight, fontSize, '#2c3e50', score_text);
	renderText(x, lowerheight + lineHeight, fontSize, '#2c3e50', score_text2);
}

function drawKey(key, x, y) {
	ctx.save();
	switch (key) {
		case "left":
			ctx.translate(x, y + settings.scale * 13);
			ctx.rotate(3.14159);
			ctx.font = "20px Fontawesome";
			ctx.scale(settings.scale, settings.scale);
			ctx.fillText(String.fromCharCode("0xf04b"), 0, 0);
			break;
		case "right":
			ctx.font = "20px Fontawesome";
			ctx.translate(x , y + settings.scale * 27.5);
			ctx.scale(settings.scale, settings.scale);
			ctx.fillText(String.fromCharCode("0xf04b"), 0, 0);
			break;
		
		default:
			drawKey("left", x - 5, y);
			drawKey("right", x + 5, y);
	}
	ctx.restore();
}

// [Round 2 #6] 화면 오른쪽 위에 다음 블록 색 표시
// [Round 3 #9] 모바일은 화면 너비 기준 scale이 작아 미리보기가 작게 보여 크기 확대
function drawNextBlockPreview() {
	var k = (settings.platform == 'mobile') ? 1.8 : 1;
	var x = trueCanvas.width - 50 * settings.scale * k;
	var y = 60 * settings.scale * k;
	renderText(x, y - 32 * settings.scale * k, 16 * k, '#7f8c8d', '다음');
	drawPolygon(x, y, 6, 18 * settings.scale * k, 30, peekNextColor(), 0, 'rgba(0,0,0,0)');
}

// [Round 3 #8] 회전할 때 바깥 육각형 위쪽에 회전 방향 화살표를 잠깐 표시
var ROTATE_INDICATOR_MS = 400;
function drawRotateIndicator() {
	var elapsed = Date.now() - rotateIndicator.time;
	if (rotateIndicator.dir === 0 || elapsed > ROTATE_INDICATOR_MS) return;

	var cx = trueCanvas.width / 2;
	var cy = trueCanvas.height / 2;
	var r = (settings.rows * settings.blockHeight) * (2 / Math.sqrt(3)) + settings.hexWidth + 25 * settings.scale;
	var ccw = rotateIndicator.dir > 0;
	var start = -Math.PI / 2;
	var end = ccw ? start - Math.PI / 3 : start + Math.PI / 3;

	ctx.save();
	ctx.globalAlpha = 1 - elapsed / ROTATE_INDICATOR_MS;
	ctx.strokeStyle = '#2c3e50';
	ctx.fillStyle = '#2c3e50';
	ctx.lineWidth = 6 * settings.scale;
	ctx.lineCap = 'round';
	ctx.beginPath();
	ctx.arc(cx, cy, r, start, end, ccw);
	ctx.stroke();

	var ex = cx + r * Math.cos(end);
	var ey = cy + r * Math.sin(end);
	var dirAngle = end + (ccw ? -Math.PI / 2 : Math.PI / 2);
	var s = 14 * settings.scale;
	ctx.beginPath();
	ctx.moveTo(ex + s * Math.cos(dirAngle), ey + s * Math.sin(dirAngle));
	ctx.lineTo(ex + s * Math.cos(dirAngle + 2.5), ey + s * Math.sin(dirAngle + 2.5));
	ctx.lineTo(ex + s * Math.cos(dirAngle - 2.5), ey + s * Math.sin(dirAngle - 2.5));
	ctx.closePath();
	ctx.fill();
	ctx.restore();
}
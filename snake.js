const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const box = 20;
const canvasSize = 400;

let snake = [{x: 8*box, y: 8*box}];
let direction = "RIGHT";
let food = randomFood();
let score = 0;
let speed = 150;
let game;

let highScore = localStorage.getItem("highScore") || 0;
document.getElementById("highScore").innerText = highScore;

const eatSound = document.getElementById("eatSound");
const gameOverSound = document.getElementById("gameOverSound");

// Arrow key controls
document.addEventListener("keydown", changeDirection);
document.getElementById("restartBtn").addEventListener("click", restartGame);

// Mobile swipe
let touchStartX=0, touchStartY=0;
canvas.addEventListener("touchstart", e=> {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
});
canvas.addEventListener("touchend", e=>{
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if(Math.abs(dx) > Math.abs(dy)) {
        if(dx>0 && direction!=="LEFT") direction="RIGHT";
        else if(dx<0 && direction!=="RIGHT") direction="LEFT";
    } else {
        if(dy>0 && direction!=="UP") direction="DOWN";
        else if(dy<0 && direction!=="DOWN") direction="UP";
    }
});

function randomFood() {
    return {
        x: Math.floor(Math.random() * (canvasSize/box)) * box,
        y: Math.floor(Math.random() * (canvasSize/box)) * box
    };
}

function changeDirection(e) {
    const key = e.keyCode;
    if(key===37 && direction!=="RIGHT") direction="LEFT";
    else if(key===38 && direction!=="DOWN") direction="UP";
    else if(key===39 && direction!=="LEFT") direction="RIGHT";
    else if(key===40 && direction!=="UP") direction="DOWN";
}

function collision(head, array) {
    return array.some(segment => segment.x===head.x && segment.y===head.y);
}

function draw() {
    ctx.fillStyle="#000";
    ctx.fillRect(0,0,canvasSize,canvasSize);

    // Draw snake with gradient
    snake.forEach((seg,i)=>{
        const gradient = ctx.createLinearGradient(seg.x,seg.y,seg.x+box,seg.y+box);
        gradient.addColorStop(0,"#3b82f6");
        gradient.addColorStop(1,"#8b5cf6");
        ctx.fillStyle = i===0 ? "#22c55e" : gradient;
        ctx.fillRect(seg.x, seg.y, box, box);
        ctx.strokeStyle="#000";
        ctx.strokeRect(seg.x, seg.y, box, box);
    });

    // Animate food
    const time = Date.now() * 0.005;
    const pulse = 5*Math.sin(time);
    ctx.fillStyle="#f59e0b";
    ctx.fillRect(food.x + pulse/2, food.y + pulse/2, box - pulse, box - pulse);

    let snakeX = snake[0].x;
    let snakeY = snake[0].y;

    if(direction==="LEFT") snakeX -= box;
    if(direction==="RIGHT") snakeX += box;
    if(direction==="UP") snakeY -= box;
    if(direction==="DOWN") snakeY += box;

    // Eat food
    if(snakeX===food.x && snakeY===food.y){
        score++;
        eatSound.play();
        document.getElementById("score").innerText = score;
        if(score%5===0 && speed>50){
            speed-=10;
            clearInterval(game);
            game = setInterval(draw,speed);
        }
        food = randomFood();
    } else snake.pop();

    const newHead = {x:snakeX,y:snakeY};

    if(snakeX<0 || snakeX>=canvasSize || snakeY<0 || snakeY>=canvasSize || collision(newHead,snake)){
        gameOverSound.play();
        alert(`Game Over! Score: ${score}`);
        if(score>highScore){
            highScore = score;
            localStorage.setItem("highScore", highScore);
            document.getElementById("highScore").innerText = highScore;
        }
        clearInterval(game);
        return;
    }

    snake.unshift(newHead);
}

function restartGame(){
    snake=[{x:8*box, y:8*box}];
    direction="RIGHT";
    food=randomFood();
    score=0;
    speed=150;
    document.getElementById("score").innerText=score;
    clearInterval(game);
    game=setInterval(draw,speed);
}

game=setInterval(draw,speed);
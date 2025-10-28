// uwu.js

document.body.style.backgroundColor = "#f8d3e0";
document.body.style.fontFamily = "'Comic Sans MS', cursive, sans-serif";
document.body.style.textAlign = "center";

const title = document.createElement("h1");
title.innerText = "Cute Color Game!";
title.style.color = "#ff6f61";
document.body.appendChild(title);

const startButton = document.createElement("button");
startButton.innerText = "Start Game";
startButton.style.padding = "10px 20px";
startButton.style.backgroundColor = "#ffb3c1";
startButton.style.border = "none";
startButton.style.borderRadius = "5px";
startButton.style.cursor = "pointer";
document.body.appendChild(startButton);

const colors = ["#ffb3c1", "#ff6f61", "#ffccf9", "#ffebd1", "#d1c6ff"];
let score = 0;
let timer;
let timeLeft = 30; // Game duration in seconds

startButton.onclick = function() {
    score = 0;
    timeLeft = 30;
    startGame();
};

function startGame() {
    const colorBox = document.createElement("div");
    colorBox.style.width = "200px";
    colorBox.style.height = "200px";
    colorBox.style.margin = "20px auto";
    colorBox.style.backgroundColor = getRandomColor();
    colorBox.onclick = function() {
        score++;
        colorBox.style.backgroundColor = getRandomColor();
    };
    document.body.appendChild(colorBox);
    
    timer = setInterval(function() {
        timeLeft--;
        if (timeLeft <= 0) {
            clearInterval(timer);
            alert("Game Over! Your score: " + score);
            document.body.removeChild(colorBox);
        }
    }, 1000);
}

function getRandomColor() {
    return colors[Math.floor(Math.random() * colors.length)];
}
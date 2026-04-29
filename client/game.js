const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 640;
canvas.height = 360;

const socket = new WebSocket("ws://localhost:3001");

let myId = null;
let players = {};

const keys = {};

window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.speed = 2;
    }

    update() {
        if (!this.isLocal) return;

        if (keys["w"]) this.y -= this.speed;
        if (keys["s"]) this.y += this.speed;
        if (keys["a"]) this.x -= this.speed;
        if (keys["d"]) this.x += this.speed;

        socket.send(JSON.stringify({
            type: "move",
            x: this.x,
            y: this.y
        }));
    }

    draw() {
        ctx.fillStyle = this.isLocal ? "#4ade80" : "#60a5fa";
        ctx.fillRect(this.x, this.y, 16, 16);
    }
}

socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "init") {
        myId = data.id;

        for (let id in data.players) {
            players[id] = new Player(
                data.players[id].x,
                data.players[id].y
            );
            players[id].isLocal = id === myId;
        }
    }

    if (data.type === "state") {
        for (let id in data.players) {
            if (!players[id]) {
                players[id] = new Player(0, 0);
            }

            if (id !== myId) {
                players[id].x = data.players[id].x;
                players[id].y = data.players[id].y;
            }
        }
    }
};

function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let id in players) {
        players[id].update();
        players[id].draw();
    }

    requestAnimationFrame(loop);
}

loop();

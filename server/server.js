const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 3001 });

let players = {};

wss.on("connection", (ws) => {
    const id = Math.random().toString(36).substr(2, 9);

    players[id] = { x: 100, y: 100 };

    ws.send(JSON.stringify({
        type: "init",
        id,
        players
    }));

    ws.on("message", (message) => {
        const data = JSON.parse(message);

        if (data.type === "move") {
            players[id].x = data.x;
            players[id].y = data.y;
        }
    });

    ws.on("close", () => {
        delete players[id];
    });
});

setInterval(() => {
    const payload = JSON.stringify({
        type: "state",
        players
    });

    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
        }
    });
}, 50);

console.log("Server running on ws://localhost:3001");

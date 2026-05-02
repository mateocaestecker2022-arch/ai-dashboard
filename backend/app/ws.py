import json
from fastapi import WebSocket

_connections: list[WebSocket] = []


async def broadcast(data: dict):
    dead = []
    for ws in _connections:
        try:
            await ws.send_text(json.dumps(data))
        except Exception:
            dead.append(ws)
    for ws in dead:
        _connections.remove(ws)


def register(ws: WebSocket):
    _connections.append(ws)


def unregister(ws: WebSocket):
    if ws in _connections:
        _connections.remove(ws)

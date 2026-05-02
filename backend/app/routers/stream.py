from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.ws import register, unregister

router = APIRouter(tags=["stream"])


@router.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    register(ws)
    try:
        while True:
            await ws.receive_text()  # garde la connexion vivante
    except WebSocketDisconnect:
        unregister(ws)

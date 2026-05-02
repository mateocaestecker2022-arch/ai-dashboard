from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routers import collect, traces, metrics, stream

app = FastAPI(title="AI Dashboard", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await init_db()


app.include_router(collect.router)
app.include_router(traces.router)
app.include_router(metrics.router)
app.include_router(stream.router)


@app.get("/health")
def health():
    return {"status": "ok"}

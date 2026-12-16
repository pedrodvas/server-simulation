from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from server_simulation.backend.database import pool
from server_simulation.backend.schemas import Item

@asynccontextmanager
async def lifespan(app: FastAPI):
    await pool.open()
    yield
    await pool.close()

app = FastAPI(title="KV Simulator API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/items", response_model=list[Item])
async def get_all_items():
    async with pool.connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                "SELECT item_key, item_value FROM items;"
                )
            rows = await cur.fetchall()
            return [Item(item_key=row[0], item_value=row[1]) for row in rows]

@app.get("/items/{key}", response_model=Item)
async def get_item(key: str):
    async with pool.connection() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT item_key, item_value FROM items " \
                    "WHERE item_key = %s;", (key,)
                    )
                row = await cur.fetchone()
                if row is None:
                    raise HTTPException(status_code=404, detail="Key not found")
                return Item(item_key=row[0], item_value=row[1])

@app.post("/items", response_model=Item)
async def upsert_item(item: Item):
    async with pool.connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """
                INSERT INTO items (item_key, item_value)
                VALUES (%s, %s)
                ON CONFLICT (item_key)
                DO UPDATE SET item_value = EXCLUDED.item_value;
                """,
                (item.item_key, item.item_value),
            )
            return item
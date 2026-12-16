from psycopg_pool import AsyncConnectionPool

DATABASE_URL = "postgresql://dev_user:dev_user@localhost:5432/kv_simulator"

pool = AsyncConnectionPool(conninfo=DATABASE_URL, open=False, min_size=2, max_size=10)
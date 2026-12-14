from pydantic import BaseModel

class Item(BaseModel):
    item_key: str
    item_value: str
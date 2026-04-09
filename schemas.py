from pydantic import BaseModel
from typing import Optional

class StudentCreate(BaseModel):
    name:  str
    age:   int
    email: str
    city:  Optional[str]   = None
    score: Optional[float] = None

class StudentResponse(BaseModel):
    id:    int
    name:  str
    age:   int
    email: str
    city:  Optional[str]
    score: Optional[float]
    class Config:
        from_attributes = True

class StudentUpdate(BaseModel):
    name:  Optional[str]   = None
    age:   Optional[int]   = None
    email: Optional[str]   = None
    city:  Optional[str]   = None
    score: Optional[float] = None
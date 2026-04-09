from sqlalchemy import Column, Integer, String, Float
from database import Base

class Student(Base):
    __tablename__ = 'students'
    id    = Column(Integer, primary_key=True, index=True)
    name  = Column(String,  nullable=False)
    age   = Column(Integer, nullable=False)
    email = Column(String,  unique=True, nullable=False)
    city  = Column(String,  nullable=True)
    score = Column(Float,   nullable=True)
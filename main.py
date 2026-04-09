from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import crud, models, schemas
from database import engine, SessionLocal

# This line creates the table in pgAdmin automatically
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Add CORS so React can connect later
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get('/students/summary')
def get_summary(db: Session = Depends(get_db)):
    all_students = crud.get_all_students(db=db)
    if not all_students: return {'total': 0}
    scores = [s.score for s in all_students if s.score is not None]
    return {
        'total_students': len(all_students),
        'average_score': round(sum(scores)/len(scores), 2) if scores else None,
        'highest_score': max(scores) if scores else None,
        'lowest_score':  min(scores) if scores else None
    }

@app.get('/students/search/city', response_model=List[schemas.StudentResponse])
def search_by_city(city: str, db: Session = Depends(get_db)):
    return crud.get_students_by_city(db=db, city=city)

@app.get('/students', response_model=List[schemas.StudentResponse])
def get_students(db: Session = Depends(get_db)):
    return crud.get_all_students(db=db)

@app.post('/students', response_model=schemas.StudentResponse)
def create_student(student: schemas.StudentCreate, db: Session = Depends(get_db)):
    return crud.create_student(db=db, student=student)

@app.get('/students/{student_id}', response_model=schemas.StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db)):
    student = crud.get_student(db=db, student_id=student_id)
    if student is None:
        raise HTTPException(status_code=404, detail='Student not found')
    return student

@app.put('/students/{student_id}', response_model=schemas.StudentResponse)
def update_student(student_id: int, updates: schemas.StudentUpdate, db: Session = Depends(get_db)):
    student = crud.update_student(db=db, student_id=student_id, updates=updates)
    if student is None:
        raise HTTPException(status_code=404, detail='Student not found')
    return student

@app.delete('/students/{student_id}')
def delete_student(student_id: int, db: Session = Depends(get_db)):
    crud.delete_student(db=db, student_id=student_id)
    return {"message": "Deleted"}
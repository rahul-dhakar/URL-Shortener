from pathlib import Path
import secrets
import string

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, HttpUrl
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import sessionmaker, declarative_base, Session

BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = f"sqlite:///{BASE_DIR / 'urls.db'}"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class URL(Base):
    __tablename__ = "urls"
    id = Column(Integer, primary_key=True, index=True)
    original_url = Column(String, unique=True, nullable=False)
    short_code = Column(String, unique=True, index=True, nullable=False)


Base.metadata.create_all(bind=engine)


class URLRequest(BaseModel):
    original_url: HttpUrl


class URLResponse(BaseModel):
    original_url: str
    short_code: str
    short_url: str

    model_config = ConfigDict(from_attributes=True)


def generate_short_code(length: int = 6):
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


def build_short_url(request: Request, short_code: str):
    return str(request.url_for("redirect_to_original", short_code=short_code))


app = FastAPI(title="URL Shortener API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/shorten", response_model=URLResponse)
def create_short_url(payload: URLRequest, request: Request, db: Session = Depends(get_db)):
    original_url = str(payload.original_url)

    existing = db.query(URL).filter(URL.original_url == original_url).first()
    if existing:
        return {
            "original_url": existing.original_url,
            "short_code": existing.short_code,
            "short_url": build_short_url(request, existing.short_code),
        }

    short_code = generate_short_code()
    while db.query(URL).filter(URL.short_code == short_code).first():
        short_code = generate_short_code()

    new_url = URL(original_url=original_url, short_code=short_code)
    db.add(new_url)
    db.commit()
    db.refresh(new_url)

    return {
        "original_url": new_url.original_url,
        "short_code": new_url.short_code,
        "short_url": build_short_url(request, new_url.short_code),
    }


@app.get("/all", response_model=list[URLResponse])
def get_all_urls(request: Request, db: Session = Depends(get_db)):
    urls = db.query(URL).all()
    result = []
    for url in urls:
        result.append(
            {
                "original_url": url.original_url,
                "short_code": url.short_code,
                "short_url": build_short_url(request, url.short_code),
            }
        )

    return result


@app.get("/r/{short_code}")
def redirect_to_original(short_code: str, db: Session = Depends(get_db)):
    url_entry = db.query(URL).filter(URL.short_code == short_code).first()
    if not url_entry:
        raise HTTPException(status_code=404, detail="Short URL not found")
    
    return RedirectResponse(url=url_entry.original_url)


@app.delete("/delete/{short_code}")
def delete_url(short_code: str, db: Session = Depends(get_db)):
    url = db.query(URL).filter(URL.short_code == short_code).first()
    if not url:
        raise HTTPException(status_code=404, detail="URL not found")
    
    db.delete(url)
    db.commit()
    return {"message": "URL deleted successfully"}

frontend_build = BASE_DIR / "frontend" / "build"
if (frontend_build / "index.html").exists():
    app.mount("/", StaticFiles(directory=frontend_build, html=True), name="frontend")

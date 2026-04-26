from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend import models, schemas
from backend.database import get_db
from backend.services import awareness_payload, record_interaction


router = APIRouter(prefix="/track", tags=["tracking"])


def get_email_by_token(db: Session, token: str) -> models.Email:
    email = db.scalar(select(models.Email).where(models.Email.tracking_token == token))
    if email is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tracking token not found.")
    return email


@router.get("/click", response_model=schemas.TrackClickResponse)
def track_click(token: str = Query(...), db: Session = Depends(get_db)):
    email = get_email_by_token(db, token)
    record_interaction(db, email, "clicked", details="User visited the fake login page.")
    db.commit()
    db.refresh(email)
    return {
        "campaign_name": email.campaign.name,
        "fake_page_title": email.campaign.fake_page_title,
        "email_subject": email.subject,
        "employee_email": email.recipient.email,
        "cta_label": email.link_label,
    }


@router.post("/credentials", response_model=schemas.AwarenessResponse)
def track_credentials(payload: schemas.TrackCredentialsRequest, db: Session = Depends(get_db)):
    email = get_email_by_token(db, payload.token)
    record_interaction(
        db,
        email,
        "credentials_submitted",
        captured_username=payload.username,
        captured_password=payload.password,
        details="Credentials captured in simulated phishing page.",
    )
    response = awareness_payload(db, email)
    db.commit()
    return response


@router.get("/awareness/{token}", response_model=schemas.AwarenessResponse)
def get_awareness(token: str, db: Session = Depends(get_db)):
    email = get_email_by_token(db, token)
    response = awareness_payload(db, email)
    db.commit()
    return response

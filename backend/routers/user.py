from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend import models, schemas
from backend.database import get_db
from backend.security import get_current_user
from backend.services import record_interaction


router = APIRouter(prefix="/user", tags=["user"])


def build_email_payload(db: Session, email: models.Email) -> dict:
    risk = db.scalar(
        select(models.RiskScore).where(
            models.RiskScore.user_id == email.recipient_id,
            models.RiskScore.campaign_id == email.campaign_id,
        )
    )
    return {
        "id": email.id,
        "campaign_id": email.campaign_id,
        "campaign_name": email.campaign.name,
        "subject": email.subject,
        "sender_name": email.sender_name,
        "sender_email": email.sender_email,
        "created_at": email.created_at,
        "opened_at": email.opened_at,
        "clicked_at": email.clicked_at,
        "credentials_captured_at": email.credentials_captured_at,
        "risk_level": risk.level if risk else "Low",
    }


@router.get("/inbox", response_model=list[schemas.InboxEmailSummary])
def get_inbox(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    emails = db.execute(
        select(models.Email)
        .where(models.Email.recipient_id == current_user.id)
        .order_by(models.Email.created_at.desc())
    ).scalars().all()
    return [build_email_payload(db, email) for email in emails]


@router.post("/inbox/{email_id}/open", response_model=schemas.InboxEmailDetail)
def open_email(
    email_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    email = db.get(models.Email, email_id)
    if email is None or email.recipient_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Email not found.")

    record_interaction(db, email, "opened", details="User opened the simulated email in the inbox.")
    db.commit()
    db.refresh(email)

    payload = build_email_payload(db, email)
    payload.update(
        {
            "body": email.body,
            "link_label": email.link_label,
            "tracking_token": email.tracking_token,
            "fake_page_title": email.campaign.fake_page_title,
        }
    )
    return payload


@router.get("/risk", response_model=schemas.UserRiskResponse)
def get_user_risk(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    scores_query = db.execute(
        select(models.RiskScore, models.Campaign)
        .join(models.Campaign, models.RiskScore.campaign_id == models.Campaign.id)
        .where(models.RiskScore.user_id == current_user.id)
        .order_by(models.RiskScore.numeric_score.desc(), models.RiskScore.updated_at.desc())
    ).all()
    scores = [
        {
            "id": risk.id,
            "campaign_id": campaign.id,
            "campaign_name": campaign.name,
            "level": risk.level,
            "numeric_score": risk.numeric_score,
            "summary": risk.summary,
            "updated_at": risk.updated_at,
        }
        for risk, campaign in scores_query
    ]

    recent_activity_query = db.execute(
        select(models.Interaction, models.Campaign, models.Email)
        .join(models.Campaign, models.Interaction.campaign_id == models.Campaign.id)
        .join(models.Email, models.Interaction.email_id == models.Email.id)
        .where(models.Interaction.user_id == current_user.id)
        .order_by(models.Interaction.created_at.desc())
    ).all()
    recent_activity = [
        {
            "id": interaction.id,
            "interaction_type": interaction.interaction_type,
            "created_at": interaction.created_at,
            "campaign_name": campaign.name,
            "email_subject": email.subject,
            "captured_username": interaction.captured_username,
        }
        for interaction, campaign, email in recent_activity_query
    ]

    if scores:
        overall_level = scores[0]["level"]
        overall_score = scores[0]["numeric_score"]
    else:
        overall_level = "Low"
        overall_score = 0

    return {
        "overall_level": overall_level,
        "overall_score": overall_score,
        "scores": scores,
        "recent_activity": recent_activity,
    }

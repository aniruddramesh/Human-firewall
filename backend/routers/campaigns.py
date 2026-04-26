from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend import models, schemas
from backend.database import get_db
from backend.security import get_current_admin
from backend.services import build_tracking_url, create_email_from_campaign, initialize_risk_score


router = APIRouter(tags=["campaigns"])


@router.post("/campaign/create", response_model=schemas.CampaignRead, status_code=status.HTTP_201_CREATED)
def create_campaign(
    payload: schemas.CampaignCreateRequest,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_admin),
):
    campaign = models.Campaign(
        name=payload.name,
        description=payload.description,
        subject=payload.subject,
        sender_name=payload.sender_name,
        sender_email=payload.sender_email.lower(),
        email_body=payload.email_body,
        cta_label=payload.cta_label,
        fake_page_title=payload.fake_page_title,
        active=payload.active,
        created_by_id=current_admin.id,
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.get("/campaigns", response_model=list[schemas.CampaignRead])
def list_campaigns(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    campaigns = db.execute(select(models.Campaign).order_by(models.Campaign.created_at.desc())).scalars().all()
    return campaigns


@router.post("/simulate/send", response_model=schemas.SimulationSendResponse)
def simulate_send(
    payload: schemas.SimulationSendRequest,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    campaign = db.get(models.Campaign, payload.campaign_id)
    if campaign is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found.")

    recipient_query = select(models.User).where(models.User.role == "user")
    if payload.recipient_ids:
        recipient_query = recipient_query.where(models.User.id.in_(payload.recipient_ids))
    recipients = db.execute(recipient_query.order_by(models.User.full_name.asc())).scalars().all()

    if not recipients:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No recipients selected.")

    deliveries = []
    for recipient in recipients:
        existing_email = db.scalar(
            select(models.Email).where(
                models.Email.campaign_id == campaign.id,
                models.Email.recipient_id == recipient.id,
            )
        )
        if existing_email is None:
            email = create_email_from_campaign(campaign, recipient)
            db.add(email)
            db.flush()
            initialize_risk_score(db, recipient.id, campaign.id)
            status_label = "queued"
        else:
            email = existing_email
            status_label = "already_exists"

        deliveries.append(
            {
                "email_id": email.id,
                "recipient_email": recipient.email,
                "tracking_token": email.tracking_token,
                "tracking_url": build_tracking_url(email.tracking_token, payload.frontend_base_url),
                "status": status_label,
            }
        )

    db.commit()
    return {
        "campaign_id": campaign.id,
        "campaign_name": campaign.name,
        "deliveries": deliveries,
    }

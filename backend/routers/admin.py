from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from backend import models, schemas
from backend.database import get_db
from backend.security import get_current_admin


router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=list[schemas.UserListItem])
def list_users(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    users = db.execute(
        select(models.User).where(models.User.role == "user").order_by(models.User.full_name.asc())
    ).scalars().all()
    return users


@router.get("/stats", response_model=schemas.AdminStatsResponse)
def get_admin_stats(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    total_users = db.scalar(select(func.count(models.User.id)).where(models.User.role == "user")) or 0
    total_campaigns = db.scalar(select(func.count(models.Campaign.id))) or 0
    total_simulated_emails = db.scalar(select(func.count(models.Email.id))) or 0

    click_count = (
        db.scalar(
            select(func.count(func.distinct(models.Interaction.email_id))).where(
                models.Interaction.interaction_type == "clicked"
            )
        )
        or 0
    )
    credential_count = (
        db.scalar(
            select(func.count(func.distinct(models.Interaction.email_id))).where(
                models.Interaction.interaction_type == "credentials_submitted"
            )
        )
        or 0
    )

    click_rate = round((click_count / total_simulated_emails) * 100, 2) if total_simulated_emails else 0.0
    credential_rate = (
        round((credential_count / total_simulated_emails) * 100, 2) if total_simulated_emails else 0.0
    )

    risk_scores = db.execute(
        select(models.RiskScore, models.User, models.Campaign)
        .join(models.User, models.RiskScore.user_id == models.User.id)
        .join(models.Campaign, models.RiskScore.campaign_id == models.Campaign.id)
        .order_by(models.RiskScore.numeric_score.desc(), models.User.full_name.asc())
    ).all()
    risk_breakdown = {"Low": 0, "Medium": 0, "High": 0}
    user_risks = []
    for risk_score, user, campaign in risk_scores:
        risk_breakdown[risk_score.level] = risk_breakdown.get(risk_score.level, 0) + 1
        user_risks.append(
            {
                "user_id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "campaign_name": campaign.name,
                "level": risk_score.level,
                "numeric_score": risk_score.numeric_score,
                "summary": risk_score.summary,
                "updated_at": risk_score.updated_at,
            }
        )

    recent_interactions_query = db.execute(
        select(models.Interaction, models.Campaign, models.Email)
        .join(models.Campaign, models.Interaction.campaign_id == models.Campaign.id)
        .join(models.Email, models.Interaction.email_id == models.Email.id)
        .order_by(models.Interaction.created_at.desc())
        .limit(10)
    ).all()
    recent_interactions = [
        {
            "id": interaction.id,
            "interaction_type": interaction.interaction_type,
            "created_at": interaction.created_at,
            "campaign_name": campaign.name,
            "email_subject": email.subject,
            "captured_username": interaction.captured_username,
        }
        for interaction, campaign, email in recent_interactions_query
    ]

    campaigns = db.execute(select(models.Campaign).order_by(models.Campaign.created_at.desc())).scalars().all()
    campaign_cards = []
    for campaign in campaigns:
        recipient_count = db.scalar(select(func.count(models.Email.id)).where(models.Email.campaign_id == campaign.id)) or 0
        campaign_clicks = (
            db.scalar(
                select(func.count(func.distinct(models.Interaction.email_id))).where(
                    models.Interaction.campaign_id == campaign.id,
                    models.Interaction.interaction_type == "clicked",
                )
            )
            or 0
        )
        campaign_credentials = (
            db.scalar(
                select(func.count(func.distinct(models.Interaction.email_id))).where(
                    models.Interaction.campaign_id == campaign.id,
                    models.Interaction.interaction_type == "credentials_submitted",
                )
            )
            or 0
        )
        campaign_cards.append(
            {
                "id": campaign.id,
                "name": campaign.name,
                "active": campaign.active,
                "recipient_count": recipient_count,
                "click_count": campaign_clicks,
                "credential_count": campaign_credentials,
                "created_at": campaign.created_at,
            }
        )

    return {
        "total_users": total_users,
        "total_campaigns": total_campaigns,
        "total_simulated_emails": total_simulated_emails,
        "click_rate": click_rate,
        "credential_submission_rate": credential_rate,
        "risk_breakdown": risk_breakdown,
        "recent_interactions": recent_interactions,
        "user_risks": user_risks,
        "campaigns": campaign_cards,
    }

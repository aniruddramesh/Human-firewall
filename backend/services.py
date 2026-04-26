from datetime import datetime
from secrets import token_urlsafe

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend import models


def generate_tracking_token() -> str:
    return token_urlsafe(24)


def build_tracking_url(token: str, frontend_base_url: str | None = None) -> str:
    base_url = frontend_base_url or "http://localhost:5173"
    return f"{base_url.rstrip('/')}/phish/{token}"


def calculate_risk_level(interaction_types: list[str]) -> tuple[str, int, str]:
    unique_types = set(interaction_types)
    if "credentials_submitted" in unique_types:
        return "High", 95, "Submitted credentials to the simulated phishing page."
    if "clicked" in unique_types:
        return "Medium", 60, "Clicked the phishing link but stopped before entering credentials."
    if "opened" in unique_types:
        return "Low", 20, "Opened the simulated phishing email but did not click the link."
    return "Low", 10, "Simulation delivered with no action recorded yet."


def refresh_risk_score(db: Session, user_id: int, campaign_id: int) -> models.RiskScore:
    interaction_types = db.execute(
        select(models.Interaction.interaction_type).where(
            models.Interaction.user_id == user_id,
            models.Interaction.campaign_id == campaign_id,
        )
    ).scalars().all()
    level, numeric_score, summary = calculate_risk_level(interaction_types)

    risk_score = db.scalar(
        select(models.RiskScore).where(
            models.RiskScore.user_id == user_id,
            models.RiskScore.campaign_id == campaign_id,
        )
    )
    if risk_score is None:
        risk_score = models.RiskScore(
            user_id=user_id,
            campaign_id=campaign_id,
            level=level,
            numeric_score=numeric_score,
            summary=summary,
            updated_at=datetime.utcnow(),
        )
    else:
        risk_score.level = level
        risk_score.numeric_score = numeric_score
        risk_score.summary = summary
        risk_score.updated_at = datetime.utcnow()

    db.add(risk_score)
    db.flush()
    return risk_score


def initialize_risk_score(db: Session, user_id: int, campaign_id: int) -> models.RiskScore:
    return refresh_risk_score(db, user_id, campaign_id)


def record_interaction(
    db: Session,
    email: models.Email,
    interaction_type: str,
    captured_username: str | None = None,
    captured_password: str | None = None,
    details: str | None = None,
) -> models.RiskScore:
    existing = None
    if interaction_type in {"opened", "clicked"}:
        existing = db.scalar(
            select(models.Interaction).where(
                models.Interaction.email_id == email.id,
                models.Interaction.interaction_type == interaction_type,
            )
        )

    if existing is None:
        interaction = models.Interaction(
            campaign_id=email.campaign_id,
            email_id=email.id,
            user_id=email.recipient_id,
            interaction_type=interaction_type,
            captured_username=captured_username,
            captured_password=captured_password,
            details=details,
        )
        db.add(interaction)
    else:
        interaction = existing

    now = datetime.utcnow()
    if interaction_type == "opened" and email.opened_at is None:
        email.opened_at = now
    if interaction_type == "clicked" and email.clicked_at is None:
        email.clicked_at = now
    if interaction_type == "credentials_submitted":
        email.credentials_captured_at = now
        if email.clicked_at is None:
            email.clicked_at = now

    db.add(email)
    db.flush()
    return refresh_risk_score(db, email.recipient_id, email.campaign_id)


def awareness_payload(db: Session, email: models.Email) -> dict:
    risk_score = refresh_risk_score(db, email.recipient_id, email.campaign_id)
    if risk_score.level == "High":
        message = "You submitted credentials into a simulated phishing page. In a real attack, the account would be at immediate risk."
    elif risk_score.level == "Medium":
        message = "You clicked the phishing link. That action confirms the lure was convincing and created exposure."
    else:
        message = "You reached the awareness checkpoint without submitting credentials, which limited the risk."

    return {
        "campaign_name": email.campaign.name,
        "user_email": email.recipient.email,
        "risk_level": risk_score.level,
        "risk_score": risk_score.numeric_score,
        "message": message,
        "indicators": [
            "The sender requested urgent action tied to account security.",
            "The message pushed you toward a login step through an embedded link.",
            "The domain and page context should always be verified before entering credentials.",
        ],
        "next_steps": [
            "Pause and verify the sender through a second trusted channel.",
            "Inspect the destination URL before clicking or signing in.",
            "Report suspicious messages to the security team instead of interacting with them.",
        ],
    }


def create_email_from_campaign(
    campaign: models.Campaign,
    recipient: models.User,
) -> models.Email:
    return models.Email(
        campaign_id=campaign.id,
        recipient_id=recipient.id,
        subject=campaign.subject,
        body=campaign.email_body,
        sender_name=campaign.sender_name,
        sender_email=campaign.sender_email,
        link_label=campaign.cta_label,
        tracking_token=generate_tracking_token(),
    )

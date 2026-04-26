from sqlalchemy import select
from sqlalchemy.orm import Session

from backend import models
from backend.security import get_password_hash
from backend.services import create_email_from_campaign, initialize_risk_score


def seed_database(db: Session) -> None:
    existing_user = db.scalar(select(models.User).limit(1))
    if existing_user is not None:
        demo_users = {
            "admin@humanfirewall.local": ("admin@humanfirewall.example.com", "Admin@123"),
            "alice@humanfirewall.local": ("alice@humanfirewall.example.com", "User@1234"),
            "bob@humanfirewall.local": ("bob@humanfirewall.example.com", "User@1234"),
            "admin@humanfirewall.example.com": ("admin@humanfirewall.example.com", "Admin@123"),
            "alice@humanfirewall.example.com": ("alice@humanfirewall.example.com", "User@1234"),
            "bob@humanfirewall.example.com": ("bob@humanfirewall.example.com", "User@1234"),
        }
        for lookup_email, (normalized_email, password) in demo_users.items():
            user = db.scalar(select(models.User).where(models.User.email == lookup_email))
            if user is not None:
                user.email = normalized_email
                user.password_hash = get_password_hash(password)
                db.add(user)

        legacy_campaign = db.scalar(
            select(models.Campaign).where(models.Campaign.sender_email == "it-support@corp-reset.local")
        )
        if legacy_campaign is not None:
            legacy_campaign.sender_email = "it-support@corp-reset.example.com"
            db.add(legacy_campaign)

        db.commit()
        return

    admin = models.User(
        full_name="Security Admin",
        email="admin@humanfirewall.example.com",
        password_hash=get_password_hash("Admin@123"),
        role="admin",
    )
    alice = models.User(
        full_name="Alice Walker",
        email="alice@humanfirewall.example.com",
        password_hash=get_password_hash("User@1234"),
        role="user",
    )
    bob = models.User(
        full_name="Bob Stone",
        email="bob@humanfirewall.example.com",
        password_hash=get_password_hash("User@1234"),
        role="user",
    )
    db.add_all([admin, alice, bob])
    db.flush()

    campaign = models.Campaign(
        name="Quarterly Password Expiry Drill",
        description="A credential-harvest simulation that mimics an urgent password reset request.",
        subject="Action Required: Your VPN password expires today",
        sender_name="IT Service Desk",
        sender_email="it-support@corp-reset.example.com",
        email_body=(
            "Hello team,\n\n"
            "Our monitoring system detected that your VPN password expires at the end of the day. "
            "To avoid losing access, please confirm your identity and review the password reset workflow.\n\n"
            "Use the secure access portal below and complete the request before 6:00 PM.\n\n"
            "Thank you,\n"
            "IT Service Desk"
        ),
        cta_label="Review account",
        fake_page_title="Corporate Secure Access Portal",
        active=True,
        created_by_id=admin.id,
    )
    db.add(campaign)
    db.flush()

    seeded_emails = []
    for user in [alice, bob]:
        email = create_email_from_campaign(campaign, user)
        db.add(email)
        seeded_emails.append(email)

    db.flush()

    for user in [alice, bob]:
        initialize_risk_score(db, user.id, campaign.id)

    db.commit()

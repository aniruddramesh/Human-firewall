from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    role: str
    created_at: datetime


class UserListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserRead


class CampaignCreateRequest(BaseModel):
    name: str = Field(min_length=3, max_length=160)
    description: str = Field(min_length=10)
    subject: str = Field(min_length=3, max_length=220)
    sender_name: str = Field(min_length=2, max_length=120)
    sender_email: EmailStr
    email_body: str = Field(min_length=20)
    cta_label: str = Field(min_length=2, max_length=80)
    fake_page_title: str = Field(min_length=3, max_length=160)
    active: bool = True


class CampaignRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    subject: str
    sender_name: str
    sender_email: EmailStr
    email_body: str
    cta_label: str
    fake_page_title: str
    active: bool
    created_at: datetime


class SimulationSendRequest(BaseModel):
    campaign_id: int
    recipient_ids: list[int] | None = None
    frontend_base_url: str | None = None


class SimulationResultItem(BaseModel):
    email_id: int
    recipient_email: EmailStr
    tracking_token: str
    tracking_url: str
    status: str


class SimulationSendResponse(BaseModel):
    campaign_id: int
    campaign_name: str
    deliveries: list[SimulationResultItem]


class InboxEmailSummary(BaseModel):
    id: int
    campaign_id: int
    campaign_name: str
    subject: str
    sender_name: str
    sender_email: EmailStr
    created_at: datetime
    opened_at: datetime | None
    clicked_at: datetime | None
    credentials_captured_at: datetime | None
    risk_level: str


class InboxEmailDetail(InboxEmailSummary):
    body: str
    link_label: str
    tracking_token: str
    fake_page_title: str


class InteractionRead(BaseModel):
    id: int
    interaction_type: str
    created_at: datetime
    campaign_name: str
    email_subject: str
    captured_username: str | None = None


class RiskScoreRead(BaseModel):
    id: int
    campaign_id: int
    campaign_name: str
    level: str
    numeric_score: int
    summary: str
    updated_at: datetime


class UserRiskResponse(BaseModel):
    overall_level: str
    overall_score: int
    scores: list[RiskScoreRead]
    recent_activity: list[InteractionRead]


class AdminUserRiskItem(BaseModel):
    user_id: int
    full_name: str
    email: EmailStr
    campaign_name: str
    level: str
    numeric_score: int
    summary: str
    updated_at: datetime


class CampaignSummary(BaseModel):
    id: int
    name: str
    active: bool
    recipient_count: int
    click_count: int
    credential_count: int
    created_at: datetime


class AdminStatsResponse(BaseModel):
    total_users: int
    total_campaigns: int
    total_simulated_emails: int
    click_rate: float
    credential_submission_rate: float
    risk_breakdown: dict[str, int]
    recent_interactions: list[InteractionRead]
    user_risks: list[AdminUserRiskItem]
    campaigns: list[CampaignSummary]


class TrackClickResponse(BaseModel):
    campaign_name: str
    fake_page_title: str
    email_subject: str
    employee_email: EmailStr
    cta_label: str


class TrackCredentialsRequest(BaseModel):
    token: str
    username: str = Field(min_length=1, max_length=150)
    password: str = Field(min_length=1, max_length=150)


class AwarenessResponse(BaseModel):
    campaign_name: str
    user_email: EmailStr
    risk_level: str
    risk_score: int
    message: str
    indicators: list[str]
    next_steps: list[str]

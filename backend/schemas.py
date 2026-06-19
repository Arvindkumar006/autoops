from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Customer Schemas
class CustomerBase(BaseModel):
    name: str
    email: EmailStr
    company: Optional[str] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerResponse(CustomerBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Interaction Schemas
class InteractionBase(BaseModel):
    channel: str
    message: str
    response: Optional[str] = None

class InteractionCreate(InteractionBase):
    customer_id: int
    ticket_id: Optional[int] = None

class InteractionResponse(InteractionBase):
    id: int
    customer_id: int
    ticket_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Agent Log Schemas
class AgentLogBase(BaseModel):
    step_name: str
    description: str
    status: str

class AgentLogResponse(AgentLogBase):
    id: int
    ticket_id: Optional[int] = None
    timestamp: datetime

    class Config:
        from_attributes = True


# Ticket Schemas
class TicketBase(BaseModel):
    title: str
    description: str
    category: str
    priority: str
    status: str = "open"

class TicketCreate(TicketBase):
    customer_id: int

class TicketResponse(TicketBase):
    id: int
    customer_id: int
    created_at: datetime
    resolved_at: Optional[datetime] = None
    customer: Optional[CustomerResponse] = None
    interactions: List[InteractionResponse] = []
    logs: List[AgentLogResponse] = []

    class Config:
        from_attributes = True


# Workflow Schemas
class WorkflowRunRequest(BaseModel):
    email_sender: str
    email_sender_name: Optional[str] = "Unknown"
    email_subject: str
    email_body: str

class WorkflowRunResponse(BaseModel):
    success: bool
    message: str
    customer: CustomerResponse
    ticket: TicketResponse
    analysis: dict
    logs: List[AgentLogResponse]

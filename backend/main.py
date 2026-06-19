from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import os

from .database import engine, Base, get_db
from .models import Customer, Ticket, AgentLog, Interaction
from .schemas import (
    CustomerResponse, TicketResponse, AgentLogResponse,
    WorkflowRunRequest, WorkflowRunResponse, InteractionResponse
)
from .workflow import execute_workflow

# Create DB Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AutoOps AI Backend",
    description="Autonomous workflow executor API dashboard support.",
    version="1.0.0"
)

# CORS setup for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For hackathon/local development, allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "AutoOps AI API is active. Ready to process workflows."}

@app.post("/api/workflow/run", response_model=WorkflowRunResponse)
def run_workflow_endpoint(request: WorkflowRunRequest, db: Session = Depends(get_db)):
    try:
        result = execute_workflow(
            db=db,
            email_sender=request.email_sender,
            email_sender_name=request.email_sender_name,
            email_subject=request.email_subject,
            email_body=request.email_body
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Workflow failed: {str(e)}")

@app.get("/api/customers", response_model=List[CustomerResponse])
def get_customers(db: Session = Depends(get_db)):
    return db.query(Customer).order_by(Customer.created_at.desc()).all()

@app.get("/api/tickets", response_model=List[TicketResponse])
def get_tickets(db: Session = Depends(get_db)):
    return db.query(Ticket).order_by(Ticket.created_at.desc()).all()

@app.get("/api/tickets/{ticket_id}", response_model=TicketResponse)
def get_ticket_details(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket

@app.post("/api/tickets/{ticket_id}/resolve", response_model=TicketResponse)
def resolve_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    ticket.status = "resolved"
    import datetime
    ticket.resolved_at = datetime.datetime.utcnow()
    
    # Log the action
    log = AgentLog(
        ticket_id=ticket.id,
        step_name="Manual Resolution",
        description="Ticket has been marked as resolved by operator.",
        status="SUCCESS"
    )
    db.add(log)
    db.commit()
    db.refresh(ticket)
    return ticket

@app.get("/api/logs", response_model=List[AgentLogResponse])
def get_logs(db: Session = Depends(get_db)):
    return db.query(AgentLog).order_by(AgentLog.timestamp.desc()).limit(50).all()

@app.get("/api/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_tickets = db.query(Ticket).count()
    resolved_tickets = db.query(Ticket).filter(Ticket.status == "resolved").count()
    open_tickets = db.query(Ticket).filter(Ticket.status == "open").count()
    total_customers = db.query(Customer).count()
    
    # Calculate categories counts
    billing_cnt = db.query(Ticket).filter(Ticket.category == "billing").count()
    technical_cnt = db.query(Ticket).filter(Ticket.category == "technical").count()
    sales_cnt = db.query(Ticket).filter(Ticket.category == "sales").count()
    general_cnt = db.query(Ticket).filter(Ticket.category == "general").count()
    
    # Calculate priority counts
    low_cnt = db.query(Ticket).filter(Ticket.priority == "low").count()
    medium_cnt = db.query(Ticket).filter(Ticket.priority == "medium").count()
    high_cnt = db.query(Ticket).filter(Ticket.priority == "high").count()
    urgent_cnt = db.query(Ticket).filter(Ticket.priority == "urgent").count()
    
    # Mock some performance figures
    avg_handling_reduction = "82%"
    hours_saved = total_tickets * 1.5  # Estimate 1.5 hours saved per ticket
    
    return {
        "total_tickets": total_tickets,
        "resolved_tickets": resolved_tickets,
        "open_tickets": open_tickets,
        "total_customers": total_customers,
        "avg_handling_reduction": avg_handling_reduction,
        "hours_saved": hours_saved,
        "categories": {
            "billing": billing_cnt,
            "technical": technical_cnt,
            "sales": sales_cnt,
            "general": general_cnt
        },
        "priorities": {
            "low": low_cnt,
            "medium": medium_cnt,
            "high": high_cnt,
            "urgent": urgent_cnt
        }
    }

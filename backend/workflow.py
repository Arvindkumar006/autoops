from sqlalchemy.orm import Session
from .models import Customer, Ticket, Interaction, AgentLog
from .agent import analyze_email
import datetime

def execute_workflow(db: Session, email_sender: str, email_sender_name: str, email_subject: str, email_body: str) -> dict:
    """
    Orchestrates the entire AutoOps AI autonomous workflow:
    1. Parse email using LLM or fallback rules.
    2. Retrieve or create Customer.
    3. Generate Ticket with category & priority.
    4. Save incoming and outgoing Interaction.
    5. Trigger mock Slack notification.
    6. Return result with all state updates and execution logs.
    """
    logs = []
    
    # helper to add a log step
    def add_step_log(ticket_id, step_name, description, status="SUCCESS"):
        log_entry = AgentLog(
            ticket_id=ticket_id,
            step_name=step_name,
            description=description,
            status=status,
            timestamp=datetime.datetime.utcnow()
        )
        db.add(log_entry)
        logs.append(log_entry)
        db.flush()  # get temporary ID

    try:
        # Step 1: AI Email Analysis
        analysis = analyze_email(email_subject, email_body)
        # We don't have a ticket_id yet, but we will update it later.
        
        # Step 2: Customer Intake / Verification
        customer = db.query(Customer).filter(Customer.email == email_sender.lower()).first()
        if not customer:
            customer = Customer(
                name=email_sender_name or "New Client",
                email=email_sender.lower(),
                company="External Intake"
            )
            db.add(customer)
            db.flush()
            cust_status = f"Created new Customer profile for {email_sender}."
        else:
            cust_status = f"Found existing Customer profile for {email_sender} (ID: {customer.id})."
            
        # Step 3: Ticket Creation
        ticket = Ticket(
            customer_id=customer.id,
            title=f"[{analysis['category'].upper()}] - {email_subject}",
            description=email_body,
            category=analysis['category'],
            priority=analysis['priority'],
            status="open",
            created_at=datetime.datetime.utcnow()
        )
        db.add(ticket)
        db.flush()  # get ticket.id
        
        # Now add standard logs with the actual ticket_id
        add_step_log(
            ticket_id=ticket.id,
            step_name="AI Analysis & Extraction",
            description=(
                f"Successfully analyzed email content. Category: {analysis['category']}, "
                f"Priority: {analysis['priority']}, Sentiment: {analysis['sentiment']}. "
                f"Summary: {analysis['summary']}"
            )
        )
        
        add_step_log(
            ticket_id=ticket.id,
            step_name="CRM Sync & Identity Resolution",
            description=cust_status
        )
        
        add_step_log(
            ticket_id=ticket.id,
            step_name="Ticket Registration",
            description=f"Created support ticket #{ticket.id} with status 'open'."
        )
        
        # Step 4: Save Customer Interaction and Draft Reply
        interaction = Interaction(
            customer_id=customer.id,
            ticket_id=ticket.id,
            channel="Email",
            message=email_body,
            response=analysis['draft_reply']
        )
        db.add(interaction)
        db.flush()
        
        add_step_log(
            ticket_id=ticket.id,
            step_name="Draft Response Generated",
            description=f"Draft reply generated and staged. Character count: {len(analysis['draft_reply'])}."
        )
        
        # Step 5: Slack notification dispatch simulation
        slack_msg = (
            f"🚨 *AutoOps Alert*: New {analysis['priority']} ticket #{ticket.id} created for {customer.name} "
            f"({customer.company or 'External'}). Category: *{analysis['category']}*. "
            f"AI Draft Response generated."
        )
        # Mocking external API call
        print(f"[Slack Dispatch API] POST /services/hooks/slack: {slack_msg}")
        
        add_step_log(
            ticket_id=ticket.id,
            step_name="Notification Dispatch (Slack)",
            description=f"Slack alert successfully dispatched to #ops-alerts-channel."
        )
        
        db.commit()
        
        return {
            "success": True,
            "message": "Workflow executed successfully.",
            "customer": customer,
            "ticket": ticket,
            "analysis": analysis,
            "logs": logs
        }
        
    except Exception as e:
        db.rollback()
        # Fallback log creation when everything fails
        print(f"Workflow execution failed: {e}")
        raise e

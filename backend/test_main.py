import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Set up testing database
from backend.database import Base, get_db
from backend.main import app
from backend.models import Customer, Ticket, AgentLog

TEST_DATABASE_URL = "sqlite:///./test_autoops.db"

engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Override get_db dependency
def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "AutoOps AI API is active. Ready to process workflows."}

def test_analyze_email_fallback_billing():
    from backend.agent import analyze_email_fallback
    res = analyze_email_fallback("Problem with bill #4829", "Hey, I was double charged for my subscription. Please refund me.")
    assert res["category"] == "billing"
    assert res["priority"] in ["high", "urgent"]
    assert res["sentiment"] == "negative"

def test_analyze_email_fallback_technical():
    from backend.agent import analyze_email_fallback
    res = analyze_email_fallback("Error logging into dashboard", "Every time I click login it shows a 500 error screen.")
    assert res["category"] == "technical"
    assert res["sentiment"] == "negative"

def test_execute_workflow_end_to_end():
    # Test POST workflow run
    payload = {
        "email_sender": "john.doe@company.com",
        "email_sender_name": "John Doe",
        "email_subject": "Need pricing info for team demo",
        "email_body": "Hello, we want to buy 50 seats of AutoOps. Can you send a quote?"
    }
    response = client.post("/api/workflow/run", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["customer"]["email"] == "john.doe@company.com"
    assert data["ticket"]["category"] == "sales"
    assert len(data["logs"]) >= 4

    # Test GET tickets
    tickets_resp = client.get("/api/tickets")
    assert tickets_resp.status_code == 200
    assert len(tickets_resp.json()) == 1

    # Test GET customers
    customers_resp = client.get("/api/customers")
    assert customers_resp.status_code == 200
    assert len(customers_resp.json()) == 1

    # Test stats
    stats_resp = client.get("/api/stats")
    assert stats_resp.status_code == 200
    assert stats_resp.json()["total_tickets"] == 1

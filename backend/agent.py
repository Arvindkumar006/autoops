import os
import json
import re
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

# Instantiate OpenAI client if key is available
api_key = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=api_key) if api_key else None

def analyze_email_with_llm(email_subject: str, email_body: str) -> dict:
    """
    Sends email details to OpenAI for categorization, priority, sentiment, and draft response.
    """
    prompt = f"""
    You are an automated enterprise workflow assistant.
    Analyze the following customer email and output your response in STRICTRULY VALID JSON. Do not include markdown wraps (like ```json).
    
    Email Subject: {email_subject}
    Email Body: {email_body}
    
    The output must strictly be a JSON object with these keys:
    - category: Must be one of ["billing", "technical", "sales", "general"]
    - priority: Must be one of ["low", "medium", "high", "urgent"]
    - sentiment: Must be one of ["positive", "neutral", "negative"]
    - summary: A short, 1-sentence summary of the user's issue.
    - draft_reply: A professional, helpful draft reply addressing the customer's query.
    
    Example response structure:
    {{
        "category": "technical",
        "priority": "high",
        "sentiment": "negative",
        "summary": "Customer is unable to log in and sees a 500 error page.",
        "draft_reply": "Dear Customer, Thank you for reaching out. We apologize for the trouble you are experiencing with logging in. Our technical support team is currently investigating the issue and will resolve it shortly. Warm regards, Support Team."
    }}
    """
    
    if not client:
        raise ValueError("OpenAI client not configured.")
        
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a precise, JSON-only outputting classification assistant."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.0
    )
    
    content = response.choices[0].message.content.strip()
    # Remove markdown codeblock tags if the model returned them
    content = re.sub(r"^```json\s*", "", content)
    content = re.sub(r"\s*```$", "", content)
    
    return json.loads(content)


def analyze_email_fallback(email_subject: str, email_body: str) -> dict:
    """
    Rule-based regex fallback when OpenAI is not available.
    """
    text = f"{email_subject} {email_body}".lower()
    
    # Category detection
    category = "general"
    if any(k in text for k in ["buy", "demo", "quote", "sales", "consultation", "pricing plan"]):
        category = "sales"
    elif any(k in text for k in ["bug", "error", "broken", "fail", "crash", "login", "reset", "password", "slow"]):
        category = "technical"
    elif any(k in text for k in ["billing", "refund", "invoice", "charge", "payment", "pricing", "cost"]):
        category = "billing"
        
    # Priority detection
    priority = "medium"
    if any(k in text for k in ["urgent", "break", "critical", "blocking", "now", "immediately", "asap"]):
        priority = "urgent"
    elif any(k in text for k in ["angry", "unacceptable", "furious", "cancel my subscription", "charge me", "double charged", "refund", "overcharged"]):
        priority = "high"
    elif any(k in text for k in ["question", "suggestion", "feedback", "how do i"]):
        priority = "low"
        
    # Sentiment detection
    sentiment = "neutral"
    if any(k in text for k in ["love", "great", "awesome", "perfect", "thanks", "thank you", "helpful"]):
        sentiment = "positive"
    elif any(k in text for k in ["broken", "error", "fail", "worst", "hate", "terrible", "bad", "useless", "angry", "problem", "refund", "double charged", "overcharge"]):
        sentiment = "negative"
        
    # Short summary
    summary = f"Customer queried about {category} related issues."
    
    # Draft replies
    draft_replies = {
        "billing": (
            "Hi,\n\nThank you for contacting our billing team. I have received your request regarding invoice/billing issues. "
            "Our billing team will review this transaction and resolve any discrepancy within 24 hours.\n\nBest regards,\nAutoOps Billing Team"
        ),
        "technical": (
            "Hi,\n\nWe apologize for the technical difficulties you are facing. We have created a high-priority ticket for our "
            "engineering team to investigate the issue. We'll update you as soon as we identify the root cause.\n\nBest regards,\nAutoOps Technical Support"
        ),
        "sales": (
            "Hi,\n\nThanks for your interest in AutoOps AI! Our sales account executive has been notified of your inquiry. "
            "We would love to schedule a demo call with you. What times work best for you this week?\n\nBest regards,\nAutoOps Sales Team"
        ),
        "general": (
            "Hi,\n\nThank you for reaching out to AutoOps AI. We have logged your ticket and our support agents are looking into "
            "it. We will get back to you shortly.\n\nBest regards,\nAutoOps Customer Experience"
        )
    }
    
    return {
        "category": category,
        "priority": priority,
        "sentiment": sentiment,
        "summary": summary,
        "draft_reply": draft_replies.get(category, draft_replies["general"])
    }


def analyze_email(email_subject: str, email_body: str) -> dict:
    """
    Main entry point for email analysis. Checks if OpenAI is configured,
    and falls back to rule-based analysis if needed.
    """
    if client:
        try:
            return analyze_email_with_llm(email_subject, email_body)
        except Exception as e:
            print(f"OpenAI error: {e}. Falling back to rule-based engine.")
            return analyze_email_fallback(email_subject, email_body)
    else:
        print("No OpenAI API key found. Using rule-based fallback.")
        return analyze_email_fallback(email_subject, email_body)

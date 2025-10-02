"""
AI Skill Bridge - Email Tool with Gmail OAuth Support
"""
import os
import base64
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from app.models.database import SessionLocal, EmailLog

# Gmail API scopes
SCOPES = ['https://www.googleapis.com/auth/gmail.send']

def get_gmail_service():
    """Get authenticated Gmail service"""
    creds = None
    token_file = os.getenv('GMAIL_TOKEN_FILE', 'token.json')
    credentials_file = os.getenv('GMAIL_CREDENTIALS_FILE', 'credentials.json')
    
    # Check if credentials file exists
    if not os.path.exists(credentials_file):
        print(f"⚠️  Gmail credentials file not found: {credentials_file}")
        return None
    
    # Load existing token
    if os.path.exists(token_file):
        creds = Credentials.from_authorized_user_file(token_file, SCOPES)
    
    # If no valid credentials, authenticate
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(credentials_file, SCOPES)
            creds = flow.run_local_server(port=0)
        
        # Save credentials for next run
        with open(token_file, 'w') as token:
            token.write(creds.to_json())
    
    try:
        service = build('gmail', 'v1', credentials=creds)
        return service
    except Exception as e:
        print(f"❌ Failed to create Gmail service: {str(e)}")
        return None

def send_email_gmail(to_email: str, subject: str, body: str):
    """Send email via Gmail API"""
    service = get_gmail_service()
    
    if not service:
        return {"status": "error", "message": "Gmail service not available"}
    
    try:
        # Create message
        message = MIMEMultipart()
        message['to'] = to_email
        message['subject'] = subject
        
        # Add body
        message.attach(MIMEText(body, 'plain'))
        
        # Encode message
        raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode()
        
        # Send message
        send_message = service.users().messages().send(
            userId='me', 
            body={'raw': raw_message}
        ).execute()
        
        return {
            "status": "sent", 
            "message": f"Email sent successfully to {to_email}",
            "message_id": send_message['id']
        }
        
    except HttpError as error:
        return {
            "status": "error", 
            "message": f"Gmail API error: {str(error)}"
        }
    except Exception as e:
        return {
            "status": "error", 
            "message": f"Failed to send email: {str(e)}"
        }

def send_email(to_email: str, subject: str, body: str):
    """Send email (Gmail OAuth or dev sink)"""
    # Try Gmail OAuth first
    gmail_result = send_email_gmail(to_email, subject, body)
    
    if gmail_result["status"] == "sent":
        # Log successful email
        db = SessionLocal()
        try:
            email_log = EmailLog(
                to_email=to_email,
                template_id="direct",
                vars=f'{{"subject": "{subject}", "body": "{body}"}}',
                status="sent",
                dev_sink_flag=False
            )
            db.add(email_log)
            db.commit()
            print(f"📧 [GMAIL] Email sent to {to_email}: {subject}")
            return gmail_result
        finally:
            db.close()
    else:
        # Fallback to dev sink
        db = SessionLocal()
        try:
            email_log = EmailLog(
                to_email=to_email,
                template_id="direct",
                vars=f'{{"subject": "{subject}", "body": "{body}"}}',
                status="failed",
                dev_sink_flag=True
            )
            db.add(email_log)
            db.commit()
            
            print(f"📧 [DEV SINK] Email failed, logged to dev sink for {to_email}")
            return {"status": "dev_sink", "message": f"Email logged to dev sink for {to_email}"}
        finally:
            db.close()

def send_template(template_id: str, to_email: str, **vars):
    """Send email using template"""
    templates = {
        "quiz_invite": {
            "subject": "AI Skill Bridge - Quiz Invitation",
            "body": f"""
Dear Student,

You have been selected to participate in the AI Skill Bridge assessment program.

Please complete the quiz at your earliest convenience. The quiz will take approximately 10-15 minutes.

Best regards,
AI Skill Bridge Team
            """.strip()
        },
        "quiz_questions": {
            "subject": "AI Skill Bridge - Quiz Questions",
            "body": f"""
Dear Student,

Please answer the following AI-related questions:

{vars.get('quiz_questions', 'Quiz questions will be provided here.')}

Submit your responses within 48 hours.

Best regards,
AI Skill Bridge Team
            """.strip()
        },
        "video_request": {
            "subject": "AI Skill Bridge - Video Submission Request",
            "body": f"""
Dear Student,

Congratulations! You have successfully completed the quiz and qualified for the next stage.

Please record a 2-3 minute video explaining your AI experience and submit it using the provided link.

Best regards,
AI Skill Bridge Team
            """.strip()
        },
        "video_submission": {
            "subject": "AI Skill Bridge - Video Submission Link",
            "body": f"""
Dear Student,

Please use the following secure link to upload your video:

Upload Link: {vars.get('upload_url', 'Upload link will be provided here.')}
Student ID: {vars.get('student_id', 'Your student ID')}

Please ensure your video is 2-3 minutes long and covers your AI experience.

Best regards,
AI Skill Bridge Team
            """.strip()
        },
        "quiz_rejection": {
            "subject": "AI Skill Bridge - Quiz Results",
            "body": f"""
Dear Student,

Thank you for participating in the AI Skill Bridge assessment program.

Unfortunately, your quiz score ({vars.get('score', 'N/A')}/100) did not meet the minimum requirements for the next stage.

We encourage you to continue learning about AI and apply again in the future.

Best regards,
AI Skill Bridge Team
            """.strip()
        },
        "interview_invite": {
            "subject": "AI Skill Bridge - Interview Invitation",
            "body": f"""
Dear {vars.get('student_name', 'Student')},

Congratulations! You have successfully completed all stages of the AI Skill Bridge assessment program.

Your Results:
- Quiz Score: {vars.get('quiz_score', 'N/A')}/100
- Video Score: {vars.get('video_score', 'N/A')}/100

You have been selected for a final interview. We will contact you soon to schedule the interview.

Best regards,
AI Skill Bridge Team
            """.strip()
        },
        "final_rejection": {
            "subject": "AI Skill Bridge - Final Results",
            "body": f"""
Dear {vars.get('student_name', 'Student')},

Thank you for participating in the AI Skill Bridge assessment program.

Your Results:
- Quiz Score: {vars.get('quiz_score', 'N/A')}/100
- Video Score: {vars.get('video_score', 'N/A')}/100

Unfortunately, your combined score did not meet the requirements for the final interview stage.

We encourage you to continue learning about AI and apply again in the future.

Best regards,
AI Skill Bridge Team
            """.strip()
        },
        "result": {
            "subject": "AI Skill Bridge - Assessment Results",
            "body": f"""
Dear Student,

Thank you for participating in the AI Skill Bridge assessment program.

Your results have been processed and you will be notified of the next steps soon.

Best regards,
AI Skill Bridge Team
            """.strip()
        }
    }
    
    if template_id not in templates:
        return {"status": "error", "message": f"Template '{template_id}' not found"}
    
    template = templates[template_id]
    return send_email(to_email, template["subject"], template["body"])

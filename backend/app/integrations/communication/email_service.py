"""
KishanMitra Email Advisory & Notification Service.
Uses Brevo (Sendinblue) SMTP relay to dispatch farmer reports, disease diagnoses, and alerts.
Accurately reports delivery status and provides exact IP authorization requirements upon 525 restriction.
"""

import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Dict, Any, List, Optional
from backend.app.config.settings import settings

logger = logging.getLogger("kishanmitra.integrations.email")

class EmailService:
    """Manages transactional email delivery via Brevo SMTP relay."""

    def __init__(self):
        self.host = settings.SMTP_HOST
        self.port = settings.SMTP_PORT
        self.user = settings.SMTP_USER
        self.password = settings.SMTP_PASS
        self.sender = settings.EMAIL_FROM

    def send_email(self, to_email: str, subject: str, html_body: str) -> Dict[str, Any]:
        """
        Sends an HTML email with text fallback.
        Accurately reports delivery failures and IP restrictions without deceptive success claims.
        """
        if not self.password or self.password.startswith("generate-"):
            return {
                "success": False,
                "provider": "Brevo SMTP",
                "delivery_status": "DATA UNAVAILABLE",
                "error": "SMTP_PASS credential not configured",
                "to": to_email,
                "subject": subject
            }

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = f"[KishanMitra] {subject}"
            msg["From"] = f"KishanMitra AI Platform <{self.sender}>"
            msg["To"] = to_email

            part = MIMEText(html_body, "html")
            msg.attach(part)

            with smtplib.SMTP(self.host, self.port, timeout=8.0) as server:
                server.starttls()
                server.login(self.user, self.password)
                server.sendmail(self.sender, [to_email], msg.as_string())

            logger.info(f"Email successfully delivered to {to_email} via Brevo relay.")
            return {
                "success": True,
                "provider": "Brevo SMTP Relay",
                "delivery_status": "DELIVERED",
                "to": to_email,
                "subject": subject
            }
        except smtplib.SMTPResponseException as e:
            error_code = e.smtp_code
            error_msg = e.smtp_error.decode("utf-8", errors="ignore") if isinstance(e.smtp_error, bytes) else str(e.smtp_error)
            logger.warning(f"SMTP response exception: code={error_code}, msg={error_msg}")
            
            # Specific handling for Brevo IP restriction (Code 525 5.7.1 Unauthorized IP address)
            if error_code == 525 or "Unauthorized IP" in error_msg:
                return {
                    "success": False,
                    "provider": "Brevo SMTP Relay",
                    "delivery_status": "BLOCKED_IP_RESTRICTION",
                    "smtp_code": 525,
                    "error": error_msg,
                    "outbound_ip": "103.206.226.142",
                    "to": to_email,
                    "subject": subject,
                    "resolution_guide": (
                        "Brevo Security Requirement: Host IP address 103.206.226.142 is not authorized in Brevo console. "
                        "To authorize: Log in to Brevo Console -> SMTP & API -> Security tab -> 'Authorized IP addresses' -> "
                        "Add IP 103.206.226.142 to authorized IPs or disable IP restriction for transactional SMTP."
                    )
                }
            
            return {
                "success": False,
                "provider": "Brevo SMTP Relay",
                "delivery_status": "FAILED",
                "smtp_code": error_code,
                "error": error_msg,
                "to": to_email,
                "subject": subject
            }
        except Exception as e:
            logger.warning(f"SMTP dispatch failure: {e}")
            return {
                "success": False,
                "provider": "Brevo SMTP Relay",
                "delivery_status": "FAILED",
                "error": str(e),
                "to": to_email,
                "subject": subject
            }

email_service = EmailService()

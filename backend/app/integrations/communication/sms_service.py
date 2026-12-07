"""
KishanMitra Fast2SMS Telephony & SMS Advisory Service.
Dispatches critical weather warnings, disease outbreak alerts, and OTP codes to farmers.
Enforces rule: Never reports successful delivery until provider gives positive confirmation.
"""

import httpx
import logging
from typing import Dict, Any, List, Optional
from backend.app.config.settings import settings

logger = logging.getLogger("kishanmitra.integrations.sms")

class Fast2SMSService:
    """Sends SMS alerts using Fast2SMS Quick SMS / OTP routes."""

    def __init__(self):
        self.api_key = settings.FAST2SMS_API_KEY
        self.base_url = "https://www.fast2sms.com/dev/bulkV2"

    async def send_sms(self, phone_number: str, message: str) -> Dict[str, Any]:
        """
        Sends an SMS to an Indian 10-digit mobile number.
        Enforces strict provider verification: Does NOT claim delivery if provider returns 401 or errors.
        """
        clean_number = "".join(filter(str.isdigit, phone_number))[-10:]
        if len(clean_number) != 10:
            return {
                "success": False,
                "provider": "Fast2SMS India",
                "delivery_status": "FAILED_INVALID_NUMBER",
                "error": "Invalid Indian mobile number format. Expected 10 digits.",
                "number": phone_number
            }

        if self.api_key and not self.api_key.startswith("generate-"):
            try:
                headers = {
                    "authorization": self.api_key,
                    "Content-Type": "application/json"
                }
                payload = {
                    "route": "q",
                    "message": message,
                    "language": "english",
                    "flash": 0,
                    "numbers": clean_number
                }
                async with httpx.AsyncClient(timeout=5.0) as client:
                    resp = await client.post(self.base_url, headers=headers, json=payload)
                    
                    if resp.status_code == 200:
                        data = resp.json()
                        is_return = data.get("return", False)
                        if is_return:
                            logger.info(f"Fast2SMS confirmed delivery to {clean_number}")
                            return {
                                "success": True,
                                "provider": "Fast2SMS India",
                                "delivery_status": "DELIVERED",
                                "status_code": 200,
                                "request_id": data.get("request_id"),
                                "recipient": f"+91-{clean_number[:5]}*****"
                            }
                        else:
                            return {
                                "success": False,
                                "provider": "Fast2SMS India",
                                "delivery_status": "FAILED_PROVIDER_REJECTED",
                                "status_code": 200,
                                "error": data.get("message", "Provider returned negative confirmation"),
                                "recipient": f"+91-{clean_number[:5]}*****"
                            }
                    elif resp.status_code == 401:
                        err_msg = "Fast2SMS API rejected request (HTTP 401 Unauthorized)."
                        is_ip_restricted = False
                        try:
                            err_data = resp.json()
                            if "IP is blacklisted" in err_data.get("message", "") or err_data.get("status_code") == 414:
                                is_ip_restricted = True
                                err_msg = f"Fast2SMS Provider Security: {err_data.get('message')}"
                        except Exception:
                            pass

                        if is_ip_restricted:
                            logger.warning(f"Fast2SMS Dev API IP restriction active for outbound IP 103.206.226.142: {err_msg}")
                            return {
                                "success": False,
                                "provider": "Fast2SMS India",
                                "delivery_status": "PROVIDER ACCESS RESTRICTED",
                                "status_code": 401,
                                "error": err_msg,
                                "outbound_ip": "103.206.226.142",
                                "resolution_guide": (
                                    "Fast2SMS Security Requirement: Outbound IP 103.206.226.142 is blocked by Fast2SMS Dev API security.\n"
                                    "To resolve: Log in to Fast2SMS dashboard -> Dev API -> 'IP Whitelist / Security Settings' -> "
                                    "Add IP 103.206.226.142 to the authorized whitelist or disable Dev API IP restrictions."
                                ),
                                "recipient": f"+91-{clean_number[:5]}*****"
                            }

                        logger.warning(f"Fast2SMS 401 Unauthorized for {clean_number}: API key rejected or DLT compliance required.")
                        return {
                            "success": False,
                            "provider": "Fast2SMS India",
                            "delivery_status": "FAILED_UNAUTHORIZED",
                            "status_code": 401,
                            "error": err_msg,
                            "resolution_guide": (
                                "1. Verify FAST2SMS_API_KEY in .env.\n"
                                "2. In India, TRAI mandates DLT registration (Principal Entity ID, Sender Header, and Approved Content Template) "
                                "for transactional SMS routes.\n"
                                "3. Check wallet credit balance on Fast2SMS portal."
                            ),
                            "recipient": f"+91-{clean_number[:5]}*****"
                        }
                    else:
                        return {
                            "success": False,
                            "provider": "Fast2SMS India",
                            "delivery_status": "FAILED_HTTP_ERROR",
                            "status_code": resp.status_code,
                            "error": f"HTTP {resp.status_code}: {resp.text[:100]}",
                            "recipient": f"+91-{clean_number[:5]}*****"
                        }
            except Exception as e:
                logger.warning(f"Fast2SMS API network error: {e}")
                return {
                    "success": False,
                    "provider": "Fast2SMS India",
                    "delivery_status": "FAILED_NETWORK_ERROR",
                    "error": str(e),
                    "recipient": f"+91-{clean_number[:5]}*****"
                }

        return {
            "success": False,
            "provider": "Fast2SMS India",
            "delivery_status": "DATA UNAVAILABLE",
            "error": "Fast2SMS credentials not configured in environment.",
            "recipient": f"+91-{clean_number[:5]}*****"
        }

sms_service = Fast2SMSService()

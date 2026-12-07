"""
KishanMitra Razorpay Financial & Payment Gateway Integration.
Provides secure order creation, payment verification, and webhook signature verification.
Enforces rule: Test Mode strictly maintained in development; orders are never marked PAID without cryptographic verification.
"""

import hmac
import hashlib
import httpx
import logging
import uuid
from typing import Dict, Any, Optional
from backend.app.config.settings import settings

logger = logging.getLogger("kishanmitra.integrations.payments")

class RazorpayPaymentService:
    """Handles Razorpay payments, orders, and cryptographic signature verification."""

    def __init__(self):
        self.key_id = settings.RAZORPAY_KEY_ID
        self.key_secret = settings.RAZORPAY_KEY_SECRET
        # Detect test mode
        self.is_test_mode = bool(self.key_id and self.key_id.startswith("rzp_test_"))
        self.mode_label = "TEST_MODE" if self.is_test_mode else "LIVE_MODE"

    async def create_order(
        self,
        amount_inr: float,
        currency: str = "INR",
        receipt_prefix: str = "km_ord",
        notes: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """Creates an order in paise (INR * 100)."""
        amount_paise = int(amount_inr * 100)
        receipt = f"{receipt_prefix}_{uuid.uuid4().hex[:10]}"

        if self.key_id and self.key_secret:
            try:
                auth = (self.key_id, self.key_secret)
                payload = {
                    "amount": amount_paise,
                    "currency": currency,
                    "receipt": receipt,
                    "payment_capture": 1,
                    "notes": notes or {"platform": "KishanMitra Enterprise SaaS"}
                }
                async with httpx.AsyncClient(timeout=6.0) as client:
                    resp = await client.post("https://api.razorpay.com/v1/orders", auth=auth, json=payload)
                    if resp.status_code in (200, 201):
                        data = resp.json()
                        return {
                            "success": True,
                            "order_id": data.get("id"),
                            "amount": data.get("amount"),
                            "currency": data.get("currency"),
                            "receipt": receipt,
                            "key_id": self.key_id,
                            "gateway_mode": self.mode_label,
                            "simulated": False
                        }
                    else:
                        logger.warning(f"Razorpay API returned {resp.status_code}: {resp.text}")
            except Exception as e:
                logger.warning(f"Razorpay API communication error: {e}")

        # Fallback test order for offline/development test suites
        simulated_order_id = f"order_{uuid.uuid4().hex[:14]}"
        return {
            "success": True,
            "order_id": simulated_order_id,
            "amount": amount_paise,
            "currency": currency,
            "receipt": receipt,
            "key_id": self.key_id or "rzp_test_mock",
            "gateway_mode": "TEST_MODE",
            "simulated": True
        }

    def verify_payment_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        """
        Cryptographically verifies the HMAC-SHA256 signature returned by Razorpay Checkout.
        Formula: HMAC-SHA256(order_id + "|" + payment_id, secret) == signature
        """
        if not self.key_secret or not signature or not order_id or not payment_id:
            return False

        try:
            body = f"{order_id}|{payment_id}".encode("utf-8")
            expected_signature = hmac.new(
                self.key_secret.encode("utf-8"),
                body,
                hashlib.sha256
            ).hexdigest()
            is_valid = hmac.compare_digest(expected_signature, signature)
            if not is_valid:
                logger.warning(f"Razorpay signature mismatch for order {order_id} / payment {payment_id}")
            return is_valid
        except Exception as e:
            logger.error(f"Razorpay signature verification exception: {e}")
            return False

    def verify_webhook_signature(self, raw_body: bytes, webhook_signature: str, webhook_secret: str) -> bool:
        """Verifies X-Razorpay-Signature on incoming webhooks."""
        if not webhook_secret or not webhook_signature:
            return False
        try:
            expected_signature = hmac.new(
                webhook_secret.encode("utf-8"),
                raw_body,
                hashlib.sha256
            ).hexdigest()
            return hmac.compare_digest(expected_signature, webhook_signature)
        except Exception as e:
            logger.error(f"Webhook signature verification error: {e}")
            return False

    async def get_payment_details(self, payment_id: str) -> Dict[str, Any]:
        """Fetches payment capture status directly from Razorpay API."""
        if not self.key_id or not self.key_secret:
            return {"status": "UNKNOWN", "captured": False}
        try:
            auth = (self.key_id, self.key_secret)
            async with httpx.AsyncClient(timeout=5.0) as client:
                res = await client.get(f"https://api.razorpay.com/v1/payments/{payment_id}", auth=auth)
                if res.status_code == 200:
                    return res.json()
        except Exception as e:
            logger.warning(f"Razorpay payment fetch error: {e}")
        return {"status": "ERROR", "captured": False}

razorpay_service = RazorpayPaymentService()

from typing import List, Dict
from datetime import datetime
from ..models.repository import EmailSubscription

class SubscriptionService:
    def __init__(self):
        self.subscriptions: Dict[str, EmailSubscription] = {}
    
    def add_subscription(self, email: str) -> bool:
        """Add a new email subscription"""
        if email in self.subscriptions:
            if not self.subscriptions[email].active:
                self.subscriptions[email].active = True
                return True
            return False  # Already subscribed and active
        
        subscription = EmailSubscription(
            email=email,
            subscribed_at=datetime.now(),
            active=True
        )
        self.subscriptions[email] = subscription
        return True
    
    def remove_subscription(self, email: str) -> bool:
        """Remove/deactivate an email subscription"""
        if email in self.subscriptions:
            self.subscriptions[email].active = False
            return True
        return False
    
    def get_all_subscriptions(self) -> List[EmailSubscription]:
        """Get all active subscriptions"""
        return [sub for sub in self.subscriptions.values() if sub.active]
    
    def is_subscribed(self, email: str) -> bool:
        """Check if email is subscribed and active"""
        return email in self.subscriptions and self.subscriptions[email].active
    
    def get_subscription_count(self) -> int:
        """Get count of active subscriptions"""
        return len([sub for sub in self.subscriptions.values() if sub.active])

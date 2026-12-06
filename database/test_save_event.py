from datetime import datetime

from app.models import SecurityEvent
from database.events import save_event


def main():
    test_event = SecurityEvent(
        timestamp=datetime.now(),
        event_type="PYTHON_TEST",
        severity="LOW",
        source_ip="192.0.2.50",
        destination_ip="192.0.2.120",
        protocol="TCP",
        description="NetSniff Python database test"
    )

    save_event(test_event)

    print("Security event saved successfully.")


if __name__ == "__main__":
    main()

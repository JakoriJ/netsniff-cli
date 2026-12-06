from dataclasses import dataclass
from datetime import datetime


@dataclass
class SecurityEvent:
	timestamp: datetime
	event_type: str
	severity: str
	source_ip: str
	destination_ip: str
	protocol: str
	description: str
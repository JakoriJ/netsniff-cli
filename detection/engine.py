from collections import defaultdict, deque
from datetime import datetime
import time

from app.models import SecurityEvent
from database.rules import get_detection_rules


port_activity = defaultdict(deque)
last_port_scan_alert = {}
arp_table = {}

rule_cache = {}
rule_cache_time = 0

RULE_CACHE_SECONDS = 10


def refresh_rules():
    global rule_cache
    global rule_cache_time

    try:
        rules = get_detection_rules()

        rule_cache = {
            rule["rule_key"]: dict(rule)
            for rule in rules
        }

        rule_cache_time = time.monotonic()

    except Exception as error:
        print(f"[!] Unable to refresh detection rules: {error}")


def get_rule(rule_key):
    global rule_cache_time

    cache_age = time.monotonic() - rule_cache_time

    if not rule_cache or cache_age >= RULE_CACHE_SECONDS:
        refresh_rules()

    return rule_cache.get(rule_key)


def check_segmentation(source_ip, destination_ip):
    rule = get_rule("SEGMENTATION_VIOLATION")

    if rule and not rule["enabled"]:
        return None

    source_is_guest = source_ip.startswith("192.168.20.")
    destination_is_trusted = destination_ip.startswith("192.168.10.")

    if source_is_guest and destination_is_trusted:
        severity = rule["severity"] if rule else "HIGH"

        return SecurityEvent(
            timestamp=datetime.now(),
            event_type="SEGMENTATION_VIOLATION",
            severity=severity,
            source_ip=source_ip,
            destination_ip=destination_ip,
            protocol="IP",
            description=(
                "Guest network traffic attempted "
                "to reach the trusted network."
            )
        )

    return None


def check_port_scan(
    source_ip,
    destination_ip,
    destination_port
):
    rule = get_rule("PORT_SCAN")

    if rule and not rule["enabled"]:
        return None

    threshold = 5
    window_seconds = 10
    cooldown_seconds = 30
    severity = "MEDIUM"

    if rule:
        if rule["threshold"] is not None:
            threshold = rule["threshold"]

        if rule["window_seconds"] is not None:
            window_seconds = rule["window_seconds"]

        if rule["cooldown_seconds"] is not None:
            cooldown_seconds = rule["cooldown_seconds"]

        if rule["severity"]:
            severity = rule["severity"]

    now = time.time()

    key = (
        source_ip,
        destination_ip
    )

    activity = port_activity[key]

    activity.append(
        (
            now,
            destination_port
        )
    )

    while activity and now - activity[0][0] > window_seconds:
        activity.popleft()

    unique_ports = {
        port
        for timestamp, port in activity
    }

    if len(unique_ports) < threshold:
        return None

    last_alert = last_port_scan_alert.get(
        key,
        0
    )

    if now - last_alert < cooldown_seconds:
        return None

    last_port_scan_alert[key] = now

    return SecurityEvent(
        timestamp=datetime.now(),
        event_type="PORT_SCAN",
        severity=severity,
        source_ip=source_ip,
        destination_ip=destination_ip,
        protocol="TCP",
        description=(
            f"Possible port scan detected. "
            f"{source_ip} contacted "
            f"{len(unique_ports)} unique ports "
            f"on {destination_ip} within the "
            f"last {window_seconds} seconds."
        )
    )


def check_arp_spoofing(
    ip_address,
    mac_address
):
    rule = get_rule("ARP_SPOOFING")

    if rule and not rule["enabled"]:
        return None

    config = {}

    if rule:
        config = rule.get("config") or {}

    ignored_addresses = set(
        config.get(
            "ignore_sender_ips",
            [
                "0.0.0.0",
                "255.255.255.255"
            ]
        )
    )

    if ip_address in ignored_addresses:
        return None

    known_mac = arp_table.get(ip_address)

    if known_mac and known_mac != mac_address:
        severity = rule["severity"] if rule else "HIGH"

        return SecurityEvent(
            timestamp=datetime.now(),
            event_type="ARP_SPOOFING",
            severity=severity,
            source_ip=ip_address,
            destination_ip="LOCAL_NETWORK",
            protocol="ARP",
            description=(
                "Possible ARP spoofing detected. "
                f"{ip_address} was previously associated "
                f"with {known_mac}, but is now claiming "
                f"{mac_address}."
            )
        )

    arp_table[ip_address] = mac_address

    return None
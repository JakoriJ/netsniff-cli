import shutil
import socket
import subprocess

from database.connection import get_connection


INTERFACE = "enp2s0"


def run_command(command):
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=3
        )

        if result.returncode == 0:
            return result.stdout.strip()

    except Exception:
        pass

    return None


def service_status(service_name):
    status = run_command(
        [
            "systemctl",
            "is-active",
            service_name
        ]
    )

    return status or "unknown"


def get_interface_ip():
    output = run_command(
        [
            "ip",
            "-4",
            "-o",
            "addr",
            "show",
            INTERFACE
        ]
    )

    if not output:
        return None

    parts = output.split()

    for index, value in enumerate(parts):
        if value == "inet":
            return parts[index + 1].split("/")[0]

    return None


def get_database_status():
    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                current_database(),
                current_setting('TimeZone');
            """
        )

        database_name, timezone = cursor.fetchone()

        cursor.close()

        return {
            "status": "connected",
            "database": database_name,
            "timezone": timezone
        }

    except Exception:
        return {
            "status": "unavailable",
            "database": None,
            "timezone": None
        }

    finally:
        if connection:
            connection.close()


def get_system_status():
    timezone = run_command(
        [
            "timedatectl",
            "show",
            "--property=Timezone",
            "--value"
        ]
    )

    return {
        "hostname": socket.gethostname(),
        "interface": INTERFACE,
        "sensor_ip": get_interface_ip(),
        "timezone": timezone,
        "capture_mode": "PASSIVE",

        "services": {
            "sensor": service_status("netsniff.service"),
            "api": service_status("netsniff-api.service"),
            "traffic": service_status("netsniff-traffic.timer"),
            "discovery": service_status("netsniff-discovery.timer")
        },

        "database": get_database_status(),

        "software": {
            "tshark": (
                "available"
                if shutil.which("tshark")
                else "unavailable"
            ),
            "scapy_detector": service_status("netsniff.service")
        },

        "configuration": {
            "capture_window_seconds": 20,
            "traffic_interval_seconds": 60,
            "discovery_interval_seconds": 60,
            "rule_refresh_seconds": 10
        }
    }
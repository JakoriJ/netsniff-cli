import ipaddress
import json
import subprocess


FIREWALL_HELPER = (
    "/usr/local/sbin/netsniff-firewall"
)


def validate_ipv4(ip_address):
    try:
        address = ipaddress.ip_address(
            ip_address
        )
    except ValueError as error:
        raise ValueError(
            "Invalid IPv4 address"
        ) from error

    if address.version != 4:
        raise ValueError(
            "IPv4 address required"
        )

    return str(address)


def run_firewall_command(
    action,
    ip_address=None
):
    command = [
        "sudo",
        "-n",
        FIREWALL_HELPER,
        action
    ]

    if ip_address is not None:
        command.append(
            validate_ipv4(ip_address)
        )

    result = subprocess.run(
        command,
        capture_output=True,
        text=True,
        timeout=5
    )

    if result.returncode != 0:
        message = (
            result.stderr.strip()
            or result.stdout.strip()
            or "Firewall command failed"
        )

        try:
            payload = json.loads(message)
            message = payload.get(
                "error",
                message
            )
        except json.JSONDecodeError:
            pass

        raise RuntimeError(message)

    return json.loads(
        result.stdout
    )


def get_firewall_status():
    return run_firewall_command(
        "status"
    )


def block_firewall_ip(ip_address):
    return run_firewall_command(
        "block",
        ip_address
    )


def unblock_firewall_ip(ip_address):
    return run_firewall_command(
        "unblock",
        ip_address
    )
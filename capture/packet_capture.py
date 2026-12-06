from pathlib import Path

import pyfiglet
from colorama import Fore, Style, just_fix_windows_console
from scapy.all import sniff, IP, TCP, ARP

from database.events import save_event
from detection.engine import check_arp_spoofing, check_port_scan


INTERFACE = "enp2s0"

PROJECT_ROOT = Path(__file__).resolve().parents[1]
LOG_FOLDER = PROJECT_ROOT / "logs"
LOG_FILE = LOG_FOLDER / "security_events.log"

just_fix_windows_console()


def log_event(event):
    """Write security events to the NetSniff alert log."""

    LOG_FOLDER.mkdir(exist_ok=True)

    with open(LOG_FILE, "a", encoding="utf-8") as file:
        file.write(
            f"{event.timestamp} | "
            f"{event.severity} | "
            f"{event.event_type} | "
            f"{event.source_ip} | "
            f"{event.destination_ip} | "
            f"{event.protocol} | "
            f"{event.description}\n"
        )


def print_alert(event):
    """Print one concise message for an actual security alert."""

    print(
        Fore.RED
        + (
            f"[SECURITY ALERT] "
            f"{event.severity} | "
            f"{event.event_type} | "
            f"{event.source_ip} -> "
            f"{event.destination_ip} | "
            f"{event.description}"
        )
        + Style.RESET_ALL,
        flush=True
    )


def record_event(event):
    """Save a detected event to the log file and PostgreSQL."""

    log_event(event)

    try:
        save_event(event)

    except Exception as error:
        print(
            Fore.RED
            + f"[DATABASE ERROR] Unable to save event: {error}"
            + Style.RESET_ALL,
            flush=True
        )


def process_packet(packet):
    """
    Analyze packets silently.

    Routine packets are not printed because this process runs continuously
    as a systemd service. Only actual security alerts or errors are written
    to stdout.
    """

    # ARP spoofing detection
    if packet.haslayer(ARP):

        event = check_arp_spoofing(
            packet[ARP].psrc,
            packet[ARP].hwsrc
        )

        if event:
            print_alert(event)
            record_event(event)

        return

    # TCP port scan detection
    if packet.haslayer(IP) and packet.haslayer(TCP):

        tcp_flags = str(packet[TCP].flags)

        # Only inspect new TCP connection attempts.
        if "S" in tcp_flags and "A" not in tcp_flags:

            event = check_port_scan(
                packet[IP].src,
                packet[IP].dst,
                packet[TCP].dport
            )

            if event:
                print_alert(event)
                record_event(event)


def main():
    logo = pyfiglet.figlet_format(
        "NetSniff CLI",
        font="slant"
    )

    print(
        Fore.GREEN
        + logo
        + Style.RESET_ALL
    )

    print(
        Fore.CYAN
        + "=" * 70
        + "\n                 NETWORK SECURITY MONITOR\n"
        + "=" * 70
        + Style.RESET_ALL
    )

    print(
        Fore.GREEN
        + f"[+] Interface: {INTERFACE}"
        + Style.RESET_ALL
    )

    print(
        Fore.GREEN
        + "[+] Packet Monitor: ONLINE"
        + Style.RESET_ALL
    )

    print(
        Fore.YELLOW
        + "[+] Routine packet output: SILENT"
        + Style.RESET_ALL
    )

    sniff(
        iface=INTERFACE,
        prn=process_packet,
        store=False
    )


if __name__ == "__main__":
    main()
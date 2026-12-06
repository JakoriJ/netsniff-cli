from colorama import Fore, Style, just_fix_windows_console

from detection.engine import (
    check_segmentation,
    check_port_scan,
    check_arp_spoofing
)
from pathlib import Path

# Makes terminal colors display correctly in Windows
just_fix_windows_console()


def generate_test_event():
    # Simulate traffic from the Guest VLAN
    # attempting to reach the Trusted VLAN
    source_ip = "198.51.100.15"
    destination_ip = "203.0.113.25"
    protocol = "TCP"

    return check_segmentation(
        source_ip,
        destination_ip,
        protocol
    )


def generate_port_scan():
    # Simulate one device contacting several ports
    # on the same destination system
    source_ip = "198.51.100.50"
    destination_ip = "203.0.113.25"

    test_ports = [
        21,
        22,
        23,
        80,
        443,
        3389,
        8080
    ]

    for port in test_ports:
        event = check_port_scan(
            source_ip,
            destination_ip,
            port
        )

        if event:
            return event

    return None


def generate_arp_spoof():
    # Simulate the IP address of the network gateway
    gateway_ip = "192.0.2.1"

    # First MAC address represents the real gateway
    legitimate_mac = "AA:BB:CC:11:22:33"

    # Second MAC address represents another device
    # attempting to claim the same gateway IP
    suspicious_mac = "DE:AD:BE:EF:44:55"

    # NetSniff first learns the legitimate IP-to-MAC relationship
    check_arp_spoofing(
        gateway_ip,
        legitimate_mac
    )

    # Simulate another MAC address claiming the same IP
    return check_arp_spoofing(
        gateway_ip,
        suspicious_mac
    )


def display_banner():
    print(
        Fore.GREEN
        + Style.BRIGHT
        + r"""
 _   _      _   _____       _  __  __    _____ _      _____
| \ | | ___| |_/ ___| _ __ (_)/ _|/ _|  / ____| |    |_   _|
|  \| |/ _ \ __\___ \| '_ \| | |_| |_  | |    | |      | |
| |\  |  __/ |_ ___) | | | | |  _|  _| | |____| |____ _| |_
|_| \_|\___|\__|____/|_| |_|_|_| |_|    \_____|______|_____|

                NETWORK SECURITY MONITOR
"""
        + Style.RESET_ALL
    )


def display_event(event):
    print(Fore.RED + Style.BRIGHT + "=" * 65)
    print("                   !!! SECURITY ALERT !!!")
    print("=" * 65 + Style.RESET_ALL)

    print(
        f"{Fore.GREEN}Time:{Style.RESET_ALL}            "
        f"{event.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"
    )

    print(
        f"{Fore.GREEN}Severity:{Style.RESET_ALL}        "
        f"{Fore.RED}{Style.BRIGHT}{event.severity}{Style.RESET_ALL}"
    )

    print(
        f"{Fore.GREEN}Event Type:{Style.RESET_ALL}      "
        f"{Fore.RED}{event.event_type}{Style.RESET_ALL}"
    )

    print(
        f"{Fore.GREEN}Source IP:{Style.RESET_ALL}       "
        f"{event.source_ip}"
    )

    print(
        f"{Fore.GREEN}Destination IP:{Style.RESET_ALL}  "
        f"{event.destination_ip}"
    )

    print(
        f"{Fore.GREEN}Protocol:{Style.RESET_ALL}        "
        f"{event.protocol}"
    )

    print(
        f"{Fore.GREEN}Description:{Style.RESET_ALL}     "
        f"{event.description}"
    )

    print(Fore.RED + Style.BRIGHT + "=" * 65 + Style.RESET_ALL)


def log_event(event):
    # makes sure the logs folder exists
    log_folder = Path("logs")
    log_folder.mkdir(exist_ok=True)

    log_file = log_folder / "security_events.log"

    with open(log_file, "a", encoding="utf-8") as file:
        file.write(
            f"{event.timestamp} | "
            f"{event.severity} | "
            f"{event.event_type} | "
            f"{event.source_ip} | "
            f"{event.destination_ip} | "
            f"{event.protocol} | "
            f"{event.description}\n"
        )
        
def display_menu():
    print(              
        Fore.GREEN
        + Style.BRIGHT
        + "\n================ NETSNIFF CLI ================"
        + Style.RESET_ALL
    )

    print("[1] Test Segmentation Violation Detection")
    print("[2] Test Port Scan Detection")
    print("[3] Test ARP Spoofing Detection")
    print("[4] Exit")

    print(
        Fore.GREEN
        + Style.BRIGHT
        + "=============================================="
        + Style.RESET_ALL
    )


def main():
    display_banner()

    while True:
        display_menu()

        choice = input(
            Fore.GREEN
            + "\nSelect an option: "
            + Style.RESET_ALL
        )

        if choice == "1":
            event = generate_test_event()

            if event:
                display_event(event)
                log_event(event)

        elif choice == "2":
            event = generate_port_scan()

            if event:
                display_event(event)
                log_event(event)

        elif choice == "3":
            event = generate_arp_spoof()

            if event:
                display_event(event)
                log_event(event)

        elif choice == "4":
            print(
                Fore.GREEN
                + Style.BRIGHT
                + "\nNetSniff CLI shutting down..."
                + Style.RESET_ALL
            )
            break

        else:
            print(
                Fore.RED
                + Style.BRIGHT
                + "\nInvalid option. Please select 1, 2, 3, or 4."
                + Style.RESET_ALL
            )


if __name__ == "__main__":
    main()

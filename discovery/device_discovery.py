import os
import socket

from ipaddress import ip_address

from scapy.all import ARP, Ether, srp

from database.devices import save_discovered_devices


# Local network NetSniff will scan
NETWORK = os.getenv("NETSNIFF_NETWORK", "192.0.2.0/24")

# ZimaBlade network interface
INTERFACE = "enp2s0"


# Try to load the Wireshark OUI vendor database.
# If the package is missing, discovery can still run.
try:
    from manuf2 import manuf

    vendor_parser = manuf.MacParser()

except ImportError:
    vendor_parser = None


def is_private_mac(mac_address):
    """
    Check whether the MAC address is locally administered.

    Phones and other devices may use randomized MAC
    addresses for privacy. These addresses do not
    identify the real hardware manufacturer.
    """

    try:

        first_octet = int(
            mac_address.split(":")[0],
            16
        )

        return bool(
            first_octet & 0x02
        )

    except (ValueError, IndexError):

        return False


def get_vendor(mac_address):
    """
    Look up the manufacturer using Wireshark's
    local OUI database.
    """

    if is_private_mac(mac_address):

        return "Private / Randomized MAC"


    if vendor_parser is None:

        return None


    try:

        vendor = vendor_parser.get_all(
            mac_address
        )

        if vendor is None:

            return None


        if vendor.manuf_long:

            return vendor.manuf_long


        if vendor.manuf:

            return vendor.manuf


    except Exception:

        return None


    return None


def get_hostname(device_ip):
    """
    Attempt reverse DNS lookup for the device.

    Some home devices do not publish a hostname,
    so failure is normal.
    """

    try:

        hostname, aliases, addresses = (
            socket.gethostbyaddr(
                device_ip
            )
        )


        if hostname == device_ip:

            return None


        return hostname


    except (
        socket.herror,
        socket.gaierror,
        OSError
    ):

        return None


def discover_devices():
    """
    Send an ARP request across the local network.

    Devices that respond return their
    IP address and MAC address.
    """

    arp_request = ARP(
        pdst=NETWORK
    )


    broadcast = Ether(
        dst="ff:ff:ff:ff:ff:ff"
    )


    packet = (
        broadcast /
        arp_request
    )


    answered, unanswered = srp(
        packet,
        iface=INTERFACE,
        timeout=3,
        retry=1,
        verbose=False
    )


    devices = []

    seen_ips = set()


    for sent_packet, received_packet in answered:

        device_ip = (
            received_packet.psrc
        )

        device_mac = (
            received_packet.hwsrc.lower()
        )


        # Prevent duplicate results
        if device_ip in seen_ips:

            continue


        seen_ips.add(
            device_ip
        )


        hostname = get_hostname(
            device_ip
        )


        vendor = get_vendor(
            device_mac
        )


        devices.append(
            {
                "ip_address": device_ip,
                "mac_address": device_mac,
                "hostname": hostname,
                "vendor": vendor
            }
        )


    devices.sort(
        key=lambda device:
            ip_address(
                device["ip_address"]
            )
    )


    return devices


def print_devices(devices):
    """
    Print discovered devices in the terminal.
    """

    print()

    print(
        "NetSniff Device Discovery"
    )

    print("=" * 100)


    print(
        f"{'IP Address':<18}"
        f"{'MAC Address':<20}"
        f"{'Hostname':<28}"
        f"{'Vendor':<30}"
    )


    print("-" * 100)


    for device in devices:

        hostname = (
            device["hostname"]
            or "Unknown"
        )

        vendor = (
            device["vendor"]
            or "Unknown"
        )


        print(
            f"{device['ip_address']:<18}"
            f"{device['mac_address']:<20}"
            f"{hostname:<28}"
            f"{vendor:<30}"
        )


    print("-" * 100)


    print(
        f"Devices discovered: "
        f"{len(devices)}"
    )

    print()


if __name__ == "__main__":

    devices = discover_devices()


    print_devices(
        devices
    )


    save_discovered_devices(
        devices
    )


    print(
        f"[+] Saved "
        f"{len(devices)} devices "
        f"to PostgreSQL"
    )

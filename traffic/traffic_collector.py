import subprocess
from collections import Counter

from database.traffic import save_traffic_snapshot


INTERFACE = "enp2s0"
CAPTURE_SECONDS = 20


def normalize_protocol(protocol):
    protocol = protocol.upper().strip()

    protocol_names = {
        "SSHV2": "SSH",
        "HTTP/JSON": "HTTP",
        "IGMPV2": "IGMP",
        "IGMPV3": "IGMP",
        "0X8899": "REALTEK_L2"
    }

    return protocol_names.get(protocol, protocol)


def collect_traffic():
    command = [
        "tshark",
        "-i",
        INTERFACE,
        "-a",
        f"duration:{CAPTURE_SECONDS}",
        "-n",
        "-T",
        "fields",
        "-E",
        "separator=\t",
        "-e",
        "frame.len",
        "-e",
        "_ws.col.Protocol"
    ]

    print(
        f"[*] Capturing traffic on {INTERFACE} "
        f"for {CAPTURE_SECONDS} seconds..."
    )

    result = subprocess.run(
        command,
        capture_output=True,
        text=True
    )

    protocol_counts = Counter()

    total_packets = 0
    total_bytes = 0

    for line in result.stdout.splitlines():
        parts = line.split("\t")

        if not parts:
            continue

        try:
            frame_length = int(parts[0])
        except (ValueError, IndexError):
            continue

        protocol = "UNKNOWN"

        if len(parts) > 1 and parts[1]:
            protocol = normalize_protocol(parts[1])

        total_packets += 1
        total_bytes += frame_length

        protocol_counts[protocol] += 1

    return {
        "duration_seconds": CAPTURE_SECONDS,
        "total_packets": total_packets,
        "total_bytes": total_bytes,
        "protocol_counts": dict(protocol_counts)
    }


def print_summary(snapshot):
    print()
    print("NetSniff Traffic Summary")
    print("=" * 45)

    print(
        f"Packets observed: "
        f"{snapshot['total_packets']}"
    )

    print(
        f"Bytes observed:   "
        f"{snapshot['total_bytes']}"
    )

    print()
    print("Protocols")
    print("-" * 45)

    sorted_protocols = sorted(
        snapshot["protocol_counts"].items(),
        key=lambda item: item[1],
        reverse=True
    )

    for protocol, count in sorted_protocols:
        print(
            f"{protocol:<20}"
            f"{count:>8}"
        )

    print("=" * 45)
    print()


if __name__ == "__main__":
    snapshot = collect_traffic()

    print_summary(snapshot)

    save_traffic_snapshot(
        snapshot["duration_seconds"],
        snapshot["total_packets"],
        snapshot["total_bytes"],
        snapshot["protocol_counts"]
    )

    print(
        "[+] Traffic snapshot saved to PostgreSQL"
    )
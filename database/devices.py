from psycopg2.extras import RealDictCursor

from database.connection import get_connection


def save_discovered_devices(devices):
    """
    Save discovered devices to PostgreSQL.

    Existing devices are updated by MAC address.
    Custom display names are never overwritten
    by automatic discovery.
    """

    connection = get_connection()
    cursor = connection.cursor()

    query = """
        INSERT INTO devices (
            ip_address,
            mac_address,
            hostname,
            vendor,
            first_seen,
            last_seen,
            is_online
        )
        VALUES (
            %s,
            %s,
            %s,
            %s,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP,
            TRUE
        )

        ON CONFLICT (mac_address)

        DO UPDATE SET
            ip_address = EXCLUDED.ip_address,

            hostname = COALESCE(
                EXCLUDED.hostname,
                devices.hostname
            ),

            vendor = COALESCE(
                EXCLUDED.vendor,
                devices.vendor
            ),

            last_seen = CURRENT_TIMESTAMP,

            is_online = TRUE;
    """

    for device in devices:
        cursor.execute(
            query,
            (
                device["ip_address"],
                device["mac_address"],
                device.get("hostname"),
                device.get("vendor")
            )
        )

    # Allow devices to miss a few scans before
    # marking them offline.
    cursor.execute(
        """
        UPDATE devices
        SET is_online = FALSE
        WHERE last_seen <
              CURRENT_TIMESTAMP - INTERVAL '3 minutes';
        """
    )

    connection.commit()

    cursor.close()
    connection.close()


def get_devices():
    """
    Return all known devices.
    """

    connection = get_connection()

    cursor = connection.cursor(
        cursor_factory=RealDictCursor
    )

    cursor.execute(
        """
        SELECT
            id,
            ip_address,
            mac_address,
            display_name,
            hostname,
            vendor,
            first_seen,
            last_seen,
            is_online
        FROM devices
        ORDER BY
            is_online DESC,
            ip_address::inet;
        """
    )

    devices = cursor.fetchall()

    cursor.close()
    connection.close()

    return devices


def update_device_name(device_id, display_name):
    """
    Set or clear a custom device display name.
    """

    connection = get_connection()

    cursor = connection.cursor(
        cursor_factory=RealDictCursor
    )

    cursor.execute(
        """
        UPDATE devices
        SET display_name = %s
        WHERE id = %s

        RETURNING
            id,
            ip_address,
            mac_address,
            display_name,
            hostname,
            vendor,
            first_seen,
            last_seen,
            is_online;
        """,
        (
            display_name,
            device_id
        )
    )

    device = cursor.fetchone()

    connection.commit()

    cursor.close()
    connection.close()

    return device
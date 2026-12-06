import json

from psycopg2.extras import RealDictCursor

from database.connection import get_connection


def save_traffic_snapshot(
    duration_seconds,
    total_packets,
    total_bytes,
    protocol_counts
):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO traffic_snapshots (
            duration_seconds,
            total_packets,
            total_bytes,
            protocol_counts
        )
        VALUES (%s, %s, %s, %s);
        """,
        (
            duration_seconds,
            total_packets,
            total_bytes,
            json.dumps(protocol_counts)
        )
    )

    connection.commit()

    cursor.close()
    connection.close()


def get_traffic_snapshots(limit=50):
    connection = get_connection()

    cursor = connection.cursor(
        cursor_factory=RealDictCursor
    )

    cursor.execute(
        """
        SELECT
            id,
            captured_at,
            duration_seconds,
            total_packets,
            total_bytes,
            protocol_counts
        FROM traffic_snapshots
        ORDER BY captured_at DESC
        LIMIT %s;
        """,
        (limit,)
    )

    snapshots = cursor.fetchall()

    cursor.close()
    connection.close()

    return snapshots
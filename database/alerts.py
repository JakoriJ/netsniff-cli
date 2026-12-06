from psycopg2.extras import RealDictCursor

from database.connection import get_connection


def get_security_events(limit=100):
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        SELECT
            id,
            timestamp,
            event_type,
            severity,
            source_ip,
            destination_ip,
            protocol,
            description,
            status,
            disposition,
            analyst_note,
            acknowledged_at,
            resolved_at,
            updated_at
        FROM security_events
        ORDER BY timestamp DESC
        LIMIT %s;
        """,
        (limit,)
    )

    events = cursor.fetchall()

    cursor.close()
    connection.close()

    return events


def get_security_event(event_id):
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        SELECT *
        FROM security_events
        WHERE id = %s;
        """,
        (event_id,)
    )

    event = cursor.fetchone()

    cursor.close()
    connection.close()

    return event


def acknowledge_event(event_id):
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        UPDATE security_events
        SET
            status = 'ACKNOWLEDGED',
            acknowledged_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = %s
        RETURNING *;
        """,
        (event_id,)
    )

    event = cursor.fetchone()
    connection.commit()

    cursor.close()
    connection.close()

    return event


def resolve_event(event_id):
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        UPDATE security_events
        SET
            status = 'RESOLVED',
            disposition = COALESCE(disposition, 'CONFIRMED'),
            resolved_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = %s
        RETURNING *;
        """,
        (event_id,)
    )

    event = cursor.fetchone()
    connection.commit()

    cursor.close()
    connection.close()

    return event


def mark_false_positive(event_id):
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        UPDATE security_events
        SET
            status = 'RESOLVED',
            disposition = 'FALSE_POSITIVE',
            resolved_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = %s
        RETURNING *;
        """,
        (event_id,)
    )

    event = cursor.fetchone()
    connection.commit()

    cursor.close()
    connection.close()

    return event


def update_event_note(event_id, note):
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        UPDATE security_events
        SET
            analyst_note = %s,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = %s
        RETURNING *;
        """,
        (note, event_id)
    )

    event = cursor.fetchone()
    connection.commit()

    cursor.close()
    connection.close()

    return event
from database.connection import get_connection


def save_event(event):
    # Save a NetSniff security alert to PostgreSQL
    connection = get_connection()
    cursor = connection.cursor()

    query = """
        INSERT INTO security_events (
            timestamp,
            event_type,
            severity,
            source_ip,
            destination_ip,
            protocol,
            description
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s)
    """

    values = (
        event.timestamp,
        event.event_type,
        event.severity,
        event.source_ip,
        event.destination_ip,
        event.protocol,
        event.description
    )

    cursor.execute(query, values)
    connection.commit()

    cursor.close()
    connection.close()
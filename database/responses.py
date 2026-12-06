from database.connection import get_connection


def row_to_dict(cursor, row):
    if row is None:
        return None

    columns = [
        description[0]
        for description in cursor.description
    ]

    return dict(zip(columns, row))


def get_response_actions(limit=100):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                id,
                created_at,
                device_id,
                ip_address,
                action,
                reason,
                duration_minutes,
                initiated_by,
                status,
                reverted_at,
                details
            FROM response_actions
            ORDER BY created_at DESC
            LIMIT %s;
            """,
            (limit,)
        )

        rows = cursor.fetchall()

        columns = [
            description[0]
            for description in cursor.description
        ]

        results = [
            dict(zip(columns, row))
            for row in rows
        ]

        cursor.close()

        return results

    finally:
        connection.close()


def get_response_action(action_id):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                id,
                created_at,
                device_id,
                ip_address,
                action,
                reason,
                duration_minutes,
                initiated_by,
                status,
                reverted_at,
                details
            FROM response_actions
            WHERE id = %s;
            """,
            (action_id,)
        )

        row = cursor.fetchone()

        result = row_to_dict(
            cursor,
            row
        )

        cursor.close()

        return result

    finally:
        connection.close()


def create_response_action(
    device_id,
    ip_address,
    action,
    reason=None,
    duration_minutes=None
):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        if action == "INVESTIGATE":
            status = "COMPLETED"

        elif action in {
            "WATCH",
            "TRUST"
        }:
            status = "ACTIVE"

        elif action in {
            "TEMPORARY_BLOCK",
            "QUARANTINE"
        }:
            status = "ENFORCEMENT_UNAVAILABLE"

        else:
            status = "PENDING"

        cursor.execute(
            """
            INSERT INTO response_actions (
                device_id,
                ip_address,
                action,
                reason,
                duration_minutes,
                status,
                details
            )
            VALUES (
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                '{}'::jsonb
            )
            RETURNING
                id,
                created_at,
                device_id,
                ip_address,
                action,
                reason,
                duration_minutes,
                initiated_by,
                status,
                reverted_at,
                details;
            """,
            (
                device_id,
                ip_address,
                action,
                reason,
                duration_minutes,
                status
            )
        )

        row = cursor.fetchone()

        result = row_to_dict(
            cursor,
            row
        )

        connection.commit()

        cursor.close()

        return result

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()
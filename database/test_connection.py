from database.connection import get_connection


def main():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "SELECT current_database(), current_user;"
    )

    database_name, user_name = cursor.fetchone()

    print(f"Connected to database: {database_name}")
    print(f"Connected as user: {user_name}")

    cursor.close()
    connection.close()


if __name__ == "__main__":
    main()
    
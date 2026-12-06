async function loadEvents() {

    try {

        const response = await fetch("/events");
        const events = await response.json();

        const table = document.getElementById("events-table");

        table.innerHTML = "";

        document.getElementById("event-count").textContent =
            events.length;

        if (events.length > 0) {
            document.getElementById("latest-severity").textContent =
                events[0].severity;
        }

        events.forEach(event => {

            const row = document.createElement("tr");

            const time =
                new Date(event.timestamp).toLocaleString();

            row.innerHTML = `
                <td>${time}</td>
                <td class="${event.severity.toLowerCase()}">
                    ${event.severity}
                </td>
                <td>${event.event_type}</td>
                <td>${event.source_ip}</td>
                <td>${event.destination_ip}</td>
                <td>${event.protocol}</td>
            `;

            table.appendChild(row);
        });

    }

    catch (error) {

        console.error(
            "Unable to load NetSniff events:",
            error
        );
    }
}


loadEvents();

setInterval(loadEvents, 5000);
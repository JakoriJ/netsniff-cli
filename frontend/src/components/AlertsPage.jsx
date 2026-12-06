import { useMemo, useState } from "react"
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronRight,
  CircleCheck,
  Clock3,
  Eye,
  MessageSquareText,
  Search,
  ShieldAlert,
  X
} from "lucide-react"

import {
  acknowledgeEvent,
  markEventFalsePositive,
  resolveEvent,
  updateEventNote
} from "../api"

import "./AlertsPage.css"


function formatDate(value) {
  if (!value) {
    return "Not available"
  }

  return new Date(value).toLocaleString()
}


function AlertsPage({
  events = [],
  onEventUpdated
}) {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [search, setSearch] = useState("")
  const [note, setNote] = useState("")
  const [actionLoading, setActionLoading] = useState("")
  const [error, setError] = useState("")


  const filteredEvents = useMemo(() => {
    const term = search.toLowerCase().trim()

    if (!term) {
      return events
    }

    return events.filter((event) => {
      const values = [
        event.event_type,
        event.severity,
        event.source_ip,
        event.destination_ip,
        event.protocol,
        event.description,
        event.status,
        event.disposition
      ]

      return values
        .filter(Boolean)
        .some((value) =>
          String(value)
            .toLowerCase()
            .includes(term)
        )
    })
  }, [events, search])


  const counts = useMemo(() => {
    return events.reduce(
      (result, event) => {
        if (event.status === "OPEN") {
          result.open++
        }

        if (event.status === "ACKNOWLEDGED") {
          result.acknowledged++
        }

        if (event.status === "RESOLVED") {
          result.resolved++
        }

        if (
          event.disposition ===
          "FALSE_POSITIVE"
        ) {
          result.falsePositive++
        }

        return result
      },
      {
        open: 0,
        acknowledged: 0,
        resolved: 0,
        falsePositive: 0
      }
    )
  }, [events])


  function openEvent(event) {
    setSelectedEvent(event)
    setNote(event.analyst_note || "")
    setError("")
  }


  function applyUpdate(updatedEvent) {
    setSelectedEvent(updatedEvent)
    setNote(updatedEvent.analyst_note || "")

    if (onEventUpdated) {
      onEventUpdated(updatedEvent)
    }
  }


  async function runAction(action) {
    if (!selectedEvent) {
      return
    }

    try {
      setActionLoading(action)
      setError("")

      let updatedEvent

      if (action === "acknowledge") {
        updatedEvent =
          await acknowledgeEvent(
            selectedEvent.id
          )
      }

      if (action === "resolve") {
        updatedEvent =
          await resolveEvent(
            selectedEvent.id
          )
      }

      if (action === "false-positive") {
        updatedEvent =
          await markEventFalsePositive(
            selectedEvent.id
          )
      }

      if (updatedEvent) {
        applyUpdate(updatedEvent)
      }
    } catch (err) {
      console.error(err)
      setError(
        "Unable to update this alert."
      )
    } finally {
      setActionLoading("")
    }
  }


  async function saveNote() {
    if (!selectedEvent) {
      return
    }

    try {
      setActionLoading("note")
      setError("")

      const updatedEvent =
        await updateEventNote(
          selectedEvent.id,
          note
        )

      applyUpdate(updatedEvent)
    } catch (err) {
      console.error(err)

      setError(
        "Unable to save analyst note."
      )
    } finally {
      setActionLoading("")
    }
  }


  return (
    <div className="alerts-console">

      <header className="alerts-header">

        <div>
          <div className="alerts-eyebrow">
            SECURITY OPERATIONS / INCIDENT QUEUE
          </div>

          <h1>
            Alert Investigation
          </h1>

          <p>
            Review detections, record analyst decisions
            and manage alert lifecycle.
          </p>
        </div>


        <div className="alerts-search">

          <Search size={17} />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search alert, IP, protocol..."
          />

        </div>

      </header>


      <section className="alerts-stats">

        <div className="alert-stat">
          <div className="alert-stat-icon open">
            <ShieldAlert size={19} />
          </div>

          <div>
            <span>Open</span>
            <strong>{counts.open}</strong>
          </div>
        </div>


        <div className="alert-stat">
          <div className="alert-stat-icon acknowledged">
            <Eye size={19} />
          </div>

          <div>
            <span>Acknowledged</span>
            <strong>
              {counts.acknowledged}
            </strong>
          </div>
        </div>


        <div className="alert-stat">
          <div className="alert-stat-icon resolved">
            <CircleCheck size={19} />
          </div>

          <div>
            <span>Resolved</span>
            <strong>
              {counts.resolved}
            </strong>
          </div>
        </div>


        <div className="alert-stat">
          <div className="alert-stat-icon false-positive">
            <Ban size={19} />
          </div>

          <div>
            <span>False Positive</span>
            <strong>
              {counts.falsePositive}
            </strong>
          </div>
        </div>

      </section>


      <section className="alerts-workspace">

        <div className="alerts-table-panel">

          <div className="alerts-panel-heading">

            <div>
              <span>
                DETECTION QUEUE
              </span>

              <h2>
                Security Alerts
              </h2>
            </div>

            <strong>
              {filteredEvents.length}
            </strong>

          </div>


          <div className="alerts-table-wrap">

            <table className="investigation-table">

              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Detection</th>
                  <th>Source</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Time</th>
                  <th></th>
                </tr>
              </thead>


              <tbody>

                {filteredEvents.map((event) => (

                  <tr
                    key={event.id}
                    onClick={() =>
                      openEvent(event)
                    }
                    className={
                      selectedEvent?.id ===
                      event.id
                        ? "selected"
                        : ""
                    }
                  >

                    <td>
                      <span
                        className={
                          `alert-severity ${event.severity.toLowerCase()}`
                        }
                      >
                        {event.severity}
                      </span>
                    </td>


                    <td>
                      <div className="alert-detection-name">
                        {event.event_type}
                      </div>

                      <span className="alert-protocol">
                        {event.protocol}
                      </span>
                    </td>


                    <td className="alert-ip">
                      {event.source_ip ||
                        "Unknown"}
                    </td>


                    <td className="alert-ip">
                      {event.destination_ip ||
                        "Unknown"}
                    </td>


                    <td>
                      <span
                        className={
                          `alert-status ${event.status.toLowerCase()}`
                        }
                      >
                        {event.status}
                      </span>
                    </td>


                    <td className="alert-time">
                      {formatDate(
                        event.timestamp
                      )}
                    </td>


                    <td>
                      <ChevronRight
                        size={16}
                      />
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>


            {filteredEvents.length === 0 && (
              <div className="alerts-empty">
                No alerts match the current search.
              </div>
            )}

          </div>

        </div>

      </section>


      {selectedEvent && (

        <div
          className="investigation-backdrop"
          onClick={() =>
            setSelectedEvent(null)
          }
        >

          <aside
            className="investigation-drawer"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="drawer-header">

              <div>

                <span>
                  INCIDENT
                  {" "}
                  #
                  {selectedEvent.id}
                </span>

                <h2>
                  {selectedEvent.event_type}
                </h2>

              </div>


              <button
                className="drawer-close"
                onClick={() =>
                  setSelectedEvent(null)
                }
              >
                <X size={20} />
              </button>

            </div>


            <div className="drawer-status-strip">

              <span
                className={
                  `alert-severity ${selectedEvent.severity.toLowerCase()}`
                }
              >
                {selectedEvent.severity}
              </span>


              <span
                className={
                  `alert-status ${selectedEvent.status.toLowerCase()}`
                }
              >
                {selectedEvent.status}
              </span>


              {selectedEvent.disposition && (
                <span className="drawer-disposition">
                  {
                    selectedEvent.disposition
                  }
                </span>
              )}

            </div>


            <div className="drawer-section">

              <div className="drawer-section-title">
                <AlertTriangle size={15} />
                Detection Summary
              </div>

              <p className="drawer-description">
                {
                  selectedEvent.description ||
                  "No description available."
                }
              </p>

            </div>


            <div className="drawer-section">

              <div className="drawer-section-title">
                Network Evidence
              </div>


              <div className="evidence-grid">

                <div>
                  <span>
                    Source
                  </span>

                  <strong>
                    {
                      selectedEvent.source_ip ||
                      "Unknown"
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Destination
                  </span>

                  <strong>
                    {
                      selectedEvent.destination_ip ||
                      "Unknown"
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Protocol
                  </span>

                  <strong>
                    {
                      selectedEvent.protocol ||
                      "Unknown"
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Detected
                  </span>

                  <strong>
                    {
                      formatDate(
                        selectedEvent.timestamp
                      )
                    }
                  </strong>
                </div>

              </div>

            </div>


            <div className="drawer-section">

              <div className="drawer-section-title">
                <Clock3 size={15} />
                Investigation Timeline
              </div>


              <div className="timeline-row">

                <span>
                  Detected
                </span>

                <strong>
                  {
                    formatDate(
                      selectedEvent.timestamp
                    )
                  }
                </strong>

              </div>


              <div className="timeline-row">

                <span>
                  Acknowledged
                </span>

                <strong>
                  {
                    formatDate(
                      selectedEvent.acknowledged_at
                    )
                  }
                </strong>

              </div>


              <div className="timeline-row">

                <span>
                  Resolved
                </span>

                <strong>
                  {
                    formatDate(
                      selectedEvent.resolved_at
                    )
                  }
                </strong>

              </div>

            </div>


            <div className="drawer-section">

              <div className="drawer-section-title">
                <MessageSquareText size={15} />
                Analyst Note
              </div>


              <textarea
                className="analyst-note"
                value={note}
                onChange={(event) =>
                  setNote(event.target.value)
                }
                placeholder="Document what you found..."
              />


              <button
                className="drawer-secondary-button"
                onClick={saveNote}
                disabled={
                  actionLoading === "note"
                }
              >
                {
                  actionLoading === "note"
                    ? "Saving..."
                    : "Save Note"
                }
              </button>

            </div>


            {error && (
              <div className="drawer-error">
                {error}
              </div>
            )}


            <div className="drawer-actions">

              <button
                className="drawer-action acknowledge"
                onClick={() =>
                  runAction("acknowledge")
                }
                disabled={
                  actionLoading ||
                  selectedEvent.status ===
                  "ACKNOWLEDGED"
                }
              >
                <Eye size={17} />

                Acknowledge
              </button>


              <button
                className="drawer-action resolve"
                onClick={() =>
                  runAction("resolve")
                }
                disabled={
                  actionLoading ||
                  selectedEvent.status ===
                  "RESOLVED"
                }
              >
                <CheckCircle2 size={17} />

                Resolve
              </button>


              <button
                className="drawer-action false-positive"
                onClick={() =>
                  runAction(
                    "false-positive"
                  )
                }
                disabled={
                  actionLoading ||
                  selectedEvent.disposition ===
                  "FALSE_POSITIVE"
                }
              >
                <Ban size={17} />

                False Positive
              </button>

            </div>

          </aside>

        </div>

      )}

    </div>
  )
}

export default AlertsPage
import { useEffect, useMemo, useState } from "react"

import {
  Ban,
  CheckCircle2,
  Eye,
  LockKeyhole,
  Search,
  ShieldAlert,
  ShieldCheck,
  Unlock
} from "lucide-react"

import {
  blockFirewallIP,
  createResponseAction,
  getFirewallStatus,
  getResponses,
  unblockFirewallIP
} from "../api"

import "./ResponseCenterPage.css"


const actions = [
  {
    key: "INVESTIGATE",
    label: "Investigate",
    icon: Search,
    disabled: false
  },
  {
    key: "WATCH",
    label: "Watch",
    icon: Eye,
    disabled: false
  },
  {
    key: "TRUST",
    label: "Trust",
    icon: CheckCircle2,
    disabled: false
  },
  {
    key: "TEMPORARY_BLOCK",
    label: "Temporary Block",
    icon: Ban,
    disabled: false
  },
  {
    key: "QUARANTINE",
    label: "Quarantine",
    icon: LockKeyhole,
    disabled: true
  }
]


function ResponseCenterPage({ devices = [] }) {
  const [responses, setResponses] = useState([])
  const [firewall, setFirewall] = useState(null)
  const [deviceId, setDeviceId] = useState("")
  const [action, setAction] = useState("INVESTIGATE")
  const [reason, setReason] = useState("")
  const [duration, setDuration] = useState(30)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [working, setWorking] = useState(false)


  async function loadResponses() {
    try {
      const data = await getResponses()
      setResponses(data)
    } catch (err) {
      console.error(err)
      setError("Unable to load response history.")
    }
  }


  async function loadFirewall() {
    try {
      const data = await getFirewallStatus()
      setFirewall(data)
    } catch (err) {
      console.error(err)
      setError("Unable to load firewall status.")
    }
  }


  useEffect(() => {
    loadResponses()
    loadFirewall()

    const refresh = setInterval(() => {
      loadResponses()
      loadFirewall()
    }, 10000)

    return () => clearInterval(refresh)
  }, [])


  useEffect(() => {
    if (!deviceId && devices.length > 0) {
      setDeviceId(String(devices[0].id))
    }
  }, [devices, deviceId])


  const selectedDevice = useMemo(
    () =>
      devices.find(
        (device) =>
          String(device.id) === String(deviceId)
      ),
    [devices, deviceId]
  )


  const selectedIP =
    selectedDevice?.ip_address || null


  const isBlocked =
    selectedIP &&
    firewall?.blocked_ipv4?.includes(selectedIP)


  async function handleSubmit(event) {
    event.preventDefault()

    if (!selectedDevice) {
      setError("Select a device first.")
      return
    }

    if (
      action === "TEMPORARY_BLOCK" &&
      !selectedIP
    ) {
      setError(
        "This device does not have an IP address."
      )
      return
    }

    setWorking(true)
    setError("")
    setMessage("")

    try {
      if (action === "TEMPORARY_BLOCK") {
        const firewallResult =
          await blockFirewallIP(selectedIP)

        setFirewall(firewallResult)
      }

      const created =
        await createResponseAction({
          device_id: selectedDevice.id,
          ip_address: selectedIP,
          action,
          reason: reason.trim() || null,
          duration_minutes:
            action === "WATCH" ||
            action === "TEMPORARY_BLOCK"
              ? Number(duration)
              : null
        })

      setResponses((current) => [
        created,
        ...current
      ])

      setReason("")

      if (action === "TEMPORARY_BLOCK") {
        setMessage(
          `Firewall rule added for ${selectedIP}.`
        )
      } else {
        setMessage(
          `${action.replaceAll("_", " ")} recorded successfully.`
        )
      }

    } catch (err) {
      console.error(err)
      setError(err.message)

    } finally {
      setWorking(false)
    }
  }


  async function removeBlock() {
    if (!selectedIP) {
      return
    }

    setWorking(true)
    setError("")
    setMessage("")

    try {
      const result =
        await unblockFirewallIP(selectedIP)

      setFirewall(result)

      setMessage(
        `Firewall rule removed for ${selectedIP}.`
      )

    } catch (err) {
      console.error(err)
      setError(err.message)

    } finally {
      setWorking(false)
    }
  }


  function deviceName(device) {
    return (
      device.display_name ||
      device.hostname ||
      device.ip_address ||
      `Device ${device.id}`
    )
  }


  return (
    <div className="response-page">

      <header className="response-header">
        <div>
          <div className="response-eyebrow">
            INCIDENT RESPONSE / CONTROL PLANE
          </div>

          <h1>
            Response Center
          </h1>

          <p>
            Investigate devices, record responses
            and manage NetSniff firewall rules.
          </p>
        </div>
      </header>


      {firewall && (
        <section className="firewall-summary">

          <div>
            <span>
              FIREWALL ENGINE
            </span>

            <strong className="firewall-ready">
              {
                firewall.ready
                  ? "READY"
                  : "UNAVAILABLE"
              }
            </strong>
          </div>


          <div>
            <span>
              ENGINE
            </span>

            <strong>
              {firewall.engine}
            </strong>
          </div>


          <div>
            <span>
              BLOCK RULES
            </span>

            <strong>
              {firewall.blocked_count}
            </strong>
          </div>


          <div>
            <span>
              TOPOLOGY
            </span>

            <strong>
              {firewall.topology}
            </strong>
          </div>


          <div>
            <span>
              NETWORK ENFORCEMENT
            </span>

            <strong
              className={
                firewall.network_enforcement
                  ? "firewall-ready"
                  : "firewall-limited"
              }
            >
              {
                firewall.network_enforcement
                  ? "ACTIVE"
                  : "LIMITED"
              }
            </strong>
          </div>

        </section>
      )}


      <div className="firewall-notice">

        <ShieldCheck size={17} />

        <div>
          <strong>
            NetSniff nftables engine is active
          </strong>

          <span>
            Rules are real, but household traffic
            does not currently traverse the passive
            SPAN sensor.
          </span>
        </div>

      </div>


      {error && (
        <div className="response-message error">
          {error}
        </div>
      )}


      {message && (
        <div className="response-message success">
          {message}
        </div>
      )}


      <section className="response-grid">

        <div className="response-panel">

          <div className="response-panel-heading">

            <div>
              <span>
                TARGET
              </span>

              <h2>
                Response Action
              </h2>
            </div>

            <ShieldAlert size={18} />

          </div>


          <form
            className="response-form"
            onSubmit={handleSubmit}
          >

            <label>
              Device

              <select
                value={deviceId}
                onChange={(event) =>
                  setDeviceId(event.target.value)
                }
              >
                {devices.map((device) => (
                  <option
                    key={device.id}
                    value={device.id}
                  >
                    {deviceName(device)}
                    {" — "}
                    {device.ip_address || "No IP"}
                  </option>
                ))}
              </select>
            </label>


            {selectedDevice && (
              <div className="response-device">

                <div>
                  <span>
                    DEVICE
                  </span>

                  <strong>
                    {deviceName(selectedDevice)}
                  </strong>
                </div>


                <div>
                  <span>
                    IP ADDRESS
                  </span>

                  <strong>
                    {selectedIP || "Unknown"}
                  </strong>
                </div>


                <div>
                  <span>
                    MAC ADDRESS
                  </span>

                  <strong>
                    {
                      selectedDevice.mac_address ||
                      "Unknown"
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    FIREWALL
                  </span>

                  <strong
                    className={
                      isBlocked
                        ? "firewall-blocked"
                        : "firewall-clear"
                    }
                  >
                    {
                      isBlocked
                        ? "RULE ACTIVE"
                        : "CLEAR"
                    }
                  </strong>
                </div>

              </div>
            )}


            <div className="response-actions">

              {actions.map((item) => {
                const Icon = item.icon

                return (
                  <button
                    type="button"
                    key={item.key}
                    disabled={item.disabled}
                    className={
                      action === item.key
                        ? "response-action selected"
                        : "response-action"
                    }
                    onClick={() =>
                      setAction(item.key)
                    }
                  >

                    <Icon size={18} />

                    <div>
                      <strong>
                        {item.label}
                      </strong>

                      {
                        item.key ===
                          "TEMPORARY_BLOCK" &&
                        (
                          <small>
                            NFTABLES RULE
                          </small>
                        )
                      }

                      {
                        item.disabled &&
                        (
                          <small>
                            NOT AVAILABLE
                          </small>
                        )
                      }
                    </div>

                  </button>
                )
              })}

            </div>


            {
              (
                action === "WATCH" ||
                action === "TEMPORARY_BLOCK"
              ) && (
                <label>
                  Duration

                  <select
                    value={duration}
                    onChange={(event) =>
                      setDuration(event.target.value)
                    }
                  >
                    <option value="30">
                      30 minutes
                    </option>

                    <option value="60">
                      1 hour
                    </option>

                    <option value="240">
                      4 hours
                    </option>

                    <option value="1440">
                      24 hours
                    </option>
                  </select>
                </label>
              )
            }


            <label>
              Analyst Reason

              <textarea
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder="Reason for this response action..."
              />
            </label>


            <button
              type="submit"
              className="execute-response"
              disabled={working}
            >
              <ShieldAlert size={18} />

              {
                working
                  ? "Processing..."
                  : "Execute Response"
              }
            </button>


            {isBlocked && (
              <button
                type="button"
                className="remove-block"
                onClick={removeBlock}
                disabled={working}
              >
                <Unlock size={17} />

                Remove Firewall Rule
              </button>
            )}

          </form>

        </div>


        <div className="response-panel">

          <div className="response-panel-heading">

            <div>
              <span>
                AUDIT TRAIL
              </span>

              <h2>
                Response History
              </h2>
            </div>

          </div>


          <div className="response-history">

            {
              responses.length === 0
                ? (
                  <div className="response-empty">
                    No response actions recorded.
                  </div>
                )
                : (
                  responses.map((response) => (
                    <article
                      key={response.id}
                      className="response-history-item"
                    >

                      <div className="response-history-top">

                        <strong>
                          {
                            response.action
                              .replaceAll(
                                "_",
                                " "
                              )
                          }
                        </strong>

                        <span>
                          {response.status}
                        </span>

                      </div>


                      <div className="response-ip">
                        {response.ip_address}
                      </div>


                      {response.reason && (
                        <p>
                          {response.reason}
                        </p>
                      )}


                      <small>
                        {
                          new Date(
                            response.created_at
                          ).toLocaleString()
                        }
                      </small>

                    </article>
                  ))
                )
            }

          </div>

        </div>

      </section>

    </div>
  )
}


export default ResponseCenterPage
import {
  Check,
  Pencil,
  Router,
  Server,
  Wifi,
  X
} from "lucide-react"

import {
  useState
} from "react"

import {
  renameDevice
} from "../api"


function getDeviceIcon(device) {

  const identity = (
    device.display_name ||
    device.hostname ||
    ""
  ).toLowerCase()

  if (
    identity.includes("gateway") ||
    identity.includes("router")
  ) {
    return <Router size={21} />
  }

  if (
    identity.includes("netsniff") ||
    identity.includes("sensor")
  ) {
    return <Server size={21} />
  }

  return <Wifi size={21} />
}


function getDeviceName(device) {

  if (device.display_name) {
    return device.display_name
  }

  if (device.hostname) {
    return device.hostname
  }

  return "Unknown Device"
}


function DevicesPage({
  devices,
  onDeviceRenamed
}) {

  const [editingId, setEditingId] =
    useState(null)

  const [nameInput, setNameInput] =
    useState("")

  const [saving, setSaving] =
    useState(false)

  const [error, setError] =
    useState("")


  const sortedDevices =
    [...devices].sort(
      (a, b) =>
        a.ip_address.localeCompare(
          b.ip_address,
          undefined,
          {
            numeric: true
          }
        )
    )


  const onlineDevices =
    devices.filter(
      (device) =>
        device.is_online
    ).length


  function startEditing(device) {

    setEditingId(device.id)

    setNameInput(
      device.display_name ||
      device.hostname ||
      ""
    )

    setError("")
  }


  function cancelEditing() {

    setEditingId(null)

    setNameInput("")

    setError("")
  }


  async function saveName(device) {

    try {

      setSaving(true)
      setError("")

      const cleanedName =
        nameInput.trim()

      const updatedDevice =
        await renameDevice(
          device.id,
          cleanedName || null
        )


      if (onDeviceRenamed) {

        onDeviceRenamed(
          updatedDevice
        )

      }


      setEditingId(null)
      setNameInput("")

    }

    catch (err) {

      console.error(err)

      setError(
        "Unable to save device name."
      )

    }

    finally {

      setSaving(false)

    }

  }


  return (

    <div className="devices-page">

      <div className="page-heading">

        <div>

          <h2>
            Devices
          </h2>

          <p>
            Devices discovered on the local network
          </p>

        </div>


        <div className="device-summary">

          <span className="live-dot online"></span>

          {onlineDevices} online

        </div>

      </div>


      {
        error && (

          <div className="error-banner">
            {error}
          </div>

        )
      }


      <div className="device-stat-grid">

        <div className="device-stat-card">

          <span>
            Known Devices
          </span>

          <strong>
            {devices.length}
          </strong>

        </div>


        <div className="device-stat-card">

          <span>
            Online
          </span>

          <strong className="green-text">
            {onlineDevices}
          </strong>

        </div>


        <div className="device-stat-card">

          <span>
            Offline
          </span>

          <strong>
            {
              devices.length -
              onlineDevices
            }
          </strong>

        </div>

      </div>


      <div className="panel device-panel">

        <div className="panel-heading">

          <div>

            <h3>
              Network Inventory
            </h3>

            <p>
              ARP discovered devices stored by NetSniff
            </p>

          </div>

        </div>


        <div className="device-list">

          {
            sortedDevices.map(
              (device) => (

                <div
                  className="device-row"
                  key={device.id}
                >

                  <div className="device-icon">

                    {
                      getDeviceIcon(
                        device
                      )
                    }

                  </div>


                  <div className="device-identity">

                    {
                      editingId ===
                      device.id ? (

                        <div className="device-name-editor">

                          <input
                            type="text"
                            value={nameInput}
                            maxLength={255}
                            autoFocus
                            onChange={(event) =>
                              setNameInput(
                                event.target.value
                              )
                            }
                            onKeyDown={(event) => {

                              if (
                                event.key === "Enter"
                              ) {
                                saveName(device)
                              }

                              if (
                                event.key === "Escape"
                              ) {
                                cancelEditing()
                              }

                            }}
                          />


                          <button
                            className="device-edit-button save"
                            onClick={() =>
                              saveName(device)
                            }
                            disabled={saving}
                            title="Save name"
                          >
                            <Check size={15} />
                          </button>


                          <button
                            className="device-edit-button cancel"
                            onClick={
                              cancelEditing
                            }
                            disabled={saving}
                            title="Cancel"
                          >
                            <X size={15} />
                          </button>

                        </div>

                      ) : (

                        <div className="device-name-line">

                          <strong>
                            {
                              getDeviceName(
                                device
                              )
                            }
                          </strong>


                          <button
                            className="device-rename-button"
                            onClick={() =>
                              startEditing(
                                device
                              )
                            }
                            title="Edit device name"
                          >
                            <Pencil size={13} />
                          </button>

                        </div>

                      )
                    }


                    <span>
                      {device.mac_address}
                    </span>

                  </div>


                  <div className="device-field">

                    <span>
                      IP Address
                    </span>

                    <strong>
                      {device.ip_address}
                    </strong>

                  </div>


                  <div className="device-field">

                    <span>
                      Hostname
                    </span>

                    <strong>

                      {
                        device.hostname ||
                        "Unknown"
                      }

                    </strong>

                  </div>


                  <div className="device-field">

                    <span>
                      Vendor
                    </span>

                    <strong>

                      {
                        device.vendor ||
                        "Unknown"
                      }

                    </strong>

                  </div>


                  <div className="device-field">

                    <span>
                      Last Seen
                    </span>

                    <strong>

                      {
                        new Date(
                          device.last_seen
                        ).toLocaleString()
                      }

                    </strong>

                  </div>


                  <div
                    className={
                      device.is_online
                        ? "device-status online-status"
                        : "device-status offline-status"
                    }
                  >

                    <span
                      className={
                        device.is_online
                          ? "live-dot online"
                          : "live-dot offline"
                      }
                    ></span>

                    {
                      device.is_online
                        ? "Online"
                        : "Offline"
                    }

                  </div>

                </div>

              )
            )
          }

        </div>

      </div>

    </div>

  )
}


export default DevicesPage
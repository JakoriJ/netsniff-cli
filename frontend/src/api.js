export async function getEvents() {
  const response = await fetch("/events")

  if (!response.ok) {
    throw new Error("Unable to load security events")
  }

  return response.json()
}


export async function getHealth() {
  const response = await fetch("/health")

  if (!response.ok) {
    throw new Error("Unable to check NetSniff sensor")
  }

  return response.json()
}


export async function getDevices() {
  const response = await fetch("/devices")

  if (!response.ok) {
    throw new Error("Unable to load network devices")
  }

  return response.json()
}

export async function renameDevice(
  deviceId,
  displayName
)

{
  const response = await fetch(
    `/devices/${deviceId}/name`,
    {
      method: "PATCH",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        display_name: displayName
      })
    }
  )

  if (!response.ok) {
    throw new Error(
      "Unable to rename device"
    )
  }

  return response.json()
}

export async function getTraffic(limit = 60) {
  const response = await fetch(`/traffic?limit=${limit}`)

  if (!response.ok) {
    throw new Error("Unable to load traffic data")
  }

  return response.json()
}

export async function acknowledgeEvent(eventId) {
  const response = await fetch(
    `/events/${eventId}/acknowledge`,
    {
      method: "PATCH"
    }
  )

  if (!response.ok) {
    throw new Error("Unable to acknowledge alert")
  }

  return response.json()
}


export async function resolveEvent(eventId) {
  const response = await fetch(
    `/events/${eventId}/resolve`,
    {
      method: "PATCH"
    }
  )

  if (!response.ok) {
    throw new Error("Unable to resolve alert")
  }

  return response.json()
}


export async function markEventFalsePositive(eventId) {
  const response = await fetch(
    `/events/${eventId}/false-positive`,
    {
      method: "PATCH"
    }
  )

  if (!response.ok) {
    throw new Error("Unable to mark false positive")
  }

  return response.json()
}


export async function updateEventNote(eventId, analystNote) {
  const response = await fetch(
    `/events/${eventId}/note`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        analyst_note: analystNote
      })
    }
  )

  if (!response.ok) {
    throw new Error("Unable to save analyst note")
  }

  return response.json()
}

export async function getRules() {
  const response = await fetch("/rules")

  if (!response.ok) {
    throw new Error("Unable to load detection policies")
  }

  return response.json()
}


export async function updateRule(ruleKey, updates) {
  const response = await fetch(
    `/rules/${ruleKey}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updates)
    }
  )

  if (!response.ok) {
    throw new Error("Unable to update detection policy")
  }

  return response.json()
}

    export async function getAdminStatus() {
  const response = await fetch("/admin/status")

  if (!response.ok) {
    throw new Error(
      "Unable to load administration status"
    )
  }

  return response.json()
}

export async function getResponses(limit = 100) {
  const response = await fetch(
    `/responses?limit=${limit}`
  )

  if (!response.ok) {
    throw new Error(
      "Unable to load response actions"
    )
  }

  return response.json()
}


export async function createResponseAction(payload) {
  const response = await fetch(
    "/responses",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    }
  )

  if (!response.ok) {
    const error = await response.json()

    throw new Error(
      error.detail ||
      "Unable to create response action"
    )
  }

  return response.json()
}

export async function getFirewallStatus() {
  const response = await fetch(
    "/firewall/status"
  )

  if (!response.ok) {
    throw new Error(
      "Unable to load firewall status"
    )
  }

  return response.json()
}


export async function blockFirewallIP(ipAddress) {
  const response = await fetch(
    "/firewall/block",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ip_address: ipAddress
      })
    }
  )

  if (!response.ok) {
    const error = await response.json()

    throw new Error(
      error.detail ||
      "Unable to create firewall rule"
    )
  }

  return response.json()
}


export async function unblockFirewallIP(ipAddress) {
  const response = await fetch(
    "/firewall/unblock",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ip_address: ipAddress
      })
    }
  )

  if (!response.ok) {
    const error = await response.json()

    throw new Error(
      error.detail ||
      "Unable to remove firewall rule"
    )
  }

  return response.json()
}
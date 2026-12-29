# Expert video consultations

Consultations are a proposed extension. The current application does not provide video calls, expert appointments or signaling.

An implementation would store expert profiles and appointments in PostgreSQL, including participant IDs, time zone, status and a record of consent. Farmers could request a slot. Verified experts would accept or decline it. The server would check both participants' identities and the appointment state before permitting signaling.

Use a separately deployed, authenticated WebSocket signaling service to exchange WebRTC session descriptions and ICE candidates. Short-lived access tokens should be scoped to one appointment and one participant. ICE servers and their credentials must be configured through environment variables. A TURN server may be necessary when direct connections fail. The server should reject messages from nonparticipants and should not log session descriptions or candidate addresses.

Provide explicit camera and microphone controls, permission feedback, a clear end-call action and a connection failure state. Recording must be a separate opt-in feature with consent, access rules, retention and deletion controls. Neither an appointment request nor a connected call should be represented as an expert diagnosis.

Before offering this to real users, test participant isolation, appointment expiry, token replay, signaling rate limits, reconnection, accessibility, camera permissions, TURN connectivity and deletion of consultation history. Perform a privacy and security review with qualified experts.

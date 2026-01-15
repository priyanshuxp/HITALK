## Omegle clone using WebRTC (p2p)



filter for face 
Simplest tool (browser-only, free)
✅ MediaPipe Face Mesh

Runs fully in browser

No backend

No API key

Real-time (30 FPS)

Used by Google

This is the industry standard for lightweight face filters.

Conceptual flow (important)
Camera → Video
       → FaceMesh → landmarks
       → Canvas draw (glasses at eye positions)
       → canvas.captureStream()
       → WebRTC






stop nudity
Option 1 (BEST for you): Client-side nudity detection (recommended)
How it works

Capture video frames locally

Run an ML model in the browser

If nudity detected:

Blur video

Freeze stream

Kick user

Show warning

Stop sending stream to peer

This is exactly how Omegle-style sites do it
Best library: NSFWJS (TensorFlow.js)
What it detects

Nude

Porn

Sexy

Underwear

Suggestive skin exposure

Runs entirely in browser.

High-level flow
Camera → Video
       → Canvas (frame capture)
       → NSFW model
       → if unsafe → stop stream
       → WebRTC
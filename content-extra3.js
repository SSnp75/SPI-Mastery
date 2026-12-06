// Third batch: gaps found in coverage check. Loaded after content-extra2.js.
TOPICS.push(
  {
    level: "advanced",
    title: "Board loading in the timing budget",
    summary: "Every device and trace adds capacitance. The added load slows the edge and shifts the timing budget.",
    points: [
      "Add up the input capacitance of every device on the line, plus the trace and stub capacitance. Include the connector and the probe.",
      "More load slows the rise and fall times and increases tCO on the driving device. Use the datasheet's load-versus-delay curve, if it has one.",
      "Measure the edges on the loaded board, and derate the timing budget if the measured edges are slower than the datasheet assumed."
    ]
  },
  {
    level: "mastery",
    title: "Protocol acknowledgments and handshakes",
    summary: "SPI has no acknowledge bit. Any confirmation must come from the device protocol.",
    points: [
      "Echo the command or the address back in the first response bytes, so the controller can check the device heard it.",
      "Use a status byte at the end of a frame, with a bit for accepted, busy, or error.",
      "Add a handshake timeout. If no acknowledgment arrives in time, retry the command, then report the failure."
    ]
  },
  {
    level: "mastery",
    title: "Stuck lines and recovery",
    summary: "A line stuck high or low, or a stuck CS, blocks every transfer. Recovery must clear the line without a power cycle.",
    points: [
      "Detect a stuck line with a timeout and a device-ID read. A MISO stuck at 0x00 or 0xFF is a common sign.",
      "Recover in steps: release CS high, clock out a few idle cycles, and retry the ID read.",
      "If that fails, pulse the peripheral's reset pin through a GPIO, re-initialize the bus, and log the event for field diagnosis."
    ]
  }
);

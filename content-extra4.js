// Fourth batch: remaining gaps from the full syllabus check. Loaded after content-extra3.js.
TOPICS.push(
  {
    level: "basic",
    title: "Ground-reference differences between devices",
    summary: "Two devices with different ground potentials see the signals shifted against each other.",
    points: [
      "A signal is a voltage relative to its own ground. If two grounds differ, a logic high on one side can read as a low on the other.",
      "Connect the grounds with a low-impedance return next to the signal traces. Avoid routing the return through a long path.",
      "When the grounds must stay apart, use an isolator or a differential interface, and include its delay in the timing budget."
    ]
  },
  {
    level: "advanced",
    title: "Output drive strength, input capacitance, and loading",
    summary: "Drive strength sets how fast an edge rises. Input capacitance and loading set how much charge the driver must move.",
    points: [
      "A stronger driver makes faster edges but more ringing and EMI. Pick the drive setting that meets the edge-rate target and no faster.",
      "Each device input adds its own capacitance (often a few pF). Add the values for every device on the line before you size the driver.",
      "Use the driver's output impedance and the total load to estimate the rise time: rise time is roughly 2.2 times the RC product."
    ]
  },
  {
    level: "advanced",
    title: "Comparing SPI with parallel and memory buses",
    summary: "Parallel and memory buses trade many data pins for speed. SPI trades speed for few pins.",
    points: [
      "Parallel buses (for example 8-bit or 16-bit device buses): many data pins, faster per clock, and more board area and crosstalk.",
      "Memory buses (for example DDR or NOR parallel flash): very high throughput, tight timing, and a need for training and careful layout.",
      "SPI suits low to moderate throughput with few pins. Move to a parallel or memory bus when the throughput target needs more lanes."
    ]
  },
  {
    level: "advanced",
    title: "Protocol overhead and bus utilization",
    summary: "Bus utilization is the share of bus time spent moving payload. Overhead is everything else.",
    points: [
      "Utilization = payload time / (payload time + command, address, dummy, gap, and turnaround time).",
      "Small transfers have high overhead. A 1-byte read with a 4-byte command and a 2-byte gap may use more than half the transfer time on overhead.",
      "Combine reads, use burst commands, and reduce gaps to raise utilization. Measure it on the real board, not only in the calculation."
    ]
  },
  {
    level: "mastery",
    title: "Implementing CPOL and CPHA correctly",
    summary: "The mode bits decide when data changes and when it is sampled. A wrong edge choice breaks every transfer.",
    points: [
      "Implement the mode as two independent settings: the idle level of SCLK (CPOL) and the sampling edge (CPHA). Do not hard-code one combination.",
      "In hardware, set the shift-out edge and the sample-in edge from the two bits. In software, toggle SCLK only at the edges the mode calls for.",
      "Verify all four modes in simulation or on a loopback setup, and check the first and last bit of each frame."
    ]
  },
  {
    level: "mastery",
    title: "Oscilloscope verification of voltage margins and edge quality",
    summary: "A scope shows whether the signal has enough margin above and below the thresholds, and whether the edges are clean.",
    points: [
      "Measure VIH and VIL margin: the high level at the receiver should exceed VIH by a safe amount, and the low level should sit below VIL.",
      "Check overshoot, undershoot, and ringing at the receiver, with a short ground spring on the probe.",
      "Measure at the minimum and maximum supply voltage and temperature. A margin that passes at room temperature can fail at a corner."
    ]
  },
  {
    level: "mastery",
    title: "Protecting sensitive data on shared buses",
    summary: "Anything on a shared bus can be read. Keep secrets off the bus, or protect them when they must travel.",
    points: [
      "Keep keys and unencrypted secrets inside the controller or a secure element. Do not send them over the bus in plaintext.",
      "When data must travel, encrypt it and authenticate it. A CRC alone does not stop an attacker from changing the data.",
      "Limit who can read the bus: restrict debug access, and disable read-out on parts that support it."
    ]
  },
  {
    level: "mastery",
    title: "Power trade-offs in SPI designs",
    summary: "Each switching edge uses energy, and each pull-up or pull-down draws current while the line holds a level.",
    points: [
      "Dynamic power grows with clock frequency, load capacitance, and voltage squared. Lower the clock or the load to save power.",
      "Pull-ups and pull-downs draw static current when a line is held low. Use the smallest resistor value that meets the rise time.",
      "Stopping SCLK and tri-stating idle lines saves power, but check the device's wake-up time before you use this."
    ]
  }
);

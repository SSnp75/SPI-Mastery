// Additional topics. Loaded after content.js and appended to TOPICS.
TOPICS.push(
  // ---------- BASIC ----------
  {
    level: "basic",
    title: "CMOS push-pull signaling and logic thresholds",
    summary: "SPI pins drive a high or low level and read the level on the other side against thresholds.",
    points: [
      "A push-pull output drives both high (toward VDD) and low (toward ground) with low impedance.",
      "An input reads a high above VIH and a low below VIL. Between those levels the result is undefined.",
      "CMOS thresholds scale with the supply. Typical values are near 70 percent and 30 percent of VDD, but use the datasheet numbers."
    ]
  },
  {
    level: "basic",
    title: "Voltage compatibility between devices",
    summary: "A controller and peripheral must agree on I/O voltage, or the signals will be wrong or damage the parts.",
    points: [
      "Check VOH and VOL of the driver against VIH and VIL of the receiver, at the same supply voltage.",
      "A 3.3 V output can drive a 5 V input that accepts 3.3 V logic. A 5 V output into a 3.3 V input can damage it without protection.",
      "Use a level shifter when the voltage ranges do not overlap."
    ]
  },
  {
    level: "basic",
    title: "Three-wire and half-duplex SPI",
    summary: "Some devices share one data line for both directions, which reduces the pin count.",
    points: [
      "Three-wire SPI: SCLK, one bidirectional data line (SDIO), and CS.",
      "The controller drives the data line for the command and address, then turns it around so the peripheral can drive the data.",
      "Turnaround must be timed in the controller so both sides never drive the line at once."
    ]
  },
  {
    level: "basic",
    title: "Dedicated chip select per peripheral",
    summary: "Each peripheral gets its own CS line, so only one device listens at a time.",
    points: [
      "The controller needs one CS output per peripheral. A decoder or a GPIO bank can supply them when the pin count is short.",
      "Peripherals that share MOSI, SCLK, and MISO must tri-state MISO whenever their CS is high.",
      "Dedicated CS is simple and robust. It costs one pin per device."
    ]
  },

  // ---------- ADVANCED ----------
  {
    level: "advanced",
    title: "Rise and fall time versus clock frequency",
    summary: "A signal needs a rise time short enough for its period, or the sampling edge lands in the transition.",
    points: [
      "A common rule: keep the rise time below about 10 to 20 percent of the clock period.",
      "Higher drive strength shortens the edge but adds ringing and EMI. Choose the slowest edge that still meets timing.",
      "Load capacitance from the pins and traces stretches the edge. Add up the input capacitance of every device on the line."
    ]
  },
  {
    level: "advanced",
    title: "PCB trace impedance and transmission lines",
    summary: "A fast trace behaves like a transmission line once its length is a meaningful fraction of the edge length.",
    points: [
      "On FR-4 a trace delays a signal by roughly 150 ps per inch (about 6 ns per meter). Check the stackup for your board.",
      "Controlled impedance (often about 50 ohms single-ended) keeps reflections small on long runs.",
      "Route each signal over a continuous ground plane so the return current has a short path."
    ]
  },
  {
    level: "advanced",
    title: "Reflections, ringing, overshoot, and undershoot",
    summary: "Impedance mismatch sends part of the edge back to the driver, which shows up as ringing.",
    points: [
      "Overshoot above VDD and undershoot below ground can damage inputs or trigger a false edge.",
      "Ringing near the threshold causes extra clock transitions. Measure the edge at the receiver, not at the driver.",
      "Fix ringing with a series resistor, shorter stubs, or a slower edge."
    ]
  },
  {
    level: "advanced",
    title: "Ground bounce, return paths, and crosstalk",
    summary: "Current returns through the ground plane. A broken or shared return path shifts the local ground and couples noise.",
    points: [
      "Ground bounce: fast output switching draws current spikes through the package and pin inductance. The local ground moves.",
      "A clock trace over a split in the ground plane creates a long return loop that radiates and picks up noise.",
      "Crosstalk: a clock next to a data line couples noise into it. Keep the gap wide, or route a ground trace between them."
    ]
  },
  {
    level: "advanced",
    title: "Series termination and source damping",
    summary: "A small resistor at the driver matches the source impedance to the trace and damps reflections.",
    points: [
      "Typical values are 22 to 33 ohms, placed close to the driver.",
      "Use it on point-to-point lines with one receiver. It adds a small delay and slows the edge slightly.",
      "Check the result at the receiver with a scope. The right value depends on the trace impedance and the driver."
    ]
  },
  {
    level: "advanced",
    title: "Probe loading and measuring fast SPI edges",
    summary: "A scope probe changes the signal it measures. A long ground lead can also add ringing.",
    points: [
      "A 10x passive probe adds about 10 to 15 pF. Use a low-capacitance probe or an active probe for fast edges.",
      "Use a short ground spring, not a long clip lead, to keep the loop small.",
      "Set the bandwidth to at least 3 to 5 times the clock harmonic you need to see."
    ]
  },
  {
    level: "advanced",
    title: "Shared-clock routing versus point-to-point, and fanout",
    summary: "One clock feeding many devices adds load and skew. Separate point-to-point runs keep each line clean.",
    points: [
      "Shared bus: one long trace with a stub to each device. Each stub adds reflections and skew.",
      "Point-to-point: one line per device, from a controller pin or a clock buffer. More pins, but better signals.",
      "Fanout: a buffer splits one clock into several copies. Each copy has its own skew, so check the skew between devices."
    ]
  },
  {
    level: "advanced",
    title: "When a mux, buffer, or bus switch is needed",
    summary: "Add a device between the controller and peripherals when the bus cannot drive or isolate the loads.",
    points: [
      "A buffer restores edge quality and drive strength when many loads sit on one line.",
      "A bus switch connects one controller to one of several buses, so peripherals never see each other's loads.",
      "A mux or switch adds propagation delay and capacitance. Include both in the timing budget."
    ]
  },
  {
    level: "advanced",
    title: "Comparing SPI with I²C, UART, and CAN",
    summary: "Each bus trades pin count, speed, distance, and addressing differently.",
    points: [
      "SPI: fastest and simplest in software, with one CS per device. Uses more pins as devices grow. Short distances.",
      "I²C: two wires with addresses and pull-ups. Slower, and good for many low-speed sensors on one board.",
      "UART: two wires point-to-point with no clock. Each side needs matched baud rates.",
      "CAN: differential, long distance, with built-in arbitration and error detection. Slower than SPI for the same wiring."
    ]
  },
  {
    level: "advanced",
    title: "SDR versus DDR transfers",
    summary: "Single data rate moves data on one clock edge. Double data rate moves data on both edges.",
    points: [
      "DDR doubles the data rate for the same clock, but the setup and hold windows shrink.",
      "The controller and peripheral must agree on which edge carries which bits.",
      "Check the datasheet's DDR timing table separately from SDR. The numbers are often much tighter."
    ]
  },
  {
    level: "advanced",
    title: "Status polling, write-enable latches, and busy handling",
    summary: "Flash and EEPROM devices accept writes only after an enable, and they stay busy while they program.",
    points: [
      "Send the write-enable command before each program or erase. The write-enable latch clears after each write.",
      "Poll the status register's busy (WIP) bit until it clears before sending the next command.",
      "Add a timeout to the poll loop so a failed device does not hang the driver."
    ]
  },
  {
    level: "advanced",
    title: "Page boundaries, erase granularity, and write endurance",
    summary: "Flash writes program one page at a time. Erase works on larger blocks. Cells wear out with each erase.",
    points: [
      "A page program that crosses a page boundary wraps around inside the page on many parts. Keep writes aligned to pages.",
      "Erase works on sectors or blocks. Erase a whole block before reprogramming bits from 0 to 1.",
      "Endurance is a limited number of erase cycles, often in the tens of thousands to the low millions. Spread writes with wear leveling."
    ]
  },
  {
    level: "advanced",
    title: "ADC, DAC, sensor, display, and codec SPI patterns",
    summary: "Each device class has a common pattern, and most follow a few conventions.",
    points: [
      "ADC: start a conversion, wait for a data-ready line or a fixed time, then read the result. Check the conversion length in clocks.",
      "DAC: write a value register. Some parts need a load pin or a latch command to update the output.",
      "Sensors: read a status or data-ready bit, then burst-read the data registers in one transaction.",
      "Displays: use a command/data select line in addition to SPI, so the display knows whether each byte is a command or pixel data."
    ]
  },

  // ---------- MASTERY ----------
  {
    level: "mastery",
    title: "Bus turnaround and MISO contention",
    summary: "When a line changes direction, both devices must stay off it for a short window.",
    points: [
      "Turnaround: the controller releases the line, waits, then the peripheral starts driving it. Keep the window long enough for the old driver to tri-state.",
      "Contention: two drivers on one line fight. The result can be a wrong logic level and high current.",
      "Test contention at the corners. A slow tri-state disable under high temperature is a common failure."
    ]
  },
  {
    level: "mastery",
    title: "Clock and configuration changes between devices",
    summary: "A shared bus can carry devices with different modes and speeds. Reconfigure the controller before every transfer.",
    points: [
      "Store mode, clock rate, and bit order per device, and apply them when the bus is locked for that device.",
      "Wait for the previous transfer to finish and CS to go high before changing the clock divider.",
      "Some devices need a minimum time after a configuration change before they accept the first command."
    ]
  },
  {
    level: "mastery",
    title: "Power-up sequencing and brownouts",
    summary: "Devices must see a stable supply and a known reset state before the bus is used.",
    points: [
      "Hold CS high and the clock at its idle level during power-up, so no device is selected by accident.",
      "After a brownout, a device may reset mid-command. Read the status or ID register before trusting the device again.",
      "Check the power-on and reset timing values in the datasheet, and wait for them before the first command."
    ]
  },
  {
    level: "mastery",
    title: "Voltage translation and isolators",
    summary: "Level shifters and digital isolators connect devices at different voltages or ground potentials. They add delay.",
    points: [
      "Unidirectional shifters are simple but need one per direction. Bidirectional auto-direction shifters can fail on fast or open-drain lines.",
      "An isolator blocks ground loops and high voltage. It adds propagation delay, and the delay can differ between rising and falling edges.",
      "Include the isolator's worst-case delay, and the skew between its channels, in the timing budget."
    ]
  },
  {
    level: "mastery",
    title: "Low-power behavior and wake-up",
    summary: "Stopping the clock or powering down a device saves energy, but the bus must still wake up correctly.",
    points: [
      "Clock gating stops SCLK when the bus is idle. Confirm that the device does not need a continuous clock.",
      "Deep power-down and sleep modes need a wake-up command and a settling time before the first transfer.",
      "Sequence the peripheral's power rail before its CS goes active, so it does not see a partial supply."
    ]
  },
  {
    level: "mastery",
    title: "Controller and peripheral readiness: interrupt lines and polling",
    summary: "Many SPI peripherals cannot tell the controller they are ready. Use a separate pin or a polling schedule.",
    points: [
      "A ready or interrupt pin lets the peripheral request service. The controller reads the data only after the pin asserts.",
      "Polling reads a status register on a timer. It needs no extra pin, but it adds bus traffic and latency.",
      "Choose the method from the latency budget. An interrupt pin gives the lowest latency for the least bus load."
    ]
  },
  {
    level: "mastery",
    title: "Multi-controller arbitration on a board",
    summary: "SPI has no built-in arbitration. Ownership has to be enforced outside the protocol.",
    points: [
      "Use a bus-owner signal, a mutex in the driver, or a bus switch that connects one controller at a time.",
      "Two controllers driving SCLK and MOSI at once corrupt both transactions. Prevent this in hardware if you can.",
      "Design a clear handover: release the bus, confirm idle, then let the next owner start."
    ]
  },
  {
    level: "mastery",
    title: "Secure update flows using SPI flash",
    summary: "Updating firmware in external flash must not leave the device in a state it cannot boot from.",
    points: [
      "Write the new image to a separate slot, verify its signature and CRC, then switch the boot pointer.",
      "Keep the old image until the new one boots and passes a health check.",
      "Power loss during a write is the main risk. A write that is interrupted must never remove the only good image."
    ]
  },
  {
    level: "mastery",
    title: "Bus probing and side-channel exposure",
    summary: "Anyone who can reach the bus can read or measure it. Limit what the bus carries.",
    points: [
      "Logic analyzers capture every byte on SPI flash. Keep keys and secrets off the bus unless they are encrypted.",
      "Power and EM traces during crypto operations can reveal keys. Add countermeasures such as masking or randomized timing.",
      "Disable debug and read-out features on production parts where the device allows it."
    ]
  },
  {
    level: "mastery",
    title: "Standards and ecosystem: Linux and MCU API conventions",
    summary: "SPI has no single specification, so each platform names mode, word size, and chip select differently.",
    points: [
      "Linux: mode flags (SPI_MODE_0 to SPI_MODE_3), bits_per_word, and chip select numbers set in the device tree.",
      "MCU HALs often name the same settings differently: clock polarity and phase, data size, and a software or hardware CS.",
      "Check the mapping every time you port a driver. A mode that looks right in one API can be inverted in another."
    ]
  },
  {
    level: "mastery",
    title: "Verification from datasheet timing requirements",
    summary: "Turn each timing number in the datasheet into a test before you trust the design.",
    points: [
      "List every setup, hold, tCO, CS timing, and clock limit from the datasheet. Give each a pass or fail test.",
      "Run the tests at the minimum and maximum supply voltage and temperature.",
      "Keep the test results with the board revision, so a later change can be checked against the same tests."
    ]
  },
  {
    level: "mastery",
    title: "Logic-analyzer decoding and oscilloscope limits",
    summary: "A logic analyzer shows the protocol. A scope shows the signal. Each misses what the other sees.",
    points: [
      "A logic analyzer samples at a fixed rate and threshold. It can show a wrong bit when the real edge is marginal.",
      "A scope shows margin and edge quality, but a single trace shows only one case. Capture many transfers.",
      "Use both. Confirm the decoded bytes with the analyzer, then check the edges and margin with the scope."
    ]
  }
);

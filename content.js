// Course content. Each topic: level, title, summary, key points, optional code and pitfall.
const TOPICS = [
  // ---------- BASIC ----------
  {
    level: "basic",
    title: "The four SPI signals",
    summary: "SPI uses four wires between a controller and a peripheral.",
    points: [
      "SCLK: the clock, driven by the controller.",
      "MOSI (SDI on some parts): controller-out, peripheral-in. Data from the controller.",
      "MISO (SDO on some parts): peripheral-out, controller-in. Data from the peripheral.",
      "CS / SS: chip select, usually active low. Pulling it low selects one peripheral and starts a frame."
    ],
    pitfall: "Naming differs between vendors (SDI/SDO vs MOSI/MISO). Confirm the direction from the datasheet pin description, not the name."
  },
  {
    level: "basic",
    title: "Master and slave roles",
    summary: "The controller owns the clock. Every transfer starts with the controller.",
    points: [
      "The controller generates SCLK and asserts CS.",
      "A peripheral never starts a transfer on its own. It only answers when clocked.",
      "Some peripheral designs need a separate interrupt or ready line to ask the controller for attention."
    ]
  },
  {
    level: "basic",
    title: "Clock polarity (CPOL) and phase (CPHA)",
    summary: "CPOL sets the idle level of the clock. CPHA sets which edge is the sampling edge.",
    points: [
      "CPOL = 0: clock idles low. CPOL = 1: clock idles high.",
      "CPHA = 0: sample on the first clock edge after CS falls.",
      "CPHA = 1: sample on the second clock edge.",
      "The four combinations are the four SPI modes 0 to 3."
    ]
  },
  {
    level: "basic",
    title: "Mapping modes to edges",
    summary: "Each mode fixes when data changes (shifts) and when it is read (samples).",
    points: [
      "Mode 0: shift on falling, sample on rising edge.",
      "Mode 1: shift on rising, sample on falling edge.",
      "Mode 2: shift on rising, sample on falling edge (clock idles high).",
      "Mode 3: shift on falling, sample on rising edge (clock idles high).",
      "Use the Mode Explorer above to see these edges on a waveform."
    ],
    pitfall: "A correct byte value with a wrong mode often means the device still works at slow speeds but fails at high speed. Check the mode before you check the wiring."
  },
  {
    level: "basic",
    title: "Bit order and word length",
    summary: "Most devices send MSB first, but word length and bit order are set by the device.",
    points: [
      "MSB first is the common default. Some devices use LSB first.",
      "Word length is often 8 bits, but 16-bit and other lengths exist.",
      "Multi-byte register values are usually big-endian on the wire. Check the datasheet for the byte order of each register."
    ],
    pitfall: "A 16-bit value read as two bytes can appear byte-swapped when the device uses a different byte order than your code assumes."
  },
  {
    level: "basic",
    title: "Chip select framing",
    summary: "CS marks the start and end of a transaction.",
    points: [
      "Assert CS (low) before the first clock edge of a transaction.",
      "Keep CS low for the entire transaction.",
      "Release CS (high) at the end. Most devices reset their command state on that rising edge."
    ],
    pitfall: "Toggling CS in the middle of a command usually aborts it. Some devices ignore the abort and continue with the next byte as data."
  },
  {
    level: "basic",
    title: "Full-duplex transfers and dummy bytes",
    summary: "SPI sends and receives at the same time, one bit per clock.",
    points: [
      "For every byte sent on MOSI, one byte is received on MISO.",
      "To read data, the controller sends dummy bytes so the clock keeps running while the peripheral answers.",
      "Bytes received while sending a command are often junk. Only the bytes after the command are data."
    ]
  },
  {
    level: "basic",
    title: "Reading and writing a register",
    summary: "Most register access is a command byte followed by data bytes.",
    points: [
      "Write: send a command byte (with the write flag), then the register address, then the data.",
      "Read: send a command byte with the read flag, then clock out dummy bytes to receive the value.",
      "Check the datasheet for the exact command format. It differs between devices, even in the same family."
    ],
    code: "// Example read of a 1-byte register (pattern only, check your device)\ncs_low();\nspi_transfer({0x80 | reg_addr, 0x00}, rx, 2);  // rx[1] holds the value\ncs_high();"
  },
  {
    level: "basic",
    title: "Setup, hold, and propagation delay basics",
    summary: "Data must be stable around the sampling edge. Delays limit how fast you can go.",
    points: [
      "Setup time: data must be stable for this long before the sampling edge.",
      "Hold time: data must stay stable for this long after the sampling edge.",
      "Clock-to-output delay (tCO): how long a device takes to change its output after a clock edge.",
      "Propagation delay: the time a signal takes to travel along the trace."
    ]
  },

  // ---------- ADVANCED ----------
  {
    level: "advanced",
    title: "Timing budget analysis",
    summary: "Calculate the fastest safe clock from real datasheet numbers, not the headline rating.",
    points: [
      "Sum the delays on each path: tCO, trace delay, skew, and setup time.",
      "The clock period must be larger than the sum of those delays on each path.",
      "Use the Clock Calculator at the bottom of this page for a first estimate.",
      "Use worst-case (maximum) values for delays that must finish and minimum values for hold checks."
    ]
  },
  {
    level: "advanced",
    title: "Signal integrity: edges, reflections, termination",
    summary: "Fast edges on long or poorly routed traces create ringing and false edges.",
    points: [
      "Rise time matters more than clock frequency for signal integrity. Fast edges need controlled impedance.",
      "Series termination (a small resistor near the driver, often 22 to 33 ohms) damps reflections on point-to-point lines.",
      "Keep SCLK traces short and away from noisy lines. Route each clock next to its ground return.",
      "Measure with a short ground spring on the probe. A long ground lead adds ringing you did not have."
    ]
  },
  {
    level: "advanced",
    title: "Shared MISO and tri-state outputs",
    summary: "Several peripherals can share one MISO line if only one drives it at a time.",
    points: [
      "Each peripheral's MISO output must go high-impedance when its CS is inactive.",
      "Two devices driving MISO together cause contention. Both outputs fight and the line reads garbage.",
      "Add a turn-around delay when one device releases MISO and another starts driving it.",
      "A bus switch or buffer may be needed when the device cannot tri-state its output."
    ],
    pitfall: "A line that floats when no device is selected can look like valid data. Add a pull-up or pull-down on MISO if the design depends on a known idle value."
  },
  {
    level: "advanced",
    title: "Daisy-chain SPI",
    summary: "Devices are connected in series, and one long transfer shifts data through all of them.",
    points: [
      "One shared CS and one clock go to all devices. Each device's MISO feeds the next device's MOSI.",
      "The controller sends one long frame. Each device takes its own bytes and passes the rest on.",
      "The total frame length equals the sum of all device word lengths, so the controller must send that many bits."
    ],
    pitfall: "Daisy-chain setups are hard to debug because a fault in one device corrupts the data for every device after it."
  },
  {
    level: "advanced",
    title: "Non-standard chip select behavior",
    summary: "Some devices use CS as a frame delimiter or need gaps between transfers.",
    points: [
      "Some devices require CS to go high between each byte, and some require it to stay low for a whole burst.",
      "Some devices need a minimum CS-high time (tCSH) between frames before they accept a new command.",
      "Use software-controlled CS when the hardware controller cannot meet these rules."
    ]
  },
  {
    level: "advanced",
    title: "Throughput and bus overhead",
    summary: "Real throughput is lower than the clock rate because of commands, addresses, and gaps.",
    points: [
      "Effective rate = clock rate x payload bits / total bits in the frame.",
      "Count command bits, address bits, dummy cycles, and CS gaps. They all reduce the payload rate.",
      "Example: 50 MHz single-line, 1 command byte + 3 address bytes + 8 dummy cycles, then 256 payload bytes. Payload share = 256 x 8 / (8 + 24 + 8 + 2048) = 2048 / 2088, about 98 percent. Real devices are usually lower because of CS gaps and quad or dual phases."
    ]
  },
  {
    level: "advanced",
    title: "DMA, interrupt, and polling transfers",
    summary: "Choose the transfer method based on how much data and how much CPU time you can spend.",
    points: [
      "Polling: simple, but blocks the CPU for the whole transfer. Good for short register accesses.",
      "Interrupt: the CPU handles each byte or word. Good for moderate data, but costly at high speed.",
      "DMA: the hardware moves data with no CPU load. Best for large buffers and continuous streams.",
      "Cache-coherency: after DMA writes into memory, invalidate the cache lines before the CPU reads them."
    ]
  },
  {
    level: "advanced",
    title: "The Linux SPI subsystem",
    summary: "Linux exposes SPI through the spi core, controller drivers, and device drivers.",
    points: [
      "Describe each device in the device tree: its compatible string, reg (chip select number), and spi-max-frequency.",
      "Set the mode with SPI_MODE_0 to SPI_MODE_3, and the word size with bits_per_word.",
      "Use spi_sync or spi_message for transfers. A message groups several transfers that must stay in one CS frame.",
      "Use spi_bus_lock when several drivers share one bus and need exclusive access."
    ]
  },
  {
    level: "advanced",
    title: "Flash memory: standard, dual, and quad SPI",
    summary: "Serial NOR flash uses SPI with more data lines in dual and quad modes.",
    points: [
      "Standard SPI: one data line each way. Command, address, and data all use one line.",
      "Dual SPI: data moves on two lines. Quad SPI: data on four lines.",
      "Quad mode often needs a Quad Enable (QE) bit set in a status register before the device accepts quad commands.",
      "Read the JEDEC SFDP table (if the part supports it) to discover the device's supported modes at runtime."
    ],
    pitfall: "Setting quad mode in the controller without setting the QE bit in the flash makes every quad read return garbage or nothing."
  },

  // ---------- MASTERY ----------
  {
    level: "mastery",
    title: "FPGA controller state machine and shift register",
    summary: "A hardware SPI controller is a shift register driven by a small state machine.",
    points: [
      "Use separate states for idle, CS setup, shifting, and CS release.",
      "Generate SCLK from a divider. Change MOSI and sample MISO on the edges required by the selected mode.",
      "Count bits in the shift register. Assert the done flag only after the last sampling edge."
    ]
  },
  {
    level: "mastery",
    title: "Clock-domain crossing and metastability",
    summary: "SPI input pins are asynchronous to the system clock. Synchronize them before use.",
    points: [
      "Pass external inputs (MISO, external CS) through two or more flip-flops in the destination clock domain.",
      "Use a FIFO or handshake to move data between the SPI clock domain and the bus clock domain.",
      "Check that the synchronizer output is stable before the state machine reads it."
    ]
  },
  {
    level: "mastery",
    title: "Round-trip delay compensation",
    summary: "At high clock rates, MISO returns too late for the controller to sample on the same edge.",
    points: [
      "Round trip = tCO of the peripheral + two trace delays + setup time.",
      "When the round trip is longer than half a clock period, sample MISO later, on a delayed or feedback clock.",
      "Many MCUs and FPGAs provide a sample-point delay or a feedback clock input for this."
    ]
  },
  {
    level: "mastery",
    title: "Timing constraints and static timing analysis",
    summary: "Tell the FPGA tool the external timing so it can verify the design.",
    points: [
      "Create the SCLK clock constraint and set input and output delays for MOSI, MISO, and CS.",
      "Use the datasheet tCO, setup, and hold values, plus board trace delay, as the constraint numbers.",
      "Read the timing report for both setup and hold slack on every SPI pin. Positive slack on one check does not cover the other."
    ]
  },
  {
    level: "mastery",
    title: "Fault recovery and reset during a transfer",
    summary: "A reset in the middle of a transfer can leave the peripheral and controller out of step.",
    points: [
      "After a reset, release CS high and send a clean reset or abort command if the device supports it.",
      "Add a watchdog or transaction timeout so a stuck line cannot hang the bus forever.",
      "Check the device state (status register or ID read) before trusting data after recovery.",
      "Test this with fault injection: reset the controller at random points and confirm recovery each time."
    ]
  },
  {
    level: "mastery",
    title: "Concurrency and bus locking",
    summary: "When multiple tasks share one SPI bus, a transaction must never be split by another task.",
    points: [
      "Lock the bus for the whole transaction, including CS assertion and release.",
      "Keep lock times short. A long lock starves other devices and raises latency.",
      "Design the scheduling policy so a high-priority device can preempt a lower-priority bulk transfer between frames."
    ]
  },
  {
    level: "mastery",
    title: "Security of external flash and shared buses",
    summary: "An SPI bus is easy to probe, so sensitive data needs protection in the design.",
    points: [
      "Anyone with a logic analyzer on the bus can read firmware from external flash unless the data is encrypted.",
      "Use signed images and anti-rollback counters so an attacker cannot reinstall an older vulnerable image.",
      "Lock or disable debug access and flash read-out where the device supports it.",
      "Power and timing side channels can leak keys from crypto operations on the same board. Plan countermeasures early."
    ]
  },
  {
    level: "mastery",
    title: "Verification: assertions, random tests, and hardware-in-the-loop",
    summary: "Test the SPI block against the protocol rules, not only the cases you thought of.",
    points: [
      "Write assertions for each protocol rule: CS must stay low for the whole frame, MOSI must not change on the sampling edge, and so on.",
      "Use constrained-random stimulus with random clock divisors, random gaps, and random CS timing.",
      "Run hardware-in-the-loop tests on the real board, at the corner values of voltage and temperature."
    ]
  },
  {
    level: "mastery",
    title: "Protocol layering above raw SPI",
    summary: "SPI moves bits. A layer above it adds framing, addresses, length, and integrity checks.",
    points: [
      "Define the frame: command, address, length, payload, and CRC.",
      "Add a version or ID field so the firmware can reject an incompatible peripheral.",
      "Use a CRC or checksum on each frame, and define a retry rule for a bad frame.",
      "SPI itself does not detect a wrong byte. Only the layer above it can catch that."
    ]
  }
];

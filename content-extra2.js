// Second batch of topics. Loaded after content-extra.js and appended to TOPICS.
TOPICS.push(
  // ---------- BASIC ----------
  {
    level: "basic",
    title: "Why SPI has no single universal specification",
    summary: "SPI started as a Motorola design, and no standards body has ever published one formal SPI spec.",
    points: [
      "Each vendor defines its own command set, mode, bit order, word length, and CS polarity.",
      "The same four wires can carry a memory protocol, a sensor protocol, or a display protocol. Only the device datasheet defines the frame.",
      "Read the datasheet first, then check the controller's SPI settings against it."
    ]
  },
  {
    level: "basic",
    title: "Reading timing diagrams and datasheets",
    summary: "A timing diagram names each limit with a short symbol. Every vendor names them slightly differently.",
    points: [
      "Common symbols: tCLK (clock period), tSU (setup), tH (hold), tV or tCO (output valid after clock), tDIS (output disable), tCSS (CS setup), tCSH (CS hold).",
      "Read the minimum and maximum columns separately. A min value guards hold and a max value guards setup.",
      "Check the test conditions (voltage, load capacitance, temperature). A limit is valid only under those conditions."
    ]
  },

  // ---------- ADVANCED ----------
  {
    level: "advanced",
    title: "Chip-select timing: setup, hold, inactive time, and gaps",
    summary: "CS must be stable before the first clock and held after the last one. It must also stay high long enough between words.",
    points: [
      "tCSS: time from CS falling to the first SCLK edge. tCSH: time from the last SCLK edge to CS rising.",
      "Inactive (high) time between words: some devices need a minimum CS-high time before the next command is accepted.",
      "Check whether the device resets its command state on CS rising. Some devices ignore CS timing as long as no clock runs during the gap."
    ]
  },
  {
    level: "advanced",
    title: "Maximum practical clock rate versus the rated frequency",
    summary: "The rated frequency assumes ideal conditions. Your board sets the real limit.",
    points: [
      "Rated frequency is the device's ideal limit with a clean clock and a light load.",
      "Practical limit: the timing budget from the Clock Calculator, plus duty-cycle error and the extra load of your traces.",
      "Measure on the board at the operating corner, then keep a margin. A design at its rated frequency has no room for temperature or supply variation."
    ]
  },
  {
    level: "advanced",
    title: "Inter-transfer gaps and software CS delays",
    summary: "Some devices need time between transactions. Software must add that gap in the transfer loop.",
    points: [
      "Add the gap between CS release and the next CS assertion, measured in microseconds for many sensors.",
      "A software delay adds jitter and latency. A hardware timer or a delay built into the CS state machine is more precise.",
      "Total transaction time = setup + bytes x 8 / clock + gap. Include the gap when you size the sample rate."
    ]
  },
  {
    level: "advanced",
    title: "Latency and jitter sources",
    summary: "The time between a request and the data it returns varies because of software and hardware delays.",
    points: [
      "Latency sources: interrupt entry time, RTOS scheduling, bus lock waits, DMA setup, and the device's own conversion time.",
      "Jitter sources: clock-divider granularity, interrupts that arrive during a transfer, and cache misses.",
      "For a periodic sample, measure the spread (max minus min) of the time between samples, not only the average."
    ]
  },
  {
    level: "advanced",
    title: "Error detection limits: what SPI does and does not detect",
    summary: "The SPI link has no CRC, no parity, and no acknowledge. It cannot tell a wrong byte from a right one.",
    points: [
      "Detected by SPI itself: almost nothing. A clock glitch or a bit flip looks like valid data.",
      "Detected by the device protocol: a CRC, a status flag, or an address echo, if the device adds one.",
      "Detected by the board: a stuck or floating MISO line, which reads as a constant value. Check the device ID to catch it."
    ]
  },
  {
    level: "advanced",
    title: "Long transfers, burst modes, and FIFO servicing",
    summary: "Long reads and writes move many bytes in one transaction. A FIFO must be serviced before it overflows.",
    points: [
      "Burst mode: one command, then many bytes. It saves overhead compared with one command per byte.",
      "A watermark interrupt tells the CPU when the FIFO is half full. Service it before the next byte arrives.",
      "Overflow drops incoming data. Underflow sends repeated or default data. Both need a counter and an error path."
    ]
  },
  {
    level: "advanced",
    title: "Continuous-read and memory-mapped (XIP) modes",
    summary: "Some flash devices stay in read mode after one command, so each following clock returns the next byte.",
    points: [
      "Continuous read: send the command and address once. The device then returns sequential bytes while CS stays low.",
      "Execute-in-place (XIP): the controller maps the flash into the address space so the CPU reads code directly.",
      "Exit continuous read with the device's reset or exit command. Otherwise the next command is read as data."
    ]
  },
  {
    level: "advanced",
    title: "Command, address, dummy-cycle, and payload phases",
    summary: "A device transaction has up to four phases. Each phase may use a different number of data lines.",
    points: [
      "Command: usually 8 bits, one opcode that selects the operation.",
      "Address: 24 or 32 bits, depending on the device size.",
      "Dummy cycles: idle clocks that give the memory time to fetch data. Their count depends on the clock rate and the mode.",
      "Payload: the data bytes. In quad mode, each phase can use 1, 2, or 4 lines."
    ]
  },
  {
    level: "advanced",
    title: "Why I²C-style addressing is not part of basic SPI",
    summary: "SPI selects a device with its own CS line, not with an address on the bus.",
    points: [
      "Each device needs its own CS pin, or a decoder that drives one CS at a time.",
      "Some devices have a device-ID field in the command. That is a protocol choice, not part of SPI.",
      "Without an address field, a device on a shared bus must tri-state MISO whenever its CS is high."
    ]
  },
  {
    level: "advanced",
    title: "Dual, quad, octal, and QSPI variants",
    summary: "Multi-line SPI uses 2, 4, or 8 data lines to move data faster. QSPI usually means quad-line flash.",
    points: [
      "Dual: two data lines (IO0 and IO1). Quad: four lines (IO0 to IO3). Octal: eight lines (IO0 to IO7).",
      "The controller and device must agree on the line count for each phase, and the device often has a mode-enable bit.",
      "QSPI names vary by vendor. Check whether the datasheet means quad-line flash, quad-line command mode, or a controller peripheral."
    ]
  },

  // ---------- MASTERY ----------
  {
    level: "mastery",
    title: "Clock divider design and duty-cycle constraints",
    summary: "The divider sets the SCLK rate. Some devices also need a minimum high and low time.",
    points: [
      "Most dividers divide by an even number (2, 4, 6, ...). An odd divider gives an uneven duty cycle unless the design adds logic.",
      "Check the datasheet's minimum tCLKH and tCLKL. A 50 percent duty cycle is not always needed, but both times must meet their minimums.",
      "Pick the divider from the timing budget, not from the nearest round number."
    ]
  },
  {
    level: "mastery",
    title: "Shift-register architecture and bit ordering",
    summary: "A hardware SPI shift register moves one bit per clock edge, MSB or LSB first.",
    points: [
      "MSB first: the shift register shifts left, and the top bit goes out first. LSB first: it shifts right.",
      "Reversing the bit order in software is slow. Use a hardware bit-order setting when the controller has one.",
      "Load the transmit register before the first shift edge, or the first bit will be stale."
    ]
  },
  {
    level: "mastery",
    title: "CS generation, setup and hold enforcement, and back-to-back transfers",
    summary: "The controller must meet tCSS and tCSH for every transfer, including transfers that follow each other with no gap.",
    points: [
      "Insert a delay state between CS assertion and the first SCLK edge, and between the last edge and CS release.",
      "For back-to-back transfers, enforce the minimum CS-high time in hardware or with a counter, not by hope.",
      "Test the boundary: run transfers at the minimum gap and confirm the device accepts every one."
    ]
  },
  {
    level: "mastery",
    title: "RX and TX FIFOs, overflow, and underflow",
    summary: "FIFOs decouple the bus from the CPU. Overflow and underflow are the two ways they fail.",
    points: [
      "TX underflow: the shift register runs out of data mid-frame. Define the fallback value (last word, zero, or abort).",
      "RX overflow: a new word arrives before the CPU reads the old one. Count the drops and report them.",
      "Set the watermark level so the CPU has time to service the FIFO at the worst-case latency."
    ]
  },
  {
    level: "mastery",
    title: "DMA integration and cache coherency",
    summary: "DMA moves bytes without the CPU, but the CPU cache can return stale data unless you manage it.",
    points: [
      "Before DMA reads memory to send, clean (write back) the cache lines for that buffer.",
      "After DMA writes received data, invalidate the cache lines before the CPU reads them.",
      "Align buffers to the cache-line size so one buffer never shares a cache line with other data."
    ]
  },
  {
    level: "mastery",
    title: "FPGA SPI slave implementation",
    summary: "A slave must sample MOSI and CS in its own clock domain, and drive MISO fast enough for the controller.",
    points: [
      "Synchronize SCLK and CS into the FPGA clock. Detect edges on the synchronized copies.",
      "Drive MISO on the edge the mode requires, and make sure the first bit is valid when CS falls.",
      "Check the slave's tCO against the controller's setup time. A slave that is slow to respond fails before any logic error appears."
    ]
  },
  {
    level: "mastery",
    title: "Reset, initialization, and safe idle state",
    summary: "The SPI pins must be in a known state when the design resets, so no device sees a false command.",
    points: [
      "Hold CS high (inactive) during reset. Hold SCLK at its idle level for the mode.",
      "Drive or pull MOSI to a defined level, or tri-state it if the bus allows.",
      "Release the controller from reset only after the device's reset time has passed."
    ]
  },
  {
    level: "mastery",
    title: "Diagnosing wrong mode, bit shift, byte order, and CS framing errors",
    summary: "Each symptom points to one likely cause. Check the cause in order.",
    points: [
      "Every bit is inverted or the data is shifted by one bit: the mode (CPOL or CPHA) is wrong.",
      "Bytes are swapped inside a 16-bit value: the byte order is wrong.",
      "Data is correct at the start and garbage at the end: an extra or missing clock, so CS framing is wrong.",
      "Confirm each cause with a capture, not with a guess."
    ]
  },
  {
    level: "mastery",
    title: "Recognizing MISO contention and floating-line behavior",
    summary: "A floating MISO reads as random data. Two drivers on MISO produce a fight that shows up as bad edges.",
    points: [
      "Floating: the line reads noise or a constant value when no device is selected. Add a pull-up or pull-down if the design needs a known idle level.",
      "Contention: two outputs drive opposite levels. Check for a current spike and a stuck level on the scope.",
      "Test this by selecting one device at a time, then by turning on all devices at once."
    ]
  },
  {
    level: "mastery",
    title: "Loopback and peripheral simulation",
    summary: "Loopback and a simulated peripheral let you test the controller without the real device.",
    points: [
      "Loopback: connect MOSI to MISO and send a known pattern. A match proves the controller's shift and sample path.",
      "Simulated peripheral: a model that returns known responses, including delayed and corrupt responses, for testing the driver.",
      "Use both before the real device arrives, and keep the simulated responses in version control with the driver."
    ]
  },
  {
    level: "mastery",
    title: "Input validation for untrusted peripheral data",
    summary: "Data from a peripheral is untrusted input. A bad length or ID must not crash the driver or corrupt memory.",
    points: [
      "Check every length field against the buffer size before copying.",
      "Check IDs and version fields against the expected values, and reject the frame if they do not match.",
      "Treat a peripheral that can be swapped or tampered with as hostile input."
    ]
  },
  {
    level: "mastery",
    title: "Clock and voltage glitch effects, and EMI reliability",
    summary: "Noise and glitches can create false clock edges or change a supply. A transfer must survive them or fail cleanly.",
    points: [
      "A false clock edge shifts every following bit. Use edge-rate control, series resistors, and short traces to reduce the risk.",
      "Power noise can reset a device mid-transfer. Add decoupling close to the device and a clean supply for the SPI parts.",
      "Test under EMI and power noise, and check that the frame CRC catches the corrupt frames."
    ]
  },
  {
    level: "mastery",
    title: "Scaling SPI to many peripherals",
    summary: "Each new device adds a CS line, load, and timing constraint. The bus stops scaling well after a few devices.",
    points: [
      "Count the CS pins and the controller pins before adding a device. Use a decoder or a mux when the pins run out.",
      "Each device adds capacitance to every shared line. Recheck the timing budget for the worst-case device.",
      "For many devices, consider a bus switch, a daisy chain, or a different bus."
    ]
  },
  {
    level: "mastery",
    title: "Designing for testability and field diagnostics",
    summary: "A board that can report its own SPI health is easier to fix in the field.",
    points: [
      "Add test points on CS, SCLK, MOSI, and MISO.",
      "Keep error counters for timeouts, CRC failures, and overflows, and expose them through a status command.",
      "Provide a self-test that runs a loopback or reads the device ID at boot."
    ]
  },
  {
    level: "mastery",
    title: "Separating physical-layer, protocol, and software issues",
    summary: "Work from the bottom up: check the signals, then the protocol, then the software.",
    points: [
      "Physical layer: scope the edges, levels, and margins. If these fail, no software change will fix the bus.",
      "Protocol layer: use an analyzer to decode the frames and compare them with the datasheet.",
      "Software layer: check the mode, the buffer, and the control flow in the driver last."
    ]
  },
  {
    level: "mastery",
    title: "Flow control in SPI",
    summary: "SPI has no built-in flow control. The controller must know when the peripheral is ready.",
    points: [
      "Use a ready line from the peripheral, or poll a status register before each transfer.",
      "Use FIFO watermarks on the controller side so the CPU reads data before the FIFO overflows.",
      "Add a timeout to every wait, so a stuck peripheral cannot block the bus."
    ]
  },
  {
    level: "mastery",
    title: "Limits of SPI for long cables, distributed nodes, and hot-plug",
    summary: "SPI is built for short board-level links. Longer or hot-swappable links need a different bus.",
    points: [
      "Typical SPI works on traces of a few centimeters to tens of centimeters. Longer runs need buffers or a differential bus.",
      "SPI has no addressing, arbitration, or error detection, so it does not suit many nodes on a long bus.",
      "Hot-plug can damage the pins or corrupt a transfer. Use an isolated or differential bus such as RS-485 or CAN for these systems."
    ]
  },
  {
    level: "mastery",
    title: "Capstone: SPI master supporting all four modes",
    summary: "Build an SPI master in hardware or software that runs all four modes and verify each one.",
    points: [
      "Implement CPOL and CPHA, and make the mode a run-time setting.",
      "Verify each mode with a loopback test and a simulated peripheral.",
      "Capture each mode on a logic analyzer and confirm the edges match the mode table."
    ]
  },
  {
    level: "mastery",
    title: "Capstone: timing-budget calculator",
    summary: "Build a tool that computes the maximum clock from datasheet values for the controller and the peripheral.",
    points: [
      "Inputs: controller delay, peripheral tCO, setup and hold, trace delay, skew, and load.",
      "Output: the maximum safe clock and the worst-case path that limits it.",
      "Validate the tool against a board measurement at two clock rates."
    ]
  },
  {
    level: "mastery",
    title: "Capstone: capture and reconstruct a real transaction",
    summary: "Capture a real transaction and rebuild its command, address, and data phases from the raw edges.",
    points: [
      "Capture CS, SCLK, MOSI, and MISO at a sample rate at least 4 times the clock rate.",
      "Decode the command byte, the address bytes, the dummy cycles, and the data.",
      "Compare the decoded result with the datasheet's transaction table."
    ]
  },
  {
    level: "mastery",
    title: "Capstone: shared-MISO versus daisy-chain design",
    summary: "Compare a shared-MISO board with a daisy-chain board for the same set of devices.",
    points: [
      "Compare the pin count, the CS lines, the transaction length, and the fault behavior of each.",
      "Measure the signal integrity and the worst-case timing for each design.",
      "Recommend one design and state the trade-off in writing."
    ]
  },
  {
    level: "mastery",
    title: "Capstone: SPI flash driver with DMA, timeouts, and recovery",
    summary: "Build a flash driver that reads, writes, and erases safely, even after a fault.",
    points: [
      "Use DMA for bulk reads and writes, with a timeout on every busy poll.",
      "Check the status register after each operation, and recover from a reset mid-write.",
      "Test recovery by cutting power and reset at random points during a write."
    ]
  },
  {
    level: "mastery",
    title: "Capstone: measure signal integrity versus speed, trace length, and load",
    summary: "Measure how edge quality and margin change as clock speed, trace length, and load change.",
    points: [
      "Use a fixed test board with variable trace length and added capacitive load.",
      "Record rise time, overshoot, and the timing margin at each setting.",
      "Plot the results and find the speed where the margin drops below your design target."
    ]
  }
);

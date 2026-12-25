// Makes the project pages (projects/index.html and one page per project) and the simulator pages. The code on them is read from firmware/, so it is
// always the code that ships with the app. Run it after changing an example:  .tools\node\node.exe website\projects.cjs
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'projects');
const SITE = 'https://circuitlabs.ca', MAIL = 'circuitlabs.support@gmail.com';
const partList = new Map(JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'parts', 'list.json'), 'utf8')).map((p) => [p.file.replace('.webp', ''), p]));

const PROJECTS = [
  {
    slug: 'lcd-menu', example: 'uno-lcd-menu', name: 'LCD menu with a knob', title: 'Arduino Uno LCD menu with a potentiometer',
    about: 'Build an LCD menu for the Arduino Uno and control it with one knob. Wiring, full code and a free simulator to try it in.',
    lead: 'One knob, one 16x2 display and five ways to drive an LED. A small menu you can reuse in your own projects.',
    pic: 'The display showing the menu entry Fade, 4 of 5, with the LED lit behind it',
    how: [['Turn to browse', 'The knob gives A0 a voltage between 0 and 5 V. The sketch splits that range into five menu entries.'],
      ['Wait to select', 'Leave the knob alone for half a second and the entry is selected. A star appears next to its number.'],
      ['Watch the LED', 'Pin 9 uses PWM, so the LED can stay on, blink, fade or beat like a heart.']],
    names: { 'freenove-lcd1602-i2c': '16x2 LCD with I2C', resistor: 'Resistor, 220 Ω', potentiometer: 'Potentiometer, 10 kΩ', led: 'Red LED, 5 mm' },
    wiring: [['LCD', 'VCC', '5V'], ['LCD', 'GND', 'GND'], ['LCD', 'SDA', 'A4'], ['LCD', 'SCL', 'A5'], ['Potentiometer', 'Left pin', 'GND'], ['Potentiometer', 'Middle pin', 'A0'], ['Potentiometer', 'Right pin', '5V'], ['LED', 'Long leg', 'D9, through 220 Ω'], ['LED', 'Short leg', 'GND']],
    prints: 'Menu ready\nMode: Fade', tryIt: 'Add a sixth mode: put its name in MODES and give it a case in updateLed().',
  },
  {
    slug: 'led-matrix', example: 'uno-led-matrix', name: '8x8 LED matrix animations', title: 'Arduino Uno 8x8 RGB LED matrix with FastLED',
    about: 'Animate 64 RGB LEDs from one Arduino Uno pin with FastLED. Wiring, full code and a free simulator to try it in.',
    lead: 'Pulsing rings, falling rain and a bouncing dot on 64 RGB LEDs, all from a single data pin.',
    pic: 'The 8x8 LED matrix showing coloured rings in the dark',
    how: [['One wire for 64 LEDs', 'Each LED keeps the first colour it receives and passes the rest on to the next one.'],
      ['Rows run in a zigzag', 'Every second row is wired backwards. ledAt() turns an x and y position into the right LED number.'],
      ['Safe on USB power', 'FastLED dims the picture whenever it would draw more than 400 mA.']],
    names: { 'sk6812-ec20-matrix': '8x8 RGB LED matrix, SK6812' },
    wiring: [['Matrix', '5V', '5V'], ['Matrix', 'GND', 'GND'], ['Matrix', 'DIN', 'D6']],
    prints: 'LED matrix ready\nRings\nRain\nBounce', tryIt: 'Write your own animation: set colours with leds[ledAt(x, y)], then call FastLED.show().',
  },
  {
    slug: 'security-alarm', example: 'uno-security-alarm', name: 'Night-time security alarm', title: 'Arduino Uno security alarm with a PIR motion sensor',
    about: 'Build a night-time alarm with an Arduino Uno, a PIR motion sensor, a door switch and a buzzer. Wiring, full code and a free simulator.',
    lead: 'It arms itself when the lights go out, then sounds a buzzer if something moves or the door opens.',
    pic: 'The alarm on a breadboard with its motion sensor, light sensor, buzzer and Arduino Uno',
    how: [['Darkness arms it', 'The light sensor module tells the Uno when the room is dark. In daylight the alarm stays off.'],
      ['Two ways to set it off', 'The motion sensor reports movement. The magnet switch opens when the door does.'],
      ['A transistor drives the buzzer', 'The Uno pin only switches the transistor. The buzzer takes its current from 5V.']],
    names: { resistor: 'Resistor, 1 kΩ', 'pir-hc-sr501': 'PIR motion sensor, HC-SR501', 'reed-switch': 'Reed switch', 'ldr-module-lm393': 'Light sensor module, LM393', 'buzzer-active-5v': 'Active buzzer, 5 V', 'npn-pn2222a': 'NPN transistor, PN2222A' },
    wiring: [['Motion sensor', 'VCC', '5V'], ['Motion sensor', 'GND', 'GND'], ['Motion sensor', 'OUT', 'D2'], ['Reed switch', 'Either side', 'D3'], ['Reed switch', 'Other side', 'GND'], ['Light sensor', 'VCC', '5V'], ['Light sensor', 'GND', 'GND'], ['Light sensor', 'DO', 'D4'], ['Light sensor', 'AO', 'A0'], ['Buzzer', '+', '5V'], ['Buzzer', '-', 'Transistor collector'], ['Transistor', 'Base', 'D8, through 1 kΩ'], ['Transistor', 'Emitter', 'GND']],
    prints: 'Armed  Light: 722  Motion: yes  Door: closed  ALARM', tryIt: 'Select the light sensor and turn the light down. Then trigger the motion sensor.',
  },
  {
    slug: 'plant-watering', example: 'uno-plant-watering', name: 'Automatic plant watering', title: 'Arduino Uno automatic plant watering system',
    about: 'Water a plant automatically with an Arduino Uno, a soil moisture sensor and a relay. Wiring, full code and a free simulator.',
    lead: 'A soil sensor checks the plant every second and switches on a pump when the soil gets too dry.',
    pic: 'The relay module and the pump motor, with the Arduino Uno behind them',
    how: [['Measure the soil', 'The drier the soil, the higher the reading on A0: about 250 when wet, 1023 when bone dry.'],
      ['Set the limit by hand', 'Four small switches raise the limit in 16 steps, so you can tune it without changing the code.'],
      ['Switch the pump', 'A relay keeps the pump on its own battery pack, away from the Uno. In the app, a small motor stands in for the pump.']],
    names: { 'battery-4xaa': '4x AA battery pack', 'battery-9v': '9 V battery', 'dc-motor-130': 'DC motor (the pump)', 'soil-moisture-module': 'Soil moisture sensor', 'dip-switch-4': 'DIP switch, 4 positions', 'relay-module-5v': 'Relay module, 5 V' },
    wiring: [['Soil sensor', 'VCC', '5V'], ['Soil sensor', 'GND', 'GND'], ['Soil sensor', 'AO', 'A0'], ['Relay', 'VCC', '5V'], ['Relay', 'GND', 'GND'], ['Relay', 'IN', 'D7'], ['Relay', 'COM', 'AA pack +'], ['Relay', 'NO', 'Pump +'], ['Pump', '-', 'AA pack -'], ['DIP switch', '1, 2, 3, 4', 'D2, D3, D5, D6'], ['DIP switch', 'Other side', 'GND'], ['9 V battery', '+', 'VIN'], ['9 V battery', '-', 'GND']],
    prints: 'Soil: 925  Limit: 500  Watering', tryIt: 'Select the soil sensor and change its moisture. Flip a DIP switch to water later.',
  },
  {
    slug: 'esp32-distance-sensor', board: 'esp32', example: 'distance-hcsr04', name: 'ESP32 distance sensor', title: 'ESP32 with an HC-SR04 ultrasonic distance sensor',
    about: 'Connect an HC-SR04 to an ESP32 safely, with two resistors for its 5 V echo. Wiring, full code and a free simulator to try it in.',
    lead: 'Measure distance with sound, and learn why the 5 V echo pin should not go straight to an ESP32.',
    pic: 'An HC-SR04 ultrasonic sensor on a breadboard next to an ESP32',
    how: [['Send a ping', 'A 10 microsecond pulse on TRIG makes the sensor send out a short burst of sound.'],
      ['Time the echo', 'ECHO stays high until the sound comes back. Divide the microseconds by 58 to get centimetres.'],
      ['Bring 5 V down to 3.3 V', 'The 1 kΩ and 2 kΩ resistors form a voltage divider, so GPIO18 gets two thirds of 5 V: about 3.3 V.']],
    names: { 'hc-sr04': 'Ultrasonic sensor, HC-SR04' }, ohms: { R1: 'Resistor, 1 kΩ', R2: 'Resistor, 2 kΩ' },
    wiring: [['HC-SR04', 'VCC', 'VIN (5 V)'], ['HC-SR04', 'GND', 'GND'], ['HC-SR04', 'TRIG', 'GPIO5'], ['HC-SR04', 'ECHO', 'GPIO18, through 1 kΩ'], ['2 kΩ resistor', 'One end', 'GPIO18'], ['2 kΩ resistor', 'Other end', 'GND']],
    prints: 'Distance sensor ready\ndistance: 25.1 cm (1456 us)', tryIt: 'Then select the sensor and change its distance.',
  },
  {
    slug: 'esp32-lcd', board: 'esp32', example: 'lcd-hello', name: 'ESP32 with a 16x2 LCD', title: 'ESP32 with a 16x2 I2C LCD and a level shifter',
    about: 'Connect a 5 V 16x2 I2C LCD to a 3.3 V ESP32 with a level shifter. Wiring, full code and a free simulator to try it in.',
    lead: 'Show text on a 5 V display from a 3.3 V board. A small level shifter keeps the two apart.',
    pic: 'A blue 16x2 LCD showing Hello, world! with the ESP32 behind it',
    how: [['Two wires for the display', 'I2C needs only SDA and SCL. This project uses GPIO13 and GPIO14, set with Wire.begin().'],
      ['Why the level shifter', 'The LCD board pulls both wires up to 5 V, and ESP32 pins are made for 3.3 V. The shifter passes the signals on at the right voltage.'],
      ['It finds the address', 'Most of these displays answer at 0x27 and some at 0x3F. The code checks 0x27 first, then switches.']],
    names: { 'freenove-lcd1602-i2c': '16x2 LCD with I2C', 'level-shifter-4ch': 'Level shifter, 4 channels' },
    wiring: [['LCD', 'VCC', 'VIN (5 V)'], ['LCD', 'GND', 'GND'], ['LCD', 'SDA', 'Level shifter HV1'], ['LCD', 'SCL', 'Level shifter HV2'], ['Level shifter', 'HV', 'VIN (5 V)'], ['Level shifter', 'LV', '3V3'], ['Level shifter', 'GND', 'GND'], ['Level shifter', 'LV1', 'GPIO13'], ['Level shifter', 'LV2', 'GPIO14']],
    where: 'On the display', prints: 'Hello, world!\nUptime: 6 s', tryIt: 'Then change the greeting. 16 characters fit on a line.',
  },
  {
    slug: 'pico-dimmer', board: 'pico', example: 'pico-dimmer', name: 'Raspberry Pi Pico LED dimmer', title: 'Raspberry Pi Pico LED dimmer in MicroPython',
    about: 'Dim an LED with a knob on a Raspberry Pi Pico. ADC, PWM and a button in MicroPython, with wiring, full code and a free simulator to try it in.',
    lead: 'A knob sets the brightness of an LED and a button jumps to full. Three basics of the Pico in one short Python program.',
    pic: 'A Raspberry Pi Pico on a breadboard with a knob, a button and a lit LED',
    how: [['The knob gives a voltage', 'Its middle pin moves between 0 and 3.3 V. ADC(26).read_u16() turns that into a number from 0 to 65535.'],
      ['PWM dims the LED', 'duty_u16() takes the same range, so the reading can go straight to the LED. The pin switches 5000 times a second.'],
      ['The button uses a pull-up', 'Pin.PULL_UP holds GP14 high. Pressing the button connects it to GND, so 0 means pressed.']],
    names: { 'tact-6x6': 'Push button, 6x6 mm', potentiometer: 'Potentiometer, 10 kΩ', resistor: 'Resistor, 100 Ω', led: 'Red LED, 5 mm' },
    wiring: [['Potentiometer', 'Left pin', 'GND'], ['Potentiometer', 'Middle pin', 'GP26'], ['Potentiometer', 'Right pin', '3V3'], ['Button', 'One side', 'GP14'], ['Button', 'Other side', 'GND'], ['LED', 'Long leg', 'GP15, through 100 Ω'], ['LED', 'Short leg', 'GND']],
    prints: 'Dimmer ready\nBrightness: 50 %', tryIt: 'Then turn the knob, and hold the button for full brightness.',
  },
];

// The pages for people who look for a simulator. Every claim here must match src/libs/compat.ts and the README.
const SIMULATORS = [
  {
    slug: 'esp32-simulator', board: 'esp32', name: 'ESP32 simulator', title: 'Offline ESP32 simulator for Windows',
    about: 'Run your own ESP32 code on your PC without a board. A free, offline ESP32 simulator for Windows with a 3D breadboard, sensors and displays.',
    lead: 'Write the code, wire the circuit on a 3D breadboard and run both on your own PC. No board, no account and no browser tab.',
    img: '/img/projects/esp32-distance-sensor.webp', pic: 'An ESP32 on a breadboard with an ultrasonic distance sensor in the simulator',
    how: [['It runs the compiled firmware', 'Your code is built with PlatformIO, then runs in QEMU, the emulator that Espressif maintains for the ESP32. It is not a rewritten version of your sketch.'],
      ['The circuit answers back', 'Pins drive a real circuit calculation. Turn a knob and analogRead() changes. Forget a resistor and the current shows it.'],
      ['It catches 3.3 V mistakes', 'ESP32 pins are not made for 5 V. The app warns you when a part puts too much voltage on one.']],
    works: ['Digital pins and analogRead()', 'PWM with LEDC', 'I2C with Wire: LCDs, OLEDs and sensors', 'pulseIn(), for example with an HC-SR04', 'DHT11, DHT22 and DS18B20 temperature sensors', 'NeoPixel and SK6812 LEDs with FastLED or Adafruit NeoPixel', 'Servos, steppers and relays', 'The serial monitor'],
    not: ['Wi-Fi and Bluetooth', 'TFT screens, SD cards and RFID readers', 'I2S audio','Other ESP32 versions, such as the S3 and C3'],
    libs: 'LiquidCrystal_I2C, Adafruit SSD1306, FastLED, Adafruit NeoPixel, DHT sensor library, DallasTemperature, Adafruit BME280 and ArduinoJson',
    faq: [['Can I test Wi-Fi projects?', 'Not yet. WiFi.begin() never connects, so test the sensors, displays and logic here and the network part on a real board.'],
      ['Does it really work offline?', 'Yes. The code is built and run on your PC. You need the internet to download the app, and once for each project that uses extra code libraries.'],
      ['Which ESP32 board is it?', 'The ESP32 DevKit V1 with 30 pins, using the Arduino framework.'],
      ['Can I use my own code?', 'Yes. Make a new project and paste your sketch into main.cpp, below the #include &lt;Arduino.h&gt; line. It is a normal C++ file, so a function has to be declared above the place where you use it.']],
    projects: 'ESP32 projects to start with', other: ['arduino-simulator', 'Using an Arduino Uno instead?', 'See the Arduino Uno simulator'],
  },
  {
    slug: 'arduino-simulator', board: 'uno', name: 'Arduino simulator', title: 'Arduino Uno simulator for Windows',
    about: 'Try Arduino Uno projects without the hardware. A free, offline Arduino simulator for Windows with a 3D breadboard, real wiring and your own code.',
    lead: 'Build the circuit on a 3D breadboard, run your own sketch on it and find the mistakes before you buy or solder anything.',
    img: '/img/app/uno-security-alarm-3d.webp', pic: 'The CircuitLabs window with an Arduino Uno alarm circuit running',
    how: [['It runs your real sketch', 'The code is compiled for the ATmega328P and the finished program runs on an emulated chip at 16 MHz, with its own timers and registers.'],
      ['Every wire counts', 'You connect real pins and breadboard holes. If a wire is in the wrong place, the circuit does not work, just like on your desk.'],
      ['You can measure anything', 'Touch the probe to a pin to read its voltage, or open the logic analyzer to see the signals.']],
    works: ['Digital pins, analogRead() and PWM', 'Timers, and code that uses the chip registers directly', 'I2C with Wire: LCDs, OLEDs and sensors', 'pulseIn(), for example with an HC-SR04', 'NeoPixel and SK6812 LEDs with FastLED or Adafruit NeoPixel', 'DHT11, DHT22 and DS18B20 temperature sensors', 'Servos, steppers, relays, DC motors and buzzers', 'Keypads and an IR remote', 'The serial monitor'],
    not: ['TFT screens, SD cards and RFID readers', 'Other boards, such as the Nano and Mega'],
    libs: 'LiquidCrystal_I2C, Adafruit SSD1306, FastLED, Adafruit NeoPixel, DHT sensor library, DallasTemperature, Bounce2, NewPing, Adafruit BME280 and ArduinoJson',
    faq: [['Can I learn Arduino without buying a board?', 'Yes. The app has a short tutorial and ready-made Uno examples. Open one, run it, then change the code or the wiring and see what happens.'],
      ['Does it work offline?', 'Yes. The code is built and run on your PC. You need the internet to download the app, and once for each project that uses extra code libraries.'],
      ['Can I use my own sketch?', 'Yes. Make a new project and paste your sketch into main.cpp, below the #include &lt;Arduino.h&gt; line. It is a normal C++ file, so a function has to be declared above the place where you use it.'],
      ['Will it behave exactly like a real Uno?', 'No simulator does. Real parts vary, so treat it as a way to learn and catch mistakes, and check the datasheet before you power real hardware.']],
    projects: 'Arduino Uno projects to start with', other: ['esp32-simulator', 'Using an ESP32 instead?', 'See the ESP32 simulator'],
  },
  {
    slug: 'raspberry-pi-pico-simulator', board: 'pico', name: 'Raspberry Pi Pico simulator', title: 'Raspberry Pi Pico simulator for Windows',
    about: 'Run MicroPython on a simulated Raspberry Pi Pico. A free, offline Pico simulator for Windows with a 3D breadboard, sensors, displays and motors.',
    lead: 'Write MicroPython, wire the circuit on a 3D breadboard and run both on your own PC. No board and no account.',
    img: '/img/projects/pico-dimmer.webp', pic: 'A Raspberry Pi Pico on a breadboard with a knob, a button and a lit LED in the simulator',
    how: [['It runs the real MicroPython', 'The official MicroPython firmware runs on an emulated RP2040 chip. Your .py files are copied to its flash, like on a real Pico.'],
      ['The circuit answers back', 'Pins drive a real circuit calculation. Turn a knob and read_u16() changes. Forget a resistor and the current shows it.'],
      ['It knows what a Pico can take', 'Its pins work at 3.3 V and give 12 mA at most. The app warns you when a circuit asks for more, or when the code uses a pin the Pico does not have.']],
    works: ['Digital pins, pull-ups and Pin.irq()', 'ADC and PWM', 'I2C and SoftI2C: LCDs, OLEDs and sensors', 'SPI output: shift registers and MAX7219 LED matrices', 'time_pulse_us(), for example with an HC-SR04', 'DHT11, DHT22 and DS18B20 temperature sensors', 'NeoPixel LEDs', 'Servos, steppers and relays', 'The serial monitor, where you can also type to the Pico'],
    not: ['C++ on the Pico', 'Wi-Fi and Bluetooth: this is the Pico without wireless', 'The second core (_thread)', 'TFT screens, SD cards and RFID readers', 'Other versions, such as the Pico W and Pico 2'],
    note: 'The neopixel, dht, onewire and ds18x20 modules are part of MicroPython, so they work right away. For other libraries, put their .py files next to main.py in the project folder.',
    faq: [['Does it work offline?', 'Yes. MicroPython comes with the app, so after the download a Pico project needs no internet at all.'],
      ['Can I use my own code?', 'Yes. Make a new project for the Raspberry Pi Pico and paste your code into main.py.'],
      ['Which Pico is it?', 'The original Raspberry Pi Pico with the RP2040 chip, without wireless.'],
      ['Will it behave exactly like a real Pico?', 'No simulator does. Real parts vary, so treat it as a way to learn and catch mistakes, and check the datasheet before you power real hardware.']],
    projects: 'Projects to start with', pick: ['pico-dimmer', 'esp32-distance-sensor', 'security-alarm'], other: ['arduino-simulator', 'Using an Arduino Uno instead?', 'See the Arduino Uno simulator'],
  },
  {
    slug: 'breadboard-simulator', name: 'Breadboard simulator', title: '3D breadboard simulator for Windows',
    about: 'Build circuits on a 3D breadboard and see the real voltages and currents. A free breadboard simulator for Windows, with or without an Arduino or ESP32.',
    lead: 'Plug parts into real holes, pull wires between them and watch the circuit work. Add an Arduino Uno, ESP32 or Raspberry Pi Pico when you want to run code.',
    img: '/img/cine/uno-lcd-menu-d.webp', pic: 'A red LED, a resistor and a knob plugged into a breadboard in the simulator',
    how: [['The holes are connected', 'Each row of five holes is joined inside, and the long rails carry power, like on a real board. A wire one hole off breaks the circuit here too.'],
      ['Every voltage is calculated', 'The simulator solves the voltage and current through every part. Put the multimeter or the oscilloscope on any pin to see it.'],
      ['Mistakes show up', 'Leave out the resistor or connect too much voltage and the app warns you, before it costs you a real part.']],
    views: [['uno-security-alarm-3d', '3D bench', 'Turn the board around and pull wires between real pins.'], ['uno-security-alarm-2d', '2D editor', 'Look straight down, so every hole and wire is easy to follow.'], ['uno-security-alarm-sch', 'Schematic', 'The circuit diagram, drawn from the wiring you built.']],
    works: ['Resistors, capacitors, diodes and LEDs', 'Transistors, MOSFETs and relays', 'Buttons, switches and potentiometers', '555 timers and shift registers', 'Batteries and breadboard power supplies', 'Sensors, displays, buzzers and motors', 'Your own code on an Arduino Uno, ESP32 or Raspberry Pi Pico'],
    not: ['Other breadboard sizes: there is one, with 400 holes', 'Fast analog signals, such as audio', 'Mac, Linux or running in a browser'],
    note: `The free beta has ${partList.size} parts, and you can import your own. The app also makes a list of what to buy for the real build.`,
    faq: [['Do I need an Arduino in the circuit?', 'No. A battery, a resistor and an LED are enough. Circuits without a board start working as soon as they are wired, and a 555 timer can blink an LED by itself.'],
      ['Can I use it to learn how a breadboard works?', 'Yes. The app has a short tutorial that builds a first circuit with you, and you can move a wire and see at once what changes.'],
      ['Does it work offline?', 'Yes. The circuit is calculated on your PC. You need the internet to download the app, and once for each project that uses extra code libraries.'],
      ['Will my circuit behave exactly like this in real life?', 'No. A simulation is an approximation and real parts vary. Use it to learn and to catch mistakes, and check the datasheet before you power real hardware.']],
    projects: 'Breadboard projects to start with', pick: ['security-alarm', 'esp32-distance-sensor', 'lcd-menu'], other: ['arduino-simulator', 'Want to add code?', 'See the Arduino Uno simulator'],
  },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KEY = /^(?:const|void|int|bool|byte|char|float|long|unsigned|static|struct|return|if|else|for|while|switch|case|break|true|false|uint8_t|uint16_t|uint32_t|int8_t|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP)$/;
const colour = (code) => code.replace(/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|<[\w.]+\.h>)|(#\w+)|\b(0b[01]+|0x[\da-fA-F]+|\d[\d.]*)\b|([A-Za-z_]\w*)(?=(\s*\()?)|[&<>]/g, (m, com, str, pre, num, word, call) => {
  const c = com ? 'c' : str ? 's' : pre ? 'k' : num ? 'n' : word && KEY.test(word) ? 'k' : word && call ? 'f' : '';
  return c ? `<span class="${c}">${esc(m)}</span>` : esc(m);
});
const PY = /^(?:and|as|break|class|continue|def|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|return|try|while|with|True|False|None)$/;
const colourPy = (code) => code.replace(/(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(\d[\d_.]*)\b|([A-Za-z_]\w*)(?=(\s*\()?)|[&<>]/g, (m, com, str, num, word, call) => {
  const c = com ? 'c' : str ? 's' : num ? 'n' : word && PY.test(word) ? 'k' : word && call ? 'f' : '';
  return c ? `<span class="${c}">${esc(m)}</span>` : esc(m);
});
const stamp = (f) => require('crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname, f))).digest('hex').slice(0, 10);

const page = ({ url, title, about, image, ld, body }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} - CircuitLabs</title>
<meta name="description" content="${esc(about)}">
<meta name="theme-color" content="#0c0e11">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="CircuitLabs"><meta property="og:url" content="${SITE}${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${SITE}${image}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/brand/app-icon-256.png" type="image/png" sizes="256x256">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="/styles.css?v=${stamp('styles.css')}"><link rel="stylesheet" href="/projects.css?v=${stamp('projects.css')}">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="pj">
<canvas id="traces" aria-hidden="true"></canvas>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <a class="logo" href="/" aria-label="CircuitLabs, main page"><img src="/brand/logo-mark.svg" alt="" width="26" height="26"><span><b>Circuit</b>Labs</span></a>
  <nav aria-label="Page"><a class="nav-link" href="/#app">The app</a><a class="nav-link" href="/projects/">Projects</a><a class="nav-link" href="/#parts">Parts</a><a class="nav-link" href="/#questions">Q&amp;A</a></nav>
  <a class="btn small" href="/download">Download</a>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer><div class="wrap">
  <span class="logo"><img src="/brand/logo-mark.svg" alt="" width="22" height="22"><span><b>Circuit</b>Labs</span></span>
  <nav aria-label="Footer"><a href="/projects/">Projects</a><a href="/esp32-simulator">ESP32 simulator</a><a href="/arduino-simulator">Arduino simulator</a><a href="/raspberry-pi-pico-simulator">Pico simulator</a><a href="/breadboard-simulator">Breadboard simulator</a><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a><a href="mailto:${MAIL}">${MAIL}</a></nav>
  <p>Arduino, ESP32 and Raspberry Pi are trademarks of their owners. CircuitLabs is not affiliated with them. Pictures on this page are renders from the app.<br>&copy; 2026 CircuitLabs. All rights reserved.</p>
</div></footer>
<script src="/traces.js?v=${stamp('traces.js')}" defer></script>
<script src="/projects.js?v=${stamp('projects.js')}" defer></script>
<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a75f0e126a4a4bbbbdfa5f929f756bb4"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
const card = (p) => `<a class="pj-card" href="/projects/${p.slug}"><div class="ph"><img src="/img/projects/${p.slug}.webp" alt="" width="1920" height="1080" loading="lazy"></div><b>${esc(p.name)}</b><span>${esc(p.lead)}</span></a>`;
const ORG = { '@type': 'Organization', name: 'CircuitLabs', url: SITE + '/', email: MAIL };

fs.mkdirSync(out, { recursive: true });
for (const p of PROJECTS) {
  const dir = path.join(root, 'firmware', p.example), file = p.board === 'pico' ? 'main.py' : 'main.cpp', code = fs.readFileSync(path.join(dir, ...(p.board === 'pico' ? [] : ['src']), file), 'utf8').replace(/\r\n/g, '\n').trimEnd();
  const { circuit, title: menuName } = JSON.parse(fs.readFileSync(path.join(dir, 'circuit.json'), 'utf8'));
  const parts = circuit.parts.map((q) => { const l = partList.get(q.spec); if (!l) throw new Error(`no picture for ${q.spec}`); return { file: l.file, name: p.ohms?.[q.label] ?? p.names[q.spec] ?? l.name }; });
  // the page names the example the way the app's Examples menu does
  const inApp = menuName.split(' · ')[1], url = `/projects/${p.slug}`, img = `/img/projects/${p.slug}.webp`;
  const lib = (fs.readFileSync(path.join(dir, 'platformio.ini'), 'utf8').match(/lib_deps\s*=\s*([\s\S]*)/)?.[1] ?? '').match(/\/\s*([\w ]+?)\s*@/)?.[1];
  let last = '';
  const rows = p.wiring.map(([part, pin, to]) => { const first = part !== last; last = part; return `<tr${first ? ' class="first"' : ''}><th scope="row">${first ? esc(part) : `<span class="again">${esc(part)}</span>`}</th><td>${esc(pin)}</td><td>${esc(to)}</td></tr>`; }).join('\n');
  fs.writeFileSync(path.join(out, p.slug + '.html'), page({
    url, title: p.title, about: p.about, image: img,
    ld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'TechArticle', headline: p.title, description: p.about, image: SITE + img, url: SITE + url, author: ORG, publisher: ORG },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Projects', item: SITE + '/projects/' }, { '@type': 'ListItem', position: 2, name: p.name, item: SITE + url }] }] },
    body: `<div class="pj-top">
  <div><p class="crumb"><a href="/projects/">Projects</a></p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.lead)}</p>
    <div class="actions"><a class="btn" href="/download">Try it in CircuitLabs</a><a class="btn ghost" href="#code">See the code</a></div></div>
  <div class="pj-hero ph"><img src="${img}" alt="${esc(p.pic)}" width="1920" height="1080" fetchpriority="high"></div>
</div>

<section><h2>How it works</h2>
<div class="pj-how">${p.how.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div></section>

<section><h2>Parts</h2>
<ul class="pj-parts">${parts.map((q) => `<li><img src="/img/parts/${q.file}" alt="" width="420" height="420" loading="lazy"><span>${esc(q.name)}</span></li>`).join('')}</ul></section>

<section><h2>Wiring</h2>
<div class="pj-wire"><div class="ph"><img src="/img/projects/${p.slug}-circuit.webp" alt="The whole circuit: ${esc(p.name)}" width="1920" height="1080" loading="lazy"></div>
<table><thead><tr><th scope="col">Part</th><th scope="col">Pin</th><th scope="col">Connect to</th></tr></thead><tbody>
${rows}
</tbody></table></div></section>

<section id="code"><h2>Code</h2>
<div class="pj-code"><div class="pj-bar"><span>${file}</span>${lib ? `<span class="lib">Library: ${esc(lib)}</span>` : ''}<button type="button" id="copy">Copy</button></div>
<pre id="src" tabindex="0"><code>${(p.board === 'pico' ? colourPy : colour)(code)}</code></pre><button type="button" class="more-code" id="more" hidden>Show all the code</button></div>
<p class="pj-prints">${p.where ?? 'In the serial monitor'}:</p><pre class="pj-serial"><code>${esc(p.prints)}</code></pre></section>

<section class="pj-try"><div><h2>Try it yourself</h2><p>Open CircuitLabs, choose <b>Examples</b>, then <b>${esc(inApp)}</b>, and press Build &amp; Run. ${esc(p.tryIt)}</p><p class="pj-more">More about the ${{ esp32: '<a href="/esp32-simulator">ESP32 simulator</a>', pico: '<a href="/raspberry-pi-pico-simulator">Raspberry Pi Pico simulator</a>' }[p.board] ?? '<a href="/arduino-simulator">Arduino Uno simulator</a>'}</p></div><a class="btn" href="/download">Download the free beta</a></section>

<section><h2>More projects</h2>
<div class="pj-cards three">${[...PROJECTS].sort((a, b) => (b.board === p.board) - (a.board === p.board)).filter((q) => q !== p).slice(0, 3).map(card).join('\n')}</div></section>`,
  }));
}
fs.writeFileSync(path.join(out, 'index.html'), page({
  url: '/projects/', title: 'Arduino, ESP32 and Pico projects to build and simulate', about: 'Arduino Uno, ESP32 and Raspberry Pi Pico projects with wiring, clean code and pictures. Build them in the free CircuitLabs simulator before you buy the parts.', image: `/img/projects/${PROJECTS[0].slug}.webp`,
  ld: { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE}/projects/${p.slug}` })) },
  body: `<div class="pj-list"><h1>Arduino, ESP32 and Pico projects</h1><p class="lead">Complete circuits with wiring and code. Each one comes with CircuitLabs, ready to run.</p></div>
<div class="pj-cards">${PROJECTS.map(card).join('\n')}</div>`,
}));
for (const s of SIMULATORS) {
  const url = '/' + s.slug, mine = s.pick ? s.pick.map((k) => PROJECTS.find((p) => p.slug === k)) : PROJECTS.filter((p) => (p.board ?? 'uno') === s.board).slice(0, 3), list = (a) => a.map((t) => `<li>${esc(t)}</li>`).join('');
  fs.writeFileSync(path.join(__dirname, s.slug + '.html'), page({
    url, title: s.title, about: s.about, image: s.img,
    ld: { '@context': 'https://schema.org', '@type': 'WebPage', name: s.title, description: s.about, url: SITE + url, image: SITE + s.img, isPartOf: { '@id': SITE + '/#site' }, publisher: ORG },
    body: `<div class="pj-top">
  <div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.lead)}</p>
    <div class="actions"><a class="btn" href="/download">Download the beta</a><a class="btn ghost" href="#works">What it can do</a></div><p class="fine">Free beta. Windows 10 and 11, 64-bit.</p></div>
  <div class="pj-hero ph"><img src="${s.img}" alt="${esc(s.pic)}" width="1920" height="1080" fetchpriority="high"></div>
</div>

<section><h2>How it works</h2>
<div class="pj-how">${s.how.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div></section>
${s.views ? `
<section><h2>The same circuit, seen three ways</h2>
<div class="pj-cards three">${s.views.map(([f, h, t]) => `<div class="pj-card pj-view"><div class="ph"><img src="/img/app/${f}.webp" alt="${esc(h)} view of a night alarm circuit" width="3200" height="1800" loading="lazy"></div><b>${esc(h)}</b><span>${esc(t)}</span></div>`).join('')}</div></section>
` : ''}
<section id="works"><h2>What you can simulate</h2>
<div class="pj-can"><div><h3>Works now</h3><ul>${list(s.works)}</ul></div><div><h3>Not yet</h3><ul>${list(s.not)}</ul></div></div>
<p class="pj-libs">${s.note ? esc(s.note) : `Libraries that work include ${esc(s.libs)}. The app tells you about the ones that don't.`}</p></section>

<section><h2>${esc(s.projects)}</h2>
<div class="pj-cards ${mine.length > 2 ? 'three' : ''}">${mine.map(card).join('\n')}</div><p class="pj-libs"><a href="/projects/">See all projects</a></p></section>

<section class="pj-faq"><h2>Questions</h2>
<div>${s.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div></section>

<section class="pj-try"><div><h2>Try it on your PC</h2><p>Open an example, press Build &amp; Run and change something. ${esc(s.other[1])} <a href="/${s.other[0]}">${esc(s.other[2])}</a>.</p></div><a class="btn" href="/download">Download the free beta</a></section>`,
  }));
}
fs.writeFileSync(path.join(__dirname, '404.html'), page({
  url: '/404', title: 'Page not found', about: 'This page does not exist.', image: '/img/share.jpg', ld: ORG,
  body: '<div class="pj-list"><h1>This page does not exist</h1><p class="lead">The link may be old or mistyped.</p><div class="actions" style="margin:28px 0 80px"><a class="btn" href="/">Go to the main page</a><a class="btn ghost" href="/projects/">See the projects</a></div></div>',
}).replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">').replace(/<meta property="og:[\s\S]*?summary_large_image">\n/, '').replace(/<script type="application\/ld\+json">.*?<\/script>\n/, ''));

// tools/page-dates.json remembers what every page said and since when; a page keeps its date until its own words, links or pictures change
const DATES = path.join(root, 'tools', 'page-dates.json'), dates = fs.existsSync(DATES) ? JSON.parse(fs.readFileSync(DATES, 'utf8')) : {}, today = new Date().toLocaleDateString('en-CA');
const PAGES = [['/', 'index.html'], ['/download', 'download.html'], ...SIMULATORS.map((s) => ['/' + s.slug, s.slug + '.html']), ['/projects/', 'projects/index.html'], ...PROJECTS.map((p) => ['/projects/' + p.slug, 'projects/' + p.slug + '.html']), ['/terms.html', 'terms.html'], ['/privacy.html', 'privacy.html']];
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(([url, file]) => {
  const html = fs.readFileSync(path.join(__dirname, file), 'utf8'), says = (html.match(/<title>[^<]*|<meta name="description"[^>]*/g) ?? []).join() + (html.match(/<main[\s\S]*<\/main>/) ?? [''])[0].replace(/\?v=\w+/g, '');
  const hash = require('crypto').createHash('sha256').update(says).digest('hex').slice(0, 16), old = dates[url];
  if (!old || old.hash !== hash) dates[url] = { hash, since: today };
  return `  <url><loc>${SITE}${url}</loc>${dates[url].since ? `<lastmod>${dates[url].since}</lastmod>` : ''}</url>`;
}).join('\n')}\n</urlset>\n`);
fs.writeFileSync(DATES, JSON.stringify(dates, null, 1) + '\n');
console.log(`project pages ready: ${PROJECTS.length}, simulator pages: ${SIMULATORS.length}`);

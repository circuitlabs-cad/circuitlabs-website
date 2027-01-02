// Makes the project pages (projects/index.html and one page per project), the part pages (their words are in parts.cjs), the simulator pages, the comparison
// page, the blog with a page per post, llms.txt and the sitemap. The code on them is read from firmware/, so it is
// always the code that ships with the app. Run it after changing an example:  .tools\node\node.exe website\projects.cjs
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'projects');
const SITE = 'https://circuitlabs.ca', MAIL = 'hello@circuitlabs.ca';
const partList = new Map(JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'parts', 'list.json'), 'utf8')).map((p) => [p.id, p]));
const GUIDES = require('./parts.cjs'), guideOf = new Map(GUIDES.flatMap((g) => g.ids.map((id) => [id, g]))); // the parts that have a page

const PROJECTS = [
  {
    slug: 'blink-led', pics: 'arduino-blink-led-breadboard', example: 'uno-blink', name: 'Blinking LED', title: 'Arduino blink: flash and fade an LED',
    about: 'Blink an LED with an Arduino Uno, fade a second one with PWM and read a knob. Wiring, the shortest blink code and a free simulator to try it in.',
    lead: 'The first Arduino project most people build. Blink one LED, fade another and read a knob, without using delay().',
    pic: 'A red LED on a breadboard, wired to an Arduino Uno through a 220 ohm resistor',
    how: [['Blink', 'The LED on the board is wired to pin 13, which the code calls LED_BUILTIN. It turns on and off once a second.'],
      ['Fade', 'Pin 9 uses PWM. analogWrite() takes a number from 0 to 255 and sets the brightness of the red LED.'],
      ['No delay()', 'The sketch looks at the clock with millis() instead of waiting, so it can blink, fade and read the knob at the same time.']],
    names: { potentiometer: 'Potentiometer, 10 kΩ', resistor: 'Resistor, 220 Ω', led: 'Red LED, 5 mm' },
    wiring: [['LED', 'Long leg', 'D9, through 220 Ω'], ['LED', 'Short leg', 'GND'], ['Potentiometer', 'Left pin', 'GND'], ['Potentiometer', 'Middle pin', 'A0'], ['Potentiometer', 'Right pin', '5V']],
    short: ['The shortest blink code', 'Only want to blink the LED on the board? This is all you need, and nothing has to be wired.', '#include <Arduino.h>\n\nvoid setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);  // on\n  delay(1000);                      // wait a second\n  digitalWrite(LED_BUILTIN, LOW);   // off\n  delay(1000);\n}'],
    prints: 'Uno ready\nKnob: 2.49 V', tryIt: 'Turn the knob and watch the voltage, or change 500 to 100 to blink faster.',
    faq: [['Why does the LED need a resistor?', 'It limits the current. Without it, the LED and the Arduino pin carry more current than they are made for. 220 Ω is a common choice at 5 V.'],
      ['My LED does not light up. Why?', 'It is probably the wrong way round. The long leg goes towards pin 9, the short leg to GND. Then check that every leg sits in the right row.']],
  },
  {
    slug: 'ultrasonic-sensor', pics: 'arduino-ultrasonic-sensor-hc-sr04', example: 'uno-distance', name: 'Ultrasonic distance sensor', title: 'Arduino ultrasonic sensor: HC-SR04 wiring and code',
    about: 'Wire an HC-SR04 to an Arduino Uno and print the distance in centimetres. Four wires, pulseIn() instead of a library, and a simulator to test it in.',
    lead: 'Measure distance in centimetres with four wires and no library.',
    pic: 'An HC-SR04 ultrasonic sensor on a breadboard, wired to an Arduino Uno',
    how: [['Send a ping', 'A 10 microsecond pulse on TRIG makes the sensor send out a short burst of sound.'],
      ['Time the echo', 'ECHO stays high until the sound comes back. pulseIn() measures that time in microseconds.'],
      ['Turn time into distance', 'Sound needs about 58 microseconds for every centimetre, there and back. Divide by 58 and you have the distance.']],
    names: { 'hc-sr04': 'Ultrasonic sensor, HC-SR04' },
    wiring: [['HC-SR04', 'VCC', '5V'], ['HC-SR04', 'TRIG', 'D9'], ['HC-SR04', 'ECHO', 'D10'], ['HC-SR04', 'GND', 'GND']],
    prints: 'Distance sensor ready\ndistance: 25.0 cm', tryIt: 'Select the sensor, move the object closer and watch the centimetres drop.',
    faq: [['How far can an HC-SR04 measure?', 'From about 2 cm to 4 m, with something hard and flat in front of it.'],
      ['Why does it print "out of range"?', 'No echo came back in time. The object may be too far away, soft like a curtain, or turned at an angle. Also check that TRIG and ECHO are not swapped.'],
      ['Can I use it with an ESP32?', 'Yes, but its echo pin gives 5 V and an ESP32 pin is made for 3.3 V. <a href="/projects/esp32-distance-sensor">The ESP32 version</a> adds two resistors for that.']],
  },
  {
    slug: 'temperature-fan', pics: 'arduino-temperature-sensor-controlled-fan', example: 'uno-temperature-fan', name: 'Temperature-controlled fan', title: 'Arduino temperature sensor that controls a fan',
    about: 'Let an Arduino Uno speed up a fan as the room gets warmer, with a thermistor, a MOSFET and PWM. Wiring table and code, and why a motor needs a diode.',
    lead: 'The warmer it gets, the faster the fan spins. A switch turns it off.',
    pic: 'A MOSFET on a breadboard driving a small DC motor, with an Arduino Uno behind it',
    how: [['Read the temperature', 'The thermistor changes its resistance with heat. Together with a 10 kΩ resistor it gives A1 a voltage, and the sketch turns that into degrees.'],
      ['Set the speed', 'The fan starts just above 25 °C and reaches full speed at 40 °C. PWM on pin 9 sets every speed in between.'],
      ['Protect the Uno', 'The motor runs on its own batteries and a MOSFET switches it. The diode catches the voltage spike when the motor turns off.']],
    names: { 'ntc-10k-3950': 'Thermistor, 10 kΩ NTC', 'slide-switch-spdt': 'Slide switch', 'nmos-irlz44n': 'MOSFET, IRLZ44N', 'diode-1n4007': 'Diode, 1N4007', 'dc-motor-130': 'DC motor (the fan)', 'battery-4xaa': '4x AA battery pack' }, ohms: { R1: 'Resistor, 100 Ω', R2: 'Resistor, 10 kΩ' },
    wiring: [['Thermistor', 'One side', '5V'], ['Thermistor', 'Other side', 'A1'], ['10 kΩ resistor', 'One end', 'A1'], ['10 kΩ resistor', 'Other end', 'GND'], ['Slide switch', 'Middle pin', 'D4'], ['Slide switch', 'Outer pin', 'GND'], ['MOSFET', 'Gate', 'D9, through 100 Ω'], ['MOSFET', 'Drain', 'Motor -'], ['MOSFET', 'Source', 'GND'], ['Diode', 'Stripe', 'AA pack +'], ['Diode', 'Other end', 'Motor -'], ['Motor', '+', 'AA pack +'], ['AA pack', '-', 'GND']],
    prints: 'Temperature: 31.8 C  Switch: on  Fan: 44%', tryIt: 'Heat the thermistor to 40 °C and the fan reaches full speed.',
    faq: [['Can I use a DHT11 or LM35 instead?', 'Yes. Replace what is inside readCelsius() with the code for your sensor. The rest stays the same.'],
      ['Can I connect the motor straight to a pin?', 'No. An Arduino pin can give a few hundredths of an amp and a motor needs far more. That is what the MOSFET is for.'],
      ['Does it work with a 12 V computer fan?', 'Yes, with a 12 V supply in place of the AA pack. Connect the minus of that supply to GND and never connect its plus to a pin of the Arduino.']],
  },
  {
    slug: 'lcd-menu', pics: 'arduino-uno-lcd-menu-potentiometer', example: 'uno-lcd-menu', name: 'LCD menu with a knob', title: 'Arduino Uno LCD menu with a potentiometer',
    about: 'Scroll through an LCD menu on an Arduino Uno by turning one potentiometer. I2C wiring for a 16x2 display and code you can reuse for your own menu.',
    lead: 'One knob, one 16x2 display and five ways to drive an LED. A small menu you can reuse in your own projects.',
    pic: 'A 16x2 I2C LCD showing the menu entry Fade, 4 of 5, wired to an Arduino Uno',
    how: [['Turn to browse', 'The knob gives A0 a voltage between 0 and 5 V. The sketch splits that range into five menu entries.'],
      ['Wait to select', 'Leave the knob alone for half a second and the entry is selected. A star appears next to its number.'],
      ['Watch the LED', 'Pin 9 uses PWM, so the LED can stay on, blink, fade or beat like a heart.']],
    names: { 'freenove-lcd1602-i2c': '16x2 LCD with I2C', resistor: 'Resistor, 220 Ω', potentiometer: 'Potentiometer, 10 kΩ', led: 'Red LED, 5 mm' },
    wiring: [['LCD', 'VCC', '5V'], ['LCD', 'GND', 'GND'], ['LCD', 'SDA', 'A4'], ['LCD', 'SCL', 'A5'], ['Potentiometer', 'Left pin', 'GND'], ['Potentiometer', 'Middle pin', 'A0'], ['Potentiometer', 'Right pin', '5V'], ['LED', 'Long leg', 'D9, through 220 Ω'], ['LED', 'Short leg', 'GND']],
    prints: 'Menu ready\nMode: Fade', tryIt: 'Add a sixth mode: put its name in MODES and give it a case in updateLed().',
    faq: [['Why does my LCD light up but show no text?', 'Turn the small contrast screw on the back first. If that does not help, your display may use the address 0x3F. Change 0x27 to 0x3F in the line that starts with LiquidCrystal_I2C.'],
      ['Which pins does an I2C LCD use on an Arduino Uno?', 'Four wires: VCC to 5V, GND to GND, SDA to A4 and SCL to A5.'],
      ['Can I use buttons instead of a knob?', 'Yes. Keep the number of the chosen entry in a variable and let the buttons raise or lower it. The part that draws the menu hardly changes.']],
  },
  {
    slug: 'led-matrix', pics: 'arduino-8x8-rgb-led-matrix-fastled', example: 'uno-led-matrix', name: '8x8 LED matrix animations', title: 'Arduino Uno 8x8 RGB LED matrix with FastLED',
    about: 'Animate 64 RGB LEDs from one Arduino Uno pin with FastLED. Three animations, the zigzag row order explained, and a current limit that keeps USB safe.',
    lead: 'Pulsing rings, falling rain and a bouncing dot on 64 RGB LEDs, all from a single data pin.',
    pic: 'An 8x8 RGB LED matrix showing coloured rings, driven by an Arduino Uno',
    how: [['One wire for 64 LEDs', 'Each LED keeps the first colour it receives and passes the rest on to the next one.'],
      ['Rows run in a zigzag', 'Every second row is wired backwards. ledAt() turns an x and y position into the right LED number.'],
      ['Safe on USB power', 'FastLED dims the picture whenever it would draw more than 400 mA.']],
    names: { 'sk6812-ec20-matrix': '8x8 RGB LED matrix, SK6812' },
    wiring: [['Matrix', '5V', '5V'], ['Matrix', 'GND', 'GND'], ['Matrix', 'DIN', 'D6']],
    prints: 'LED matrix ready\nRings\nRain\nBounce', tryIt: 'Write your own animation: set colours with leds[ledAt(x, y)], then call FastLED.show().',
    faq: [['Can an Arduino Uno power 64 RGB LEDs?', 'Not at full brightness, which can take several amps. This sketch keeps the total at 400 mA. For more light, give the matrix its own 5 V supply and connect the two grounds.'],
      ['Does it work with a WS2812B matrix?', 'Yes. Change SK6812 to WS2812B in the line with FastLED.addLeds. If red and green are swapped, change GRB to RGB.'],
      ['Why is my picture scrambled?', 'Some matrices run every row in the same direction instead of a zigzag. For those, let ledAt() always return y * COLS + x.']],
  },
  {
    slug: 'security-alarm', pics: 'arduino-pir-motion-sensor-alarm', example: 'uno-security-alarm', name: 'Night-time security alarm', title: 'Arduino Uno security alarm with a PIR motion sensor',
    about: 'An Arduino Uno alarm that arms itself in the dark. How to connect a PIR motion sensor, a magnetic door switch, a light sensor and a buzzer with a transistor.',
    lead: 'It arms itself when the lights go out, then sounds a buzzer if something moves or the door opens.',
    pic: 'An alarm on a breadboard with a PIR motion sensor, a light sensor, a buzzer and an Arduino Uno',
    how: [['Darkness arms it', 'The light sensor module tells the Uno when the room is dark. In daylight the alarm stays off.'],
      ['Two ways to set it off', 'The motion sensor reports movement. The magnet switch opens when the door does.'],
      ['A transistor drives the buzzer', 'The Uno pin only switches the transistor. The buzzer takes its current from 5V.']],
    names: { resistor: 'Resistor, 1 kΩ', 'pir-hc-sr501': 'PIR motion sensor, HC-SR501', 'reed-switch': 'Reed switch', 'ldr-module-lm393': 'Light sensor module, LM393', 'buzzer-active-5v': 'Active buzzer, 5 V', 'npn-pn2222a': 'NPN transistor, PN2222A' },
    wiring: [['Motion sensor', 'VCC', '5V'], ['Motion sensor', 'GND', 'GND'], ['Motion sensor', 'OUT', 'D2'], ['Reed switch', 'Either side', 'D3'], ['Reed switch', 'Other side', 'GND'], ['Light sensor', 'VCC', '5V'], ['Light sensor', 'GND', 'GND'], ['Light sensor', 'DO', 'D4'], ['Light sensor', 'AO', 'A0'], ['Buzzer', '+', '5V'], ['Buzzer', '-', 'Transistor collector'], ['Transistor', 'Base', 'D8, through 1 kΩ'], ['Transistor', 'Emitter', 'GND']],
    prints: 'Armed  Light: 722  Motion: yes  Door: closed  ALARM', tryIt: 'Select the light sensor and turn the light down. Then trigger the motion sensor.',
    faq: [['Why does the PIR sensor go off right after power-on?', 'An HC-SR501 needs up to a minute to settle. Until then it can report movement that is not there.'],
      ['How far does a PIR motion sensor see?', 'An HC-SR501 sees about 3 to 7 metres. One of the two small screws on the board sets the range.']],
  },
  {
    slug: 'plant-watering', pics: 'arduino-automatic-plant-watering-system', example: 'uno-plant-watering', name: 'Automatic plant watering', title: 'Arduino Uno automatic plant watering system',
    about: 'Water a plant automatically with an Arduino Uno, a soil moisture sensor and a relay for the pump. Includes switches to set how dry is too dry.',
    lead: 'A soil sensor checks the plant every second and switches on a pump when the soil gets too dry.',
    pic: 'A relay module switching a pump motor, with a soil moisture sensor and an Arduino Uno behind it',
    how: [['Measure the soil', 'The drier the soil, the higher the reading on A0: about 250 when wet, 1023 when bone dry.'],
      ['Set the limit by hand', 'Four small switches raise the limit in 16 steps, so you can tune it without changing the code.'],
      ['Switch the pump', 'A relay keeps the pump on its own battery pack, away from the Uno. In the app, a small motor stands in for the pump.']],
    names: { 'battery-4xaa': '4x AA battery pack', 'battery-9v': '9 V battery', 'dc-motor-130': 'DC motor (the pump)', 'soil-moisture-module': 'Soil moisture sensor', 'dip-switch-4': 'DIP switch, 4 positions', 'relay-module-5v': 'Relay module, 5 V' },
    wiring: [['Soil sensor', 'VCC', '5V'], ['Soil sensor', 'GND', 'GND'], ['Soil sensor', 'AO', 'A0'], ['Relay', 'VCC', '5V'], ['Relay', 'GND', 'GND'], ['Relay', 'IN', 'D7'], ['Relay', 'COM', 'AA pack +'], ['Relay', 'NO', 'Pump +'], ['Pump', '-', 'AA pack -'], ['DIP switch', '1, 2, 3, 4', 'D2, D3, D5, D6'], ['DIP switch', 'Other side', 'GND'], ['9 V battery', '+', 'VIN'], ['9 V battery', '-', 'GND']],
    prints: 'Soil: 925  Limit: 500  Watering', tryIt: 'Select the soil sensor and change its moisture. Flip a DIP switch to water later.',
    faq: [['How do I find the right limit for my plant?', 'Write down the reading when the soil is dry and again right after watering. Set the limit between the two.'],
      ['Can I connect the pump straight to the Arduino?', 'No. A pump needs far more current than a pin can give. Keep the relay, and give the pump its own supply.'],
      ['Why does my soil sensor corrode?', 'A small current runs through the wet soil and slowly eats the metal. Power the sensor only while you measure, or use a capacitive one.']],
  },
  {
    slug: 'esp32-distance-sensor', pics: 'esp32-hc-sr04-ultrasonic-distance-sensor', board: 'esp32', example: 'distance-hcsr04', name: 'ESP32 distance sensor', title: 'ESP32 with an HC-SR04 ultrasonic distance sensor',
    about: 'Connect an HC-SR04 to an ESP32 safely. Its echo pin gives 5 V, so two resistors bring that down to 3.3 V. Pin list and Arduino code included.',
    lead: 'Measure distance with sound, and learn why the 5 V echo pin should not go straight to an ESP32.',
    pic: 'An HC-SR04 ultrasonic sensor on a breadboard next to an ESP32',
    how: [['3.3 V is enough to start it', 'GPIO5 raises TRIG for 10 microseconds. The sensor accepts 3.3 V as a signal there, so this wire needs no resistor.'],
      ['GPIO18 measures the answer', 'The longer ECHO stays high, the further away the object is. The serial monitor shows both the microseconds and the centimetres.'],
      ['Bring 5 V down to 3.3 V', 'The 1 kΩ and 2 kΩ resistors form a voltage divider, so GPIO18 gets two thirds of 5 V: about 3.3 V.']],
    names: { 'hc-sr04': 'Ultrasonic sensor, HC-SR04' }, ohms: { R1: 'Resistor, 1 kΩ', R2: 'Resistor, 2 kΩ' },
    wiring: [['HC-SR04', 'VCC', 'VIN (5 V)'], ['HC-SR04', 'GND', 'GND'], ['HC-SR04', 'TRIG', 'GPIO5'], ['HC-SR04', 'ECHO', 'GPIO18, through 1 kΩ'], ['2 kΩ resistor', 'One end', 'GPIO18'], ['2 kΩ resistor', 'Other end', 'GND']],
    prints: 'Distance sensor ready\ndistance: 25.1 cm (1456 us)', tryIt: 'Move the object from 10 cm to 1 m and compare the microseconds.',
    faq: [['Can the HC-SR04 run on 3.3 V?', 'The usual ones are made for 5 V. Some newer versions also accept 3.3 V, and those do not need the two resistors. Check the datasheet of yours.'],
      ['Can I use other GPIO pins?', 'Yes, but not GPIO34, 35, 36 or 39 for TRIG: those four can only read. Change TRIG_PIN and ECHO_PIN at the top of the code to match your wires.']],
  },
  {
    slug: 'esp32-lcd', pics: 'esp32-16x2-i2c-lcd-level-shifter', board: 'esp32', example: 'lcd-hello', name: 'ESP32 with a 16x2 LCD', title: 'ESP32 with a 16x2 I2C LCD and a level shifter',
    about: 'Show text from an ESP32 on a 5 V 16x2 I2C LCD. How to connect the level shifter, which pins to use and how the code finds the display address.',
    lead: 'Show text on a 5 V display from a 3.3 V board. A small level shifter keeps the two apart.',
    pic: 'A blue 16x2 LCD showing Hello, world! with the ESP32 behind it',
    how: [['Two wires for the display', 'I2C needs only SDA and SCL. This project uses GPIO13 and GPIO14, set with Wire.begin().'],
      ['Why the level shifter', 'The LCD board pulls both wires up to 5 V, and ESP32 pins are made for 3.3 V. The shifter passes the signals on at the right voltage.'],
      ['It finds the address', 'Most of these displays answer at 0x27 and some at 0x3F. The code checks 0x27 first, then switches.']],
    names: { 'freenove-lcd1602-i2c': '16x2 LCD with I2C', 'level-shifter-4ch': 'Level shifter, 4 channels' },
    wiring: [['LCD', 'VCC', 'VIN (5 V)'], ['LCD', 'GND', 'GND'], ['LCD', 'SDA', 'Level shifter HV1'], ['LCD', 'SCL', 'Level shifter HV2'], ['Level shifter', 'HV', 'VIN (5 V)'], ['Level shifter', 'LV', '3V3'], ['Level shifter', 'GND', 'GND'], ['Level shifter', 'LV1', 'GPIO13'], ['Level shifter', 'LV2', 'GPIO14']],
    where: 'On the display', prints: 'Hello, world!\nUptime: 6 s', tryIt: 'Change the greeting. 16 characters fit on a line.',
    faq: [['Can I leave out the level shifter?', 'It often seems to work, but the display then puts 5 V on pins that are made for 3.3 V. The shifter is a cheap way to protect the ESP32.'],
      ['Why GPIO13 and GPIO14 and not 21 and 22?', 'An ESP32 can use I2C on almost any pin. GPIO21 and GPIO22 are only the defaults. To use those, change SDA_PIN and SCL_PIN at the top of the code.']],
  },
  {
    slug: 'pico-dimmer', pics: 'raspberry-pi-pico-led-dimmer-potentiometer', board: 'pico', example: 'pico-dimmer', name: 'Raspberry Pi Pico LED dimmer', title: 'Raspberry Pi Pico LED dimmer in MicroPython',
    about: 'Dim an LED with a knob on a Raspberry Pi Pico. ADC, PWM and a button in one short MicroPython program, with every connection listed.',
    lead: 'A knob sets the brightness of an LED and a button jumps to full. Three basics of the Pico in one short Python program.',
    pic: 'A Raspberry Pi Pico on a breadboard with a knob, a button and a lit LED',
    how: [['The knob gives a voltage', 'Its middle pin moves between 0 and 3.3 V. ADC(26).read_u16() turns that into a number from 0 to 65535.'],
      ['PWM dims the LED', 'duty_u16() takes the same range, so the reading can go straight to the LED. The pin switches 5000 times a second.'],
      ['The button uses a pull-up', 'Pin.PULL_UP holds GP14 high. Pressing the button connects it to GND, so 0 means pressed.']],
    names: { 'tact-6x6': 'Push button, 6x6 mm', potentiometer: 'Potentiometer, 10 kΩ', resistor: 'Resistor, 100 Ω', led: 'Red LED, 5 mm' },
    wiring: [['Potentiometer', 'Left pin', 'GND'], ['Potentiometer', 'Middle pin', 'GP26'], ['Potentiometer', 'Right pin', '3V3'], ['Button', 'One side', 'GP14'], ['Button', 'Other side', 'GND'], ['LED', 'Long leg', 'GP15, through 100 Ω'], ['LED', 'Short leg', 'GND']],
    prints: 'Dimmer ready\nBrightness: 50 %', tryIt: 'Turn the knob, then hold the button for full brightness.',
    faq: [['Which Pico pins can read a knob?', 'GP26, GP27 and GP28. They are the three analog inputs on the header, ADC0 to ADC2.'],
      ['Why is the knob on 3V3 and not on VBUS?', 'The analog inputs measure up to 3.3 V. VBUS is 5 V from USB, which is too much for a Pico pin.']],
  },
];

// The pages for people who look for a simulator. Every claim here must match src/libs/compat.ts and the README.
// Each page has its own sections in its own order (see SECTION below). Never copy a sentence or a picture from one page to another.
const SIMULATORS = [
  {
    slug: 'esp32-simulator', title: 'Offline ESP32 simulator for Windows',
    about: 'Run compiled ESP32 firmware on your PC without a board. Offline ESP32 simulator with GPIO, PWM, I2C and TFT displays, and warnings for 3.3 V mistakes.',
    lead: 'Test your ESP32 firmware before you own the board. CircuitLabs emulates the chip and calculates the circuit around it, down to the 3.3 V limit of every GPIO.',
    img: '/img/sim/esp32-tft-display-ili9341.webp', pic: 'An ESP32 DevKit V1 drawing a gauge and a bar graph on a 2.8 inch ILI9341 TFT display', more: ['#limits', 'See what it checks'],
    sections: [
      ['steps', 'From main.cpp to a running ESP32', [['PlatformIO compiles it', 'Your code is built with the Arduino framework for the ESP32 DevKit V1, the board with 30 pins.'],
        ['QEMU starts it', 'Espressif, the maker of the chip, maintains this emulator. It boots the same firmware file a real board would get.'],
        ['The GPIOs meet your wires', 'analogRead() gets the voltage your circuit really puts on the pin, and digitalWrite() powers what is connected to it.']]],
      ['show', 'It knows the limits of an ESP32', { id: 'limits', img: 'esp32-20x4-lcd-level-shifter', alt: 'A 20x4 I2C LCD connected to an ESP32 through a level shifter', head: ['If you', 'The app'],
        rows: [['Put 5 V straight on a GPIO', 'burns out that pin and tells you why'], ['Draw too much from a pin', 'names the GPIO and the current'], ['Overload 3V3', 'shuts the regulator down at 1 A'], ['Overload USB', 'cuts the power, like a computer does'], ['Connect VIN backwards', 'tells you the supply is reversed']],
        text: 'This 5 V display gets its signals through a level shifter, so nothing above 3.3 V reaches the ESP32.' }],
      ['table', 'ESP32 libraries that work', { head: ['For', 'Libraries'], rows: [['Colour TFT, 2.8 inch', 'Adafruit ILI9341, with XPT2046_Touchscreen for touch'], ['LCD and OLED', 'LiquidCrystal_I2C, Adafruit SSD1306, Adafruit SH110X, U8g2'], ['RGB LEDs', 'FastLED, Adafruit NeoPixel'], ['Motors', 'ESP32Servo, AccelStepper'], ['Sensors', 'DHT sensor library, DallasTemperature, Adafruit BME280, MPU6050'], ['Data', 'ArduinoJson']],
        text: 'TFT_eSPI and LedControl do not work on the ESP32 here. Use Adafruit ILI9341 and U8g2 instead. The app marks the ones that do not work.' }],
      ['list', 'What is missing for now', ['Wi-Fi, Bluetooth and everything that needs them, such as MQTT', 'I2S sound', 'SD cards and RFID readers', 'The ESP32-S3, C3 and other versions']],
      ['parts', 'Wire a part to the ESP32', ['ili9341-tft', 'ssd1306-oled', 'lcd-1602-i2c', 'hc-sr04', 'dht11', 'pir-hc-sr501']],
      ['cards', 'ESP32 projects with code', [['esp32-distance-sensor', 'Read a 5 V sensor without hurting a GPIO.'], ['esp32-lcd', 'A level shifter between the board and its display.']]],
      ['faq'],
    ],
    faq: [['Is it an ESP32 emulator or a simulator?', 'Both. The ESP32 chip is emulated, so it runs the same compiled firmware as a real board. The circuit around it is simulated: every voltage and current is calculated.'],
      ['Can I test Wi-Fi projects?', 'Not yet. WiFi.begin() never connects, so test the sensors, displays and logic here and the network part on a real board.'],
      ['Can I paste in code from the Arduino IDE?', 'Yes. Put it in main.cpp, below the #include &lt;Arduino.h&gt; line. This is a normal C++ file, so a function has to be declared above the place where you use it.'],
      ['Does it need the internet?', 'Only to download the app, and the first time a project uses a new library. After that it builds and runs on your PC.']],
    end: ['Try your own firmware', 'Start from an ESP32 example and swap in your code. Working with 5 V boards instead? <a href="/arduino-simulator">See the Arduino Uno simulator</a>.'],
  },
  {
    slug: 'arduino-simulator', title: 'Free offline Arduino Uno simulator for Windows',
    about: 'A free Arduino simulator that works offline on Windows. Wire an Arduino Uno in 3D, run your own sketch on an emulated ATmega328P and measure every signal.',
    lead: 'An Arduino Uno you cannot break. Wire it up in 3D, run your own sketch and learn what each line of code does to the circuit. Free and without an account.',
    img: '/img/sim/arduino-uno-oled-display.webp', pic: 'An Arduino Uno drawing a smiley on a 0.96 inch OLED display', more: ['#sensors', 'What you can connect'],
    sections: [
      ['show', 'Try sensors before you buy them', { id: 'sensors', img: 'arduino-uno-sensors-joystick-breadboard', alt: 'A joystick, an infrared sensor and a light sensor on a breadboard, read by an Arduino Uno', head: ['Connect', 'Read or drive it with'],
        rows: [['Buttons, knobs and joysticks', 'digitalRead() and analogRead()'], ['HC-SR04 distance sensor', 'pulseIn() or NewPing'], ['DHT11, DHT22 and DS18B20', 'their usual libraries'], ['Keypad and IR remote', 'Keypad and IRremote'], ['Servo and stepper motors', 'Servo and Stepper'], ['LCD and OLED displays', 'LiquidCrystal_I2C and Adafruit SSD1306'], ['8x8 LED matrix, MAX7219', 'LedControl']],
        text: 'Every sensor has settings. Tilt the joystick, bring an object closer or turn down the light, and your sketch reacts.' }],
      ['steps', 'Close to the real chip', [['16 MHz, instruction by instruction', 'Your sketch is compiled for the ATmega328P and that program runs on the emulated chip. Timers and registers such as PORTB work too.'],
        ['2 KB of memory, like yours', 'An Uno has little RAM. After each build you see how much your sketch uses, so you notice before it runs out.'],
        ['40 mA and no more', 'That is the maximum for one pin. Forget the resistor of an LED and you find out here, not with a dead board.']]],
      ['list', 'Look inside while it runs', ['The serial monitor shows what Serial.print() sends', 'The logic analyzer draws the signals on the pins', 'The probe reads the voltage of any pin or wire']],
      ['parts', 'Pinouts and code for the Uno', ['hc-sr04', 'sg90-servo', 'relay-module-5v', 'soil-moisture-sensor', 'ws2812b', 'dht11']],
      ['cards', 'First Arduino projects', [['blink-led', 'Start here if this is your first circuit.'], ['ultrasonic-sensor', 'Your first sensor, with four wires.'], ['lcd-menu', 'For when you know the basics.']]],
      ['faq'],
    ],
    faq: [['Can I learn Arduino without buying a board?', 'Yes. The app has a short tutorial and ready-made Uno examples. Open one, run it, then change the code or the wiring and see what happens.'],
      ['Is this the same as the Arduino IDE?', 'No. The IDE writes code for a board you have. Here the board, the parts and the wires are simulated as well. A sketch from the IDE works after you paste it below #include &lt;Arduino.h&gt;.'],
      ['Can I simulate a Nano or a Mega?', 'Not yet. The Uno R3 is the only Arduino board for now. A Nano uses the same chip, so most of its sketches run on the Uno too.'],
      ['Does the 2.8 inch TFT work with an Uno?', 'Yes, with Adafruit ILI9341. Its signal pins are made for 3.3 V, so an Uno needs level shifting. SD cards and RFID readers do not work yet.']],
    end: ['Make the first LED blink', 'The tutorial takes you from an empty desk to a running sketch. Need a faster chip? <a href="/esp32-simulator">See the ESP32 simulator</a>.'],
  },
  {
    slug: 'raspberry-pi-pico-simulator', title: 'Raspberry Pi Pico simulator for Windows',
    about: 'Run MicroPython on a simulated Raspberry Pi Pico. Offline Pico simulator for Windows with the official firmware, ADC, PWM, NeoPixels and I2C displays.',
    lead: 'Real MicroPython on a Pico that lives on your PC. Save main.py, press Run and see the pins, LEDs and motors respond.',
    img: '/img/sim/raspberry-pi-pico-neopixel-matrix.webp', pic: 'A Raspberry Pi Pico showing a red heart on an 8x8 NeoPixel matrix', more: ['#modules', 'See the modules'],
    sections: [
      ['show', 'Python with nothing to compile', { img: 'micropython-code-editor-pico', alt: 'main.py open in the code editor, with the Raspberry Pi Pico and an LED matrix above it',
        points: [['The official firmware', 'MicroPython itself runs on an emulated RP2040, the chip of the Pico.'], ['Your files on its flash', 'main.py and the modules you put next to it are copied to the board.'], ['A prompt you can type in', 'Use the serial monitor to talk to the Pico while it runs.']] }],
      ['table', 'MicroPython modules you can use', { id: 'modules', head: ['Module', 'What it is good for'], rows: [['machine.Pin', 'Buttons with pull-ups, LEDs, relays and Pin.irq()'], ['machine.ADC', 'Knobs and light sensors on GP26, GP27 and GP28'], ['machine.PWM', 'Dimming, buzzers and servos'], ['machine.I2C and SoftI2C', 'LCDs, OLEDs and sensor boards'], ['machine.SPI', 'Shift registers, MAX7219 matrices and the 2.8 inch TFT'], ['neopixel', 'WS2812 and SK6812 LEDs'], ['dht, onewire and ds18x20', 'Temperature and humidity']],
        text: 'Need another module? Save its .py file next to main.py.' }],
      ['steps', 'What a Pico pin can take', [['12 mA for one pin', 'That is a lot less than an Arduino Uno gives. The app warns you when an LED or a buzzer asks for more.'],
        ['50 mA for all of them', 'A few LEDs can be too many together, even when each one is fine. The total is checked too.'],
        ['3.3 V, never 5 V', 'VBUS carries 5 V from USB. Use it to power parts, not as a signal.']]],
      ['list', 'What it cannot do yet', ['C and C++ programs', 'The second core, with _thread', 'The Pico W with its Wi-Fi, and the Pico 2', 'SD cards and RFID readers']],
      ['text', 'A first Pico project', 'Dim an LED with a knob and jump to full brightness with a button. <a href="/projects/pico-dimmer">The LED dimmer</a> uses the ADC, PWM and a pull-up in one short program.'],
      ['parts', 'Parts that suit a 3.3 V Pico', ['potentiometer', 'ssd1306-oled', 'ili9341-tft', 'dht11']],
      ['faq'],
    ],
    faq: [['Do I need Thonny?', 'No. The editor, the Run button and the serial monitor are in the app. Your main.py is a normal file, so you can open it in Thonny later and save it to a real Pico.'],
      ['Does it work without internet?', 'Yes. MicroPython comes with the app, so once it is installed a Pico project needs no internet at all.'],
      ['Which Pico is it?', 'The original Raspberry Pi Pico with the RP2040 chip, without wireless.'],
      ['Can I run CircuitPython?', 'No, only MicroPython. Many programs are easy to change: CircuitPython uses board and digitalio where MicroPython uses machine.']],
    end: ['Write your first main.py', 'Open the Pico example and change a number. Prefer C++? <a href="/arduino-simulator">See the Arduino Uno simulator</a>.'],
  },
  {
    slug: 'breadboard-simulator', title: '3D breadboard simulator for Windows',
    about: 'A free virtual breadboard for Windows. Plug resistors, LEDs, transistors and a 555 timer into real holes and see the voltage and current, with no code at all.',
    lead: 'A virtual breadboard for building circuits by hand. Bend the legs of a resistor into the holes, connect a battery and the current starts to flow. No code needed.',
    img: '/img/cine/breadboard-simulator-led-resistor-potentiometer.webp', pic: 'A red LED, a resistor and a knob plugged into a breadboard in the simulator', more: ['#timer', 'See a full circuit'],
    sections: [
      ['steps', 'How a breadboard is connected', [['Rows of five', 'Holes a to e in one numbered row are joined inside, and so are f to j. Two legs in the same row are connected.'],
        ['A gap in the middle', 'The two halves do not touch. A chip sits across the gap, so each of its legs gets a row of its own.'],
        ['Rails along the edges', 'The long red and blue lines carry plus and minus. The rails on the two sides are separate until you join them with a wire.']]],
      ['pair', 'A 555 timer blinks an LED by itself', { id: 'timer', pics: [['555-timer-breadboard-9v-battery', 'A 555 timer circuit on a breadboard, powered by a 9 V battery, with its LED lit', 'A battery, a 555 timer, three resistors, a capacitor and an LED.'], ['555-timer-breadboard-layout', 'The same 555 timer circuit from above, with every wire and hole visible', 'From above you can follow each wire from hole to hole.']],
        text: 'With 10 kΩ, 68 kΩ and 10 µF it blinks about once a second. Use a smaller capacitor and it blinks faster, as it would on your desk.' }],
      ['table', 'Parts for circuits without code', { head: ['To', 'Use'], rows: [['Limit or divide', 'Resistors and potentiometers'], ['Store and smooth', 'Ceramic and electrolytic capacitors'], ['Switch', 'Buttons, slide switches, transistors, MOSFETs and relays'], ['Steer the current', 'Diodes and Zener diodes'], ['Count and time', 'The NE555 and the 74HC595 shift register'], ['Power it', 'Batteries, a 5 V regulator or a breadboard power supply'], ['Measure it', 'The multimeter and the oscilloscope']],
        text: 'When it works, the app can list what to buy and show the build step by step.' }],
      ['parts', 'Good parts to start with', ['ne555-timer', 'potentiometer']],
      ['cards', 'Bigger builds on a breadboard', [['temperature-fan', 'A MOSFET, a diode and a motor with its own batteries.'], ['security-alarm', 'Three sensors and a transistor on one board.'], ['plant-watering', 'A relay that keeps two circuits apart.']]],
      ['faq'],
    ],
    faq: [['Can I build a circuit without an Arduino?', 'Yes. A battery, a resistor and an LED are enough. A circuit without a board works as soon as it is wired, without pressing Run.'],
      ['Why does nothing happen in my circuit?', 'Check the rows first: a wire one hole off is not connected. Then check that the LED is the right way round and that both rails you use have power.'],
      ['What happens if I leave out the resistor?', 'Too much current runs through the LED. The app warns you, and the LED can burn out. Reset it and add the resistor.'],
      ['How big is the breadboard?', 'It has 400 holes: 30 rows and two rails on each side. That is the only size for now.'],
      ['Is there a version for Mac or the browser?', 'No, only for Windows 10 and 11. The circuit is calculated on your own PC, so it also works offline.']],
    end: ['Start with a battery and an LED', 'The tutorial builds a first circuit with you. Want to add code later? <a href="/arduino-simulator">See the Arduino Uno simulator</a>.'],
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

const page = ({ url, title, about, image, ld, body, marks = 'Arduino, ESP32 and Raspberry Pi' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} - CircuitLabs</title>
<meta name="description" content="${esc(about)}">
<meta name="theme-color" content="#0c0e11">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="CircuitLabs"><meta property="og:url" content="${SITE}${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${SITE}${image}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}${image}">
<link rel="icon" href="/brand/app-icon-256.png" type="image/png" sizes="256x256">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<link rel="stylesheet" href="/styles.css?v=${stamp('styles.css')}"><link rel="stylesheet" href="/projects.css?v=${stamp('projects.css')}">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="pj">
<canvas id="traces" aria-hidden="true"></canvas>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <a class="logo" href="/" aria-label="CircuitLabs, main page"><img src="/brand/logo-mark.svg" alt="CircuitLabs logo" width="26" height="26"><span><b>Circuit</b>Labs</span></a>
  <nav aria-label="Page"><a class="nav-link" href="/#app">The app</a><a class="nav-link" href="/projects/">Projects</a><a class="nav-link" href="/blog">Blog</a><a class="nav-link" href="/parts/">Parts</a><a class="nav-link" href="/pricing">Pricing</a><a class="nav-link" href="/#questions">Q&amp;A</a></nav>
  <div class="nav-go"><a class="btn small ghost" href="https://app.circuitlabs.ca"><span>CircuitLabs&nbsp;</span>Web</a><a class="btn small" href="/download">Download</a></div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer><div class="wrap">
  <span class="logo"><img src="/brand/logo-mark.svg" alt="CircuitLabs logo" width="22" height="22"><span><b>Circuit</b>Labs</span></span>
  <nav aria-label="Footer"><a href="/projects/">Projects</a><a href="/parts/">Parts</a><a href="/pricing">Pricing</a><a href="/blog">Blog</a><a href="/esp32-simulator">ESP32 simulator</a><a href="/arduino-simulator">Arduino simulator</a><a href="/raspberry-pi-pico-simulator">Pico simulator</a><a href="/breadboard-simulator">Breadboard simulator</a><a href="/alternatives">Compare simulators</a><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a><a href="mailto:${MAIL}">${MAIL}</a><a class="tel" href="tel:+12898594812">(289) 859-4812</a></nav>
  <p>${marks} are trademarks of their owners. CircuitLabs is not affiliated with them. Pictures on this page are renders from the app.<br>&copy; ${new Date().getFullYear()} CircuitLabs. All rights reserved.</p>
</div></footer>
<script src="/traces.js?v=${stamp('traces.js')}" defer></script>
<script src="/projects.js?v=${stamp('projects.js')}" defer></script>
<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a75f0e126a4a4bbbbdfa5f929f756bb4"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
const card = (p, says = p.lead) => `<a class="pj-card" href="/projects/${p.slug}"><div class="ph"><img src="/img/projects/${p.pics}.webp" alt="${esc(p.pic)}" width="1920" height="1080" loading="lazy"></div><b>${esc(p.name)}</b>${says ? `<span>${esc(says)}</span>` : ''}</a>`;
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
// the questions on a page, once for people and once for search engines and AI tools: always the same words
const questions = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: text(q), acceptedAnswer: { '@type': 'Answer', text: text(a) } })) });
const faqSection = (faq) => `<section class="pj-faq"><h2>Questions</h2>
<div>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div></section>`;
const ORG = { '@type': 'Organization', name: 'CircuitLabs', url: SITE + '/', email: MAIL };

// a part's picture and name; it is a link when the part has a page
const tile = (q) => { const g = guideOf.get(q.id), inside = `<img src="/img/parts/${q.file}" alt="3D model of ${esc(q.name)}" width="420" height="420" loading="lazy"><span>${esc(q.name)}</span>`; return `<li>${g ? `<a href="/parts/${g.slug}">${inside}</a>` : inside}</li>`; };
const guideTile = (slug) => { const g = GUIDES.find((x) => x.slug === slug); return tile({ id: g.ids[0], file: partList.get(g.ids[0]).file, name: g.name }); };

// the next ones for the same board, then the other boards, so every project is linked from a few others
const next = (p) => { const i = PROJECTS.indexOf(p), after = [...PROJECTS.slice(i + 1), ...PROJECTS.slice(0, i)]; return [...after.filter((q) => q.board === p.board), ...after.filter((q) => q.board !== p.board)].slice(0, 3); };
fs.mkdirSync(out, { recursive: true });
for (const p of PROJECTS) {
  const dir = path.join(root, 'firmware', p.example), file = p.board === 'pico' ? 'main.py' : 'main.cpp', code = fs.readFileSync(path.join(dir, ...(p.board === 'pico' ? [] : ['src']), file), 'utf8').replace(/\r\n/g, '\n').trimEnd();
  const { circuit, title: menuName } = JSON.parse(fs.readFileSync(path.join(dir, 'circuit.json'), 'utf8'));
  const parts = circuit.parts.map((q) => { const l = partList.get(q.spec); if (!l) throw new Error(`no picture for ${q.spec}`); return { id: q.spec, file: l.file, name: p.ohms?.[q.label] ?? p.names[q.spec] ?? l.name }; });
  // the page names the example the way the app's Examples menu does
  const inApp = menuName.split(' · ')[1], url = `/projects/${p.slug}`, img = `/img/projects/${p.pics}.webp`;
  const lib = (fs.readFileSync(path.join(dir, 'platformio.ini'), 'utf8').match(/lib_deps\s*=\s*([\s\S]*)/)?.[1] ?? '').match(/\/\s*([\w ]+?)\s*@/)?.[1];
  let last = '';
  const rows = p.wiring.map(([part, pin, to]) => { const first = part !== last; last = part; return `<tr${first ? ' class="first"' : ''}><th scope="row">${first ? esc(part) : `<span class="again">${esc(part)}</span>`}</th><td>${esc(pin)}</td><td>${esc(to)}</td></tr>`; }).join('\n');
  fs.writeFileSync(path.join(out, p.slug + '.html'), page({
    url, title: p.title, about: p.about, image: img,
    ld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'TechArticle', headline: p.title, description: p.about, image: [SITE + img, `${SITE}/img/projects/${p.pics}-wiring.webp`], url: SITE + url, author: ORG, publisher: ORG },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Projects', item: SITE + '/projects/' }, { '@type': 'ListItem', position: 2, name: p.name, item: SITE + url }] }, ...(p.faq ? [questions(p.faq)] : [])] },
    body: `<div class="pj-top">
  <div><p class="crumb"><a href="/projects/">Projects</a></p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.lead)}</p>
    <div class="actions"><a class="btn" href="/download">Try it in CircuitLabs</a><a class="btn ghost" href="#code">See the code</a></div></div>
  <div class="pj-hero ph"><img src="${img}" alt="${esc(p.pic)}" width="1920" height="1080" fetchpriority="high"></div>
</div>

<section><h2>How it works</h2>
<div class="pj-how">${p.how.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div></section>

<section><h2>Parts</h2>
<ul class="pj-parts">${parts.map(tile).join('')}</ul></section>

<section><h2>Wiring</h2>
<div class="pj-wire"><div class="ph"><img src="/img/projects/${p.pics}-wiring.webp" alt="Wiring: ${esc(p.title)}" width="1920" height="1080" loading="lazy"></div>
<table><thead><tr><th scope="col">Part</th><th scope="col">Pin</th><th scope="col">Connect to</th></tr></thead><tbody>
${rows}
</tbody></table></div></section>

<section id="code"><h2>Code</h2>
<div class="pj-code"><div class="pj-bar"><span>${file}</span>${lib ? `<span class="lib">Library: ${esc(lib)}</span>` : ''}<button type="button" id="copy">Copy</button></div>
<pre id="src" tabindex="0"><code>${(p.board === 'pico' ? colourPy : colour)(code)}</code></pre><button type="button" class="more-code" id="more" hidden>Show all the code</button></div>
<p class="pj-prints">${p.where ?? 'In the serial monitor'}:</p><pre class="pj-serial"><code>${esc(p.prints)}</code></pre></section>
${p.short ? `
<section><h2>${esc(p.short[0])}</h2>
<p class="pj-prints">${esc(p.short[1])}</p>
<div class="pj-code"><pre tabindex="0"><code>${colour(p.short[2])}</code></pre></div></section>
` : ''}${p.faq ? `
${faqSection(p.faq)}
` : ''}
<section class="pj-try"><div><h2>Try it yourself</h2><p>${esc(p.tryIt)} In the app it is under <b>Examples</b>: <b>${esc(inApp)}</b>.</p><p class="pj-more">More about the ${{ esp32: '<a href="/esp32-simulator">ESP32 simulator</a>', pico: '<a href="/raspberry-pi-pico-simulator">Raspberry Pi Pico simulator</a>' }[p.board] ?? '<a href="/arduino-simulator">Arduino Uno simulator</a>'}</p></div><a class="btn" href="/download">Download the free beta</a></section>

<section><h2>More projects</h2>
<div class="pj-cards three">${next(p).map((q) => card(q, '')).join('\n')}</div></section>`,
  }));
}
fs.writeFileSync(path.join(out, 'index.html'), page({
  url: '/projects/', title: 'Arduino, ESP32 and Pico projects to build and simulate', about: 'Arduino Uno, ESP32 and Raspberry Pi Pico projects with wiring, clean code and pictures. Build them in the free CircuitLabs simulator before you buy the parts.', image: `/img/projects/${PROJECTS.find((p) => p.slug === 'lcd-menu').pics}.webp`,
  ld: { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE}/projects/${p.slug}` })) },
  body: `<div class="pj-list"><h1>Projects</h1><p class="lead">Complete circuits with wiring and code, ready to run.</p></div>
${[['Arduino Uno projects', undefined, 'arduino-uno-r3', 'C++'], ['ESP32 projects', 'esp32', 'esp32-devkit-v1', 'C++'], ['Raspberry Pi Pico projects', 'pico', 'raspberry-pi-pico', 'Python']].map(([h, b, pic, lang]) => { const l = PROJECTS.filter((p) => p.board === b); return `<section class="pj-board" id="${b ?? 'arduino'}"><header><img src="/img/motion/${pic}-3d-model.webp" alt="" width="1200" height="900" loading="lazy"><h2>${h}</h2><p>${l.length} project${l.length > 1 ? 's' : ''} in ${lang}</p></header>
<div class="pj-cards">${l.map((p) => card(p)).join('\n')}</div></section>`; }).join('\n')}`,
}));
// the building blocks of a simulator page
const rowsOf = (head, rows) => `<table>${head ? `<thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;
const simPic = (f, alt) => `<div class="ph"><img src="/img/sim/${f}.webp" alt="${esc(alt)}" width="1920" height="1080" loading="lazy"></div>`;
const SECTION = {
  steps: (h, items) => `<section><h2>${esc(h)}</h2>\n<div class="pj-how">${items.map(([b, x]) => `<div><h3>${esc(b)}</h3><p>${esc(x)}</p></div>`).join('')}</div></section>`,
  show: (h, o) => `<section${o.id ? ` id="${o.id}"` : ''}><h2>${esc(h)}</h2>\n<div class="pj-show">${simPic(o.img, o.alt)}<div>${o.rows ? rowsOf(o.head, o.rows) : o.points.map(([b, x]) => `<h3>${esc(b)}</h3><p>${esc(x)}</p>`).join('')}${o.text ? `<p class="pj-note">${esc(o.text)}</p>` : ''}</div></div></section>`,
  pair: (h, o) => `<section id="${o.id}"><h2>${esc(h)}</h2>\n<div class="pj-cards">${o.pics.map(([f, alt, x]) => `<div class="pj-card pj-view">${simPic(f, alt)}<span>${esc(x)}</span></div>`).join('')}</div><p class="pj-libs">${esc(o.text)}</p></section>`,
  table: (h, o) => `<section class="pj-table"${o.id ? ` id="${o.id}"` : ''}><h2>${esc(h)}</h2>\n${rowsOf(o.head, o.rows)}<p class="pj-libs">${esc(o.text)}</p></section>`,
  list: (h, items) => `<section class="pj-plain"><h2>${esc(h)}</h2>\n<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`,
  text: (h, html) => `<section class="pj-plain"><h2>${esc(h)}</h2>\n<p>${html}</p></section>`,
  parts: (h, slugs) => `<section><h2>${esc(h)}</h2>\n<ul class="pj-parts">${slugs.map(guideTile).join('')}</ul><p class="pj-libs"><a href="/parts/">See all parts</a></p></section>`,
  cards: (h, items) => `<section><h2>${esc(h)}</h2>\n<div class="pj-cards ${items.length > 2 ? 'three' : ''}">${items.map(([k, says]) => card(PROJECTS.find((p) => p.slug === k), says)).join('\n')}</div><p class="pj-libs"><a href="/projects/">See all projects</a></p></section>`,
};
for (const s of SIMULATORS) {
  const url = '/' + s.slug;
  fs.writeFileSync(path.join(__dirname, s.slug + '.html'), page({
    url, title: s.title, about: s.about, image: s.img,
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name: s.title, description: s.about, url: SITE + url, image: SITE + s.img, isPartOf: { '@id': SITE + '/#site' }, about: { '@id': SITE + '/#app' }, publisher: ORG }, questions(s.faq)] },
    body: `<div class="pj-top">
  <div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.lead)}</p>
    <div class="actions"><a class="btn" href="/download">Download the beta</a><a class="btn ghost" href="${s.more[0]}">${esc(s.more[1])}</a></div><p class="fine">Free beta. Windows 10 and 11, 64-bit.</p></div>
  <div class="pj-hero ph"><img src="${s.img}" alt="${esc(s.pic)}" width="1920" height="1080" fetchpriority="high"></div>
</div>

${s.sections.map(([kind, h, data]) => (kind === 'faq' ? faqSection(s.faq) : SECTION[kind](h, data))).join('\n\n')}

<section class="pj-try"><div><h2>${esc(s.end[0])}</h2><p>${s.end[1]}</p></div><a class="btn" href="/download">Download the free beta</a></section>`,
  }));
}
// the part pages
const crumbs = (...at) => ({ '@type': 'BreadcrumbList', itemListElement: at.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) }), BLOG_PAGES = [];
{
  const dir = path.join(__dirname, 'parts'), all = [...partList.values()]; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  for (const g of GUIDES) for (const id of g.ids) if (!partList.has(id)) throw new Error(`parts.cjs: ${id} is not a part`);
  for (const g of GUIDES) {
    const url = '/parts/' + g.slug, shots = g.ids.slice(0, 4).map((id) => partList.get(id)), img = g.pic?.[0] ?? '/img/parts/' + shots[0].file, near = g.projects.map((s) => { const p = PROJECTS.find((q) => q.slug === s); if (!p) throw new Error('no project ' + s); return p; });
    fs.writeFileSync(path.join(dir, g.slug + '.html'), page({
      url, title: g.title, about: g.about, image: img,
      ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'TechArticle', headline: g.title, description: g.about, image: SITE + img, url: SITE + url, author: ORG, publisher: ORG }, crumbs(['Parts', '/parts/'], [g.name, url])] },
      body: `<div class="pj-top">
  <div><p class="crumb"><a href="/parts/">Parts</a></p><h1>${esc(g.name)}</h1><p class="lead">${esc(g.lead)}</p>
    <div class="actions"><a class="btn" href="/download">Try it in CircuitLabs</a><a class="btn ghost" href="#wiring">See the wiring</a></div></div>
  ${g.pic ? `<div class="pj-hero ph"><img src="${img}" alt="${esc(g.pic[1])}" width="1920" height="1080" fetchpriority="high"></div>` : `<ul class="pj-parts pj-shots">${shots.map((p) => `<li><img src="/img/parts/${p.file}" alt="3D model of ${esc(p.name)}" width="420" height="420"><span>${esc(p.name)}</span></li>`).join('')}</ul>`}
</div>

<section class="pj-two"><div><h2>At a glance</h2>
${rowsOf(null, g.facts)}</div><div><h2>Boards</h2>
${rowsOf(null, g.boards)}</div></section>

<section id="wiring"><h2>${g.code ? 'Pinout and wiring' : 'Pinout and circuit'}</h2>
<div class="pj-pins"><table><thead><tr><th scope="col">Pin</th>${g.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.wiring.map(([pin, ...to]) => `<tr><th scope="row">${esc(pin)}</th>${to.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
${g.code ? `
<section id="code"><h2>Code for the ${g.code.board === 'esp32' ? 'ESP32' : 'Arduino Uno'}</h2>
<div class="pj-code"><div class="pj-bar"><span>main.cpp</span>${g.code.lib ? `<span class="lib">Library: ${esc(g.code.lib)}</span>` : ''}<button type="button" id="copy">Copy</button></div>
<pre id="src" tabindex="0"><code>${colour(g.code.text)}</code></pre><button type="button" class="more-code" id="more" hidden>Show all the code</button></div></section>
` : ''}
<section class="pj-plain"><h2>In the simulator</h2>
<p>${esc(g.app)}</p></section>

${faqSection(g.faq)}
${near.length ? `
<section><h2>${near.length > 1 ? 'Projects' : 'A project'} to try next</h2>
<div class="pj-cards ${near.length > 2 ? 'three' : ''}">${near.map((p) => card(p)).join('\n')}</div></section>
` : ''}
<section class="pj-try"><div><h2>Build it before you buy it</h2><p>CircuitLabs is a free 3D circuit simulator for Windows. It runs your code and works offline.</p>${g.also ? `<p class="pj-more">More about the <a href="${g.also[0]}">${esc(g.also[1])}</a></p>` : ''}</div><a class="btn" href="/download">Download the free beta</a></section>`,
    }));
  }
  const kinds = [...new Set(all.map((p) => p.category))], anchor = (k) => k.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  fs.writeFileSync(path.join(dir, 'index.html'), page({
    url: '/parts/', title: 'Parts list: sensors, displays, motors and chips', about: `All ${all.length} parts in the free CircuitLabs simulator, from the HC-SR04 and SSD1306 to servos and the 555 timer. With pinouts, wiring and code for the popular ones.`, image: '/img/circuitlabs-3d-circuit-simulator.jpg',
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'ItemList', name: 'Parts with wiring and code', itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.name, url: `${SITE}/parts/${g.slug}` })) }, crumbs(['Parts', '/parts/'])] },
    body: `<div class="pj-list pj-find"><div><h1>Parts</h1><p class="lead">${all.length} parts, all free.</p></div><label class="find" hidden><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg><input type="search" id="find" placeholder="Search parts" aria-label="Search parts" autocomplete="off"></label></div>
<nav class="jump" aria-label="Kinds of parts"><a href="#guides">Guides</a>${kinds.map((k) => `<a href="#${anchor(k)}">${esc(k)}</a>`).join('')}</nav>
<p class="lead" id="none" hidden>No part with that name.</p>
<section class="pj-kind" id="guides"><h2>Guides with wiring and code</h2>
<ul class="pj-parts">${GUIDES.map((g) => guideTile(g.slug)).join('')}</ul></section>
${kinds.map((k) => `<section class="pj-kind" id="${anchor(k)}"><h2>${esc(k)}</h2>
<ul class="pj-parts">${all.filter((p) => p.category === k).map(tile).join('')}</ul></section>`).join('\n')}`,
  }));
}
// other simulators, honestly. Say nothing about them that the question on the main page doesn't say, unless it was checked
{
  const url = '/alternatives', title = 'Offline Wokwi and Tinkercad alternative for Windows', about = 'CircuitLabs is a free Windows app for simulating Arduino, ESP32 and Pico circuits offline. See when to use it, and when Wokwi or Tinkercad suits you better.', img = '/img/circuitlabs-3d-circuit-simulator.jpg';
  const faq = [['Can I use my sketch from Wokwi or Tinkercad?', 'Your Arduino code, yes. Paste it into main.cpp, below the #include &lt;Arduino.h&gt; line. The wiring does not come along, so you build that again on the 3D bench.'], ['Is CircuitLabs free?', 'Yes. The app is free and needs no account. The plan is that it stays free after the beta, with <a href="/pricing">small optional extras</a>.'], ['Does it work without internet?', 'Yes. You need it to download the app, and the first time a project uses a new library.']];
  fs.writeFileSync(path.join(__dirname, 'alternatives.html'), page({
    url, title, about, image: img, marks: 'Arduino, ESP32, Raspberry Pi, Wokwi and Tinkercad',
    ld: { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: about, url: SITE + url, image: SITE + img, isPartOf: { '@id': SITE + '/#site' }, about: { '@id': SITE + '/#app' }, publisher: ORG },
    body: `<div class="pj-top">
  <div><h1>An offline alternative to Wokwi and Tinkercad</h1><p class="lead">Those two are mainly used in a web browser. CircuitLabs is an app for Windows that keeps working without internet. Here is when each one makes sense.</p>
    <div class="actions"><a class="btn" href="/download">Download the beta</a><a class="btn ghost" href="#choose">Which one to use</a></div><p class="fine">Free beta. Windows 10 and 11, 64-bit.</p></div>
  <div class="pj-hero ph"><img src="/img/app/arduino-circuit-simulator-3d-view.webp" alt="An Arduino circuit on the 3D bench in CircuitLabs" width="1920" height="1080" fetchpriority="high"></div>
</div>

${SECTION.table('Which one to use', { id: 'choose', head: ['You want', 'Use'], rows: [['To work without internet', 'CircuitLabs'], ['A 3D bench where you plug parts into real holes', 'CircuitLabs'], ['The voltage and current of every part', 'CircuitLabs'], ['To simulate Wi-Fi', 'Wokwi'], ['A board other than the Uno, ESP32 DevKit V1 or Pico', 'Wokwi'], ['A Mac or Linux', 'Wokwi, or CircuitLabs Web in a browser'], ['Nothing to install', 'Wokwi, Tinkercad or CircuitLabs Web']], text: 'You can also use both: test the wiring and the currents here, and the Wi-Fi part there.' })}

${SECTION.steps('What you get here', [['Parts that can burn out', 'Forget a resistor or put 5 V on a 3.3 V pin and the app tells you what went wrong. Nothing real breaks.'], ['Your own code', 'C++ for the Arduino Uno and ESP32, MicroPython for the Raspberry Pi Pico. It runs on an emulated chip.'], ['Your files stay with you', 'The app saves projects on your PC and needs no account.']])}

${SECTION.list('What CircuitLabs cannot do yet', ['Wi-Fi, Bluetooth and anything that needs them', 'Boards other than the three above', 'An app for Mac, Linux or phones', 'SD cards and RFID readers'])}

${faqSection(faq)}

<section class="pj-try"><div><h2>See if it fits you</h2><p>Look at the <a href="/parts/">parts</a> and the <a href="/projects/">projects</a> first, or start with the <a href="/esp32-simulator">ESP32</a>, <a href="/arduino-simulator">Arduino</a> or <a href="/raspberry-pi-pico-simulator">Pico</a> page.</p></div><a class="btn" href="/download">Download the free beta</a></section>`,
  }));
}
// the blog: the posts are written in the private hub and kept by our server. blog.js loads the newest; the copy here is for search engines
{
  const m = { exports: {} }; new Function('module', fs.readFileSync(path.join(__dirname, 'blog.js'), 'utf8'))(m);
  const BLOG = m.exports, posts = JSON.parse(fs.readFileSync(path.join(root, 'server', 'downloads', 'blog-posts.json'), 'utf8')), from = /COUNTER = '(https:[^']+)'/.exec(fs.readFileSync(path.join(root, 'src', 'legal', 'common.ts'), 'utf8'))[1] + '/blog';
  const own = posts.map((p) => p.slug).filter((s) => /^[a-z0-9-]+$/.test(s)), dir = path.join(__dirname, 'blog'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const js = (html) => html.replace('</body>', `<script src="/blog.js?v=${stamp('blog.js')}" defer onerror="document.getElementById('posts').classList.add('ready')"></script>\n</body>`);
  const ldOf = (p) => ({ '@type': 'BlogPosting', headline: p.title, datePublished: new Date(p.at).toISOString(), dateModified: new Date(p.edited).toISOString(), url: `${SITE}/blog/${p.slug}`, author: ORG, publisher: ORG });
  // the start of the post without its marks and addresses, for search results
  const start = (t) => { const s = t.replace(/`{3}[\s\S]*?`{3}/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, '').replace(/[*`#]/g, '').replace(/\s+/g, ' ').trim(); return s.length > 155 ? s.slice(0, 152).replace(/\s+\S*$/, '') + '...' : s; };
  for (const p of posts.filter((x) => own.includes(x.slug))) fs.writeFileSync(path.join(dir, p.slug + '.html'), js(page({
    url: '/blog/' + p.slug, title: p.title, about: start(p.text) || p.title, image: '/img/circuitlabs-3d-circuit-simulator.jpg',
    ld: { '@context': 'https://schema.org', '@graph': [{ ...ldOf(p), description: start(p.text), image: SITE + '/img/circuitlabs-3d-circuit-simulator.jpg' }, crumbs(['Blog', '/blog'], [p.title, '/blog/' + p.slug])] },
    body: `<div class="blog"><p class="crumb"><a href="/blog">Blog</a></p>
<div id="posts" class="ready" data-one="${p.slug}" data-from="${from}" data-stamp="${BLOG.stamp([p])}">${BLOG.list([p], from, own, true)}</div><p><a href="/blog">All posts</a></p></div>`,
  })));
  fs.writeFileSync(path.join(__dirname, 'blog.html'), js(page({
    url: '/blog', title: 'Blog: updates and devlogs', about: 'News about CircuitLabs, the free 3D circuit simulator for Windows: new versions, devlogs and notes on what comes next.', image: '/img/circuitlabs-3d-circuit-simulator.jpg',
    ld: { '@context': 'https://schema.org', '@type': 'Blog', name: 'CircuitLabs blog', url: SITE + '/blog', publisher: ORG, blogPost: posts.slice(0, 20).map(ldOf) },
    body: `<div class="blog"><div class="pj-list"><h1>Blog</h1><p class="lead">New versions, devlogs and notes on what comes next.</p></div>
<script>document.documentElement.classList.add('js'); setTimeout(() => document.getElementById('posts').classList.add('ready'), 4000)</script>
<div id="posts" data-from="${from}" data-stamp="${BLOG.stamp(posts)}" data-pages="${own.join(' ')}">${BLOG.list(posts, from, own)}</div><div class="ghosts" aria-hidden="true">${'<div class="post"><div class="post-by"><i></i><div><i></i><i></i></div></div><i></i><i></i><i></i><i></i><i></i></div>'.repeat(2)}</div><button type="button" class="btn ghost" id="older" hidden>Older posts</button></div>`,
  })));
  fs.copyFileSync(path.join(__dirname, 'blog.html'), path.join(dir, 'index.html')); // /blog/ shows the blog too; its canonical address stays /blog
  BLOG_PAGES.push(...own.map((s) => ['/blog/' + s, `blog/${s}.html`]));
}
fs.writeFileSync(path.join(__dirname, '404.html'), page({
  url: '/404', title: 'Page not found', about: 'This page does not exist.', image: '/img/circuitlabs-3d-circuit-simulator.jpg', ld: ORG,
  body: '<div class="pj-list"><h1>This page does not exist</h1><p class="lead">The link may be old or mistyped.</p><div class="actions" style="margin:28px 0 80px"><a class="btn" href="/">Go to the main page</a><a class="btn ghost" href="/projects/">See the projects</a></div></div>',
}).replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">').replace(/<meta property="og:[\s\S]*?<meta name="twitter:image"[^>]*>\n/, '').replace(/<script type="application\/ld\+json">.*?<\/script>\n/, ''));

// tools/page-dates.json remembers what every page said and since when; a page keeps its date until its own words, links or pictures change
const DATES = path.join(root, 'tools', 'page-dates.json'), dates = fs.existsSync(DATES) ? JSON.parse(fs.readFileSync(DATES, 'utf8')) : {}, today = new Date().toLocaleDateString('en-CA');
const PAGES = [['/', 'index.html'], ['/download', 'download.html'], ['/pricing', 'pricing.html'], ...SIMULATORS.map((s) => ['/' + s.slug, s.slug + '.html']), ['/alternatives', 'alternatives.html'], ['/blog', 'blog.html'], ...BLOG_PAGES, ['/projects/', 'projects/index.html'], ...PROJECTS.map((p) => ['/projects/' + p.slug, 'projects/' + p.slug + '.html']), ['/parts/', 'parts/index.html'], ...GUIDES.map((g) => ['/parts/' + g.slug, 'parts/' + g.slug + '.html']), ['/terms.html', 'terms.html'], ['/privacy.html', 'privacy.html']];
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${PAGES.map(([url, file]) => {
  const html = fs.readFileSync(path.join(__dirname, file), 'utf8'), says = (html.match(/<title>[^<]*|<meta name="description"[^>]*/g) ?? []).join() + (html.match(/<main[\s\S]*<\/main>/) ?? [''])[0].replace(/\?v=\w+/g, '');
  const hash = require('crypto').createHash('sha256').update(says).digest('hex').slice(0, 16), old = dates[url];
  const pics = [...new Set([...(html.match(/<main[\s\S]*<\/main>/) ?? [''])[0].replace(/<a class="pj-card"[\s\S]*?<\/a>/g, '').matchAll(/<img[^>]* src="\/?(img\/(?!parts\/)[^"]+)"/g)].map((m) => m[1]))];
  if (!old || old.hash !== hash) dates[url] = { hash, since: today };
  return `  <url><loc>${SITE}${url}</loc>${dates[url].since ? `<lastmod>${dates[url].since}</lastmod>` : ''}${pics.map((i) => `<image:image><image:loc>${SITE}/${i}</image:loc></image:image>`).join('')}</url>`;
}).join('\n')}\n</urlset>\n`);
fs.writeFileSync(DATES, JSON.stringify(dates, null, 1) + '\n');
// a short guide to the site for AI tools
fs.writeFileSync(path.join(__dirname, 'llms.txt'), `# CircuitLabs

> A free, offline 3D circuit simulator for Windows 10 and 11. It runs your own Arduino Uno and ESP32 code (C++) and Raspberry Pi Pico code (MicroPython) on emulated chips, and calculates the voltage and current of every part. Public beta, no account.

Not simulated yet: Wi-Fi, Bluetooth, SD cards, RFID readers, and boards other than the ESP32 DevKit V1, Arduino Uno R3 and Raspberry Pi Pico. The app is for Windows; CircuitLabs Web (https://app.circuitlabs.ca) is a new version that runs in a browser, with a Google sign-in. The simulator is free; a course of 382 lessons is an optional paid extra. CircuitLabs is not related to CircuitLab.

## Start
- [Download](${SITE}/download)
- [Pricing](${SITE}/pricing)
${SIMULATORS.map((s) => `- [${s.title}](${SITE}/${s.slug})`).join('\n')}
- [Compared with Wokwi and Tinkercad](${SITE}/alternatives)

## Projects with wiring and code
${PROJECTS.map((p) => `- [${p.title}](${SITE}/projects/${p.slug})`).join('\n')}

## Parts with pinout, wiring and code
- [All parts](${SITE}/parts/)
${GUIDES.map((g) => `- [${g.name}](${SITE}/parts/${g.slug})`).join('\n')}
`);
// every page counts its visits; build.cjs makes visit.js
for (const d of ['', 'projects', 'parts', 'blog']) for (const n of fs.readdirSync(path.join(__dirname, d)).filter((x) => x.endsWith('.html'))) {
  const at = path.join(__dirname, d, n), html = fs.readFileSync(at, 'utf8').replace(/<script src="\/visit\.js[^>]*><\/script>/g, '');
  if (!html.includes('</body>')) throw new Error(n + ' has no </body>');
  fs.writeFileSync(at, html.replace('</body>', () => `<script src="/visit.js?v=${stamp('visit.js')}"${n === '404.html' ? ' data-page="/404"' : ''} defer></script></body>`));
}
console.log(`project pages ready: ${PROJECTS.length}, part pages: ${GUIDES.length}, simulator pages: ${SIMULATORS.length}, blog posts: ${BLOG_PAGES.length}`);

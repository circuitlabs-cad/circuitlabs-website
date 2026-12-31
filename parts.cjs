// The words of the part pages (/parts/<slug>). projects.cjs makes the pages. Names and pictures come from img/parts/list.json.
// Every number here must match the part's own file in library/bundles/<id>/part.json, and what runs must match src/libs/compat.ts.
// Not every part needs a page: only give it one when there is something useful to say about it.
//   id/ids   the parts in the app this page is about          pic    a big picture (/img/...) and what is on it; without it the part's own picture
//   wiring   [pin on the part, one column per head]           code   { lib, text }, compiled before it goes online
//   projects the project pages that use it                    boards [board, how it works there]
module.exports = [
  {
    slug: 'hc-sr04', ids: ['hc-sr04'], name: 'HC-SR04 ultrasonic sensor', title: 'HC-SR04 ultrasonic sensor: pinout, wiring and code',
    about: 'HC-SR04 pinout, wiring for Arduino Uno and ESP32, and a short sketch that prints centimetres. Test it in a free simulator before you build it.',
    lead: 'Measures distance with sound, from 2 to 400 cm. It sends a click you cannot hear and times the echo.',
    pic: ['/img/projects/arduino-ultrasonic-sensor-hc-sr04.webp', 'An HC-SR04 on a breadboard, wired to an Arduino Uno'],
    facts: [['Range', '2 to 400 cm'], ['Supply', '5 V'], ['Trigger', '10 µs pulse on TRIG'], ['Distance', 'Echo time in µs ÷ 58 = cm']],
    boards: [['Arduino Uno', 'Straight to the pins.'], ['ESP32', 'ECHO gives 5 V, so it needs two resistors before the GPIO.']],
    head: ['Arduino Uno', 'ESP32'], wiring: [['VCC', '5V', 'VIN'], ['TRIG', 'D9', 'GPIO5'], ['ECHO', 'D10', 'GPIO18, through 1 kΩ, with 2 kΩ from GPIO18 to GND'], ['GND', 'GND', 'GND']],
    code: { board: 'uno', text: `#include <Arduino.h>

const int TRIG = 9;
const int ECHO = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  unsigned long echo = pulseIn(ECHO, HIGH, 30000);
  if (echo == 0) Serial.println("nothing in range");
  else Serial.println(echo / 58.0);  // centimetres
  delay(100);
}` },
    app: 'Drag the distance slider and the echo gets longer or shorter. You can also set the air temperature, add measurement noise, or take the object away to see how your code handles no echo.',
    faq: [['Why does my HC-SR04 always print 0?', 'pulseIn() gave up waiting. Check that TRIG and ECHO are not swapped and that the sensor gets 5 V.'], ['Which library does it need?', 'None. pulseIn() is enough. NewPing works too.']],
    projects: ['ultrasonic-sensor', 'esp32-distance-sensor'],
  },
  {
    slug: 'ili9341-tft', ids: ['tft-ili9341-28'], name: 'ILI9341 2.8 inch TFT', title: 'ILI9341 2.8 inch TFT with an ESP32: wiring and code',
    about: 'Wire a 2.8 inch ILI9341 TFT display to an ESP32, with a pin table and a first sketch in Adafruit ILI9341. Runs in a free offline simulator.',
    lead: 'A 240 x 320 colour screen on SPI, with a touch panel. This is the red 14-pin board marked "2.8 TFT SPI 240X320 V1.2".',
    pic: ['/img/sim/esp32-tft-display-ili9341.webp', 'An ESP32 drawing a gauge and a bar graph on a 2.8 inch ILI9341 display'],
    facts: [['Size', '240 x 320 pixels'], ['Supply', '5 V on VCC, about 62 mA'], ['Signals', '3.3 V only'], ['Touch', 'Resistive, XPT2046']],
    boards: [['ESP32', 'Straight to the pins.'], ['Raspberry Pi Pico', 'Straight to the pins, with machine.SPI.'], ['Arduino Uno', 'Its 5 V signals need level shifting first.']],
    head: ['ESP32'], wiring: [['VCC', 'VIN (5 V)'], ['GND', 'GND'], ['CS', 'GPIO22'], ['RESET', 'GPIO4'], ['DC', 'GPIO21'], ['SDI (MOSI)', 'GPIO23'], ['SCK', 'GPIO18'], ['LED', '3V3'], ['SDO (MISO)', 'Leave empty'], ['T_ pins', 'Leave empty if you do not use touch']],
    code: { board: 'esp32', lib: 'Adafruit ILI9341', text: `#include <Arduino.h>
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>

const int TFT_CS = 22;
const int TFT_DC = 21;
const int TFT_RST = 4;

Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);

void setup() {
  tft.begin();
  tft.setRotation(1);  // landscape
  tft.fillScreen(ILI9341_BLACK);

  tft.setTextColor(ILI9341_WHITE);
  tft.setTextSize(3);
  tft.setCursor(20, 20);
  tft.print("Hello TFT");

  tft.fillCircle(160, 140, 50, ILI9341_BLUE);
}

void loop() {
}` },
    app: 'The picture appears on the screen in 3D, and you can touch it with the mouse. If 5 V reaches a signal pin, the app warns you.',
    faq: [['Does TFT_eSPI work?', 'Not in CircuitLabs. Use Adafruit ILI9341 there. On a real ESP32 both work.'], ['Why is my screen white?', 'The backlight is on but no picture arrived. Check CS, DC and RESET first, they are the easiest to mix up.'], ['Can I use the SD card slot?', 'The slot is not simulated yet.']],
    projects: [], also: ['/esp32-simulator', 'ESP32 simulator'],
  },
  {
    slug: 'lcd-1602-i2c', ids: ['freenove-lcd1602-i2c', 'lcd1602-i2c-blue'], name: '16x2 LCD with I2C', title: '16x2 I2C LCD (1602): wiring and code for Arduino and ESP32',
    about: 'Connect a 16x2 I2C LCD to an Arduino Uno with four wires, or to an ESP32 through a level shifter. Pin table, address and a short sketch.',
    lead: 'Two lines of sixteen characters. The small I2C board on the back brings sixteen pins down to four wires.',
    pic: ['/img/projects/arduino-uno-lcd-menu-potentiometer.webp', 'A 16x2 I2C LCD showing a menu, wired to an Arduino Uno'],
    facts: [['Text', '2 lines of 16 characters'], ['Supply', '5 V'], ['Wires', 'SDA and SCL, plus power'], ['I2C address', '0x27, on some boards 0x3F']],
    boards: [['Arduino Uno', 'Straight to the pins.'], ['ESP32', 'Through a level shifter, because the LCD pulls its wires up to 5 V.']],
    head: ['Arduino Uno', 'ESP32'], wiring: [['VCC', '5V', 'VIN'], ['GND', 'GND', 'GND'], ['SDA', 'A4', 'Level shifter, then GPIO13'], ['SCL', 'A5', 'Level shifter, then GPIO14']],
    code: { board: 'uno', lib: 'LiquidCrystal_I2C', text: `#include <Arduino.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Hello!");
}

void loop() {
  lcd.setCursor(0, 1);  // first character, second line
  lcd.print(millis() / 1000);
  lcd.print(" s");
  delay(200);
}` },
    app: 'The text shows up on the glass in 3D. There are two 16x2 versions, one with a blue backlight, and a 20x4 one.',
    faq: [['The backlight is on but there is no text. Why?', 'Try address 0x3F instead of 0x27. On a real module, also turn the small contrast screw on the back.'], ['Can I use the LCD without the I2C board?', 'Yes on a real Arduino, with more wires. The LCDs in CircuitLabs all have the I2C board.']],
    projects: ['lcd-menu', 'esp32-lcd'],
  },
  {
    slug: 'ssd1306-oled', ids: ['oled-ssd1306-096'], name: 'SSD1306 0.96 inch OLED', title: 'SSD1306 0.96 inch OLED: wiring and code for Arduino and ESP32',
    about: 'Connect a 0.96 inch SSD1306 OLED to an Arduino Uno or ESP32 with four wires. I2C address, pin table and a first sketch with Adafruit SSD1306.',
    lead: 'A small, sharp 128 x 64 screen that lights up only the pixels it needs. Four wires, no backlight.',
    pic: ['/img/sim/arduino-uno-oled-display.webp', 'An Arduino Uno drawing a smiley on a 0.96 inch OLED display'],
    facts: [['Size', '128 x 64 pixels, one colour'], ['Supply', '3.3 to 5 V'], ['I2C address', '0x3C, sometimes 0x3D'], ['Current', 'About 10 to 25 mA']],
    boards: [['Arduino Uno', 'Straight to the pins.'], ['ESP32', 'Straight to the pins. Power it from 3V3.'], ['Raspberry Pi Pico', 'With machine.I2C.']],
    head: ['Arduino Uno', 'ESP32'], wiring: [['GND', 'GND', 'GND'], ['VCC', '5V', '3V3'], ['SCL', 'A5', 'GPIO22'], ['SDA', 'A4', 'GPIO21']],
    code: { board: 'uno', lib: 'Adafruit SSD1306', text: `#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(10, 24);
  display.print("Hello!");
  display.display();  // nothing shows until this line
}

void loop() {
}` },
    app: 'You see the real pixels on the part. The I2C address and the panel colour are settings, so you can match the module you own. U8g2 works as well.',
    faq: [['Why does nothing show on the screen?', 'Most often display.display() is missing, or the address is 0x3D instead of 0x3C.'], ['Why does it fail on an Uno with a big sketch?', 'The picture takes 1 KB, half of the memory of an Uno. Keep other arrays small and put fixed text in F().']],
    projects: [], also: ['/arduino-simulator', 'Arduino Uno simulator'],
  },
  {
    slug: 'ws2812b', ids: ['ws2812b-strip-1m-60', 'ws2812b-stick-8', 'ws2812b-ring-12', 'ws2812b-ring-16', 'ws2812b-ring-24'], name: 'WS2812B LED strip and rings', title: 'WS2812B LED strip (NeoPixel): wiring and code',
    about: 'Wire a WS2812B LED strip, stick or ring to an Arduino Uno and light it with Adafruit NeoPixel. Pin table, power needed and a short sketch.',
    lead: 'RGB LEDs with a chip inside each one, better known as NeoPixels. One data wire sets the colour of every LED.',
    facts: [['Supply', '5 V'], ['Data', 'One wire, from LED to LED'], ['Current', 'Up to about 60 mA for each LED at full white'], ['In the app', 'A 1 m strip with 60 LEDs, a stick of 8, and rings of 12, 16 and 24']],
    boards: [['Arduino Uno', 'Straight to a pin, with FastLED or Adafruit NeoPixel.'], ['ESP32', 'With the same libraries.'], ['Raspberry Pi Pico', 'With the neopixel module in MicroPython.']],
    head: ['Arduino Uno'], wiring: [['5V', '5V, or a separate 5 V supply for many LEDs'], ['GND', 'GND, shared with that supply'], ['DIN', 'D6']],
    code: { board: 'uno', lib: 'Adafruit NeoPixel', text: `#include <Arduino.h>
#include <Adafruit_NeoPixel.h>

const int LEDS = 8;
Adafruit_NeoPixel strip(LEDS, 6, NEO_GRB + NEO_KHZ800);

void setup() {
  strip.begin();
  strip.setBrightness(40);  // of 255: easy on the eyes and on USB
}

void loop() {
  for (int i = 0; i < LEDS; i++) {
    strip.clear();
    strip.setPixelColor(i, strip.Color(0, 80, 255));
    strip.show();
    delay(100);
  }
}` },
    app: 'Every LED lights up in the colour your code sends. Start with the stick of 8, then change LEDS and try a ring.',
    faq: [['Can an Arduino power the whole strip?', 'Not at full brightness. Sixty LEDs at full white can ask for more than 3 A, and USB gives about 0.5 A. Lower the brightness or use a separate 5 V supply.'], ['Only the first LED lights up. Why?', 'Check the number of LEDs in your code, and that you feed the end marked DIN, not DOUT.']],
    projects: ['led-matrix'],
  },
  {
    slug: 'dht11', ids: ['dht11', 'dht22'], name: 'DHT11 and DHT22', title: 'DHT11 and DHT22 temperature sensors: wiring and code',
    about: 'Read temperature and humidity with a DHT11 or DHT22 on an Arduino Uno or ESP32. Pinout, the pull-up resistor it needs and a short sketch.',
    lead: 'Temperature and humidity over a single wire. The blue DHT11 is the simple one, the white DHT22 is more precise.',
    facts: [['DHT11', '-20 to 60 °C, ±2 °C'], ['DHT22', '-40 to 80 °C, ±0.5 °C'], ['Supply', '3.3 to 5.5 V'], ['Speed', 'One reading every 2 seconds']],
    boards: [['Arduino Uno', 'With the DHT sensor library.'], ['ESP32', 'With the same library. Power the sensor from 3V3.'], ['Raspberry Pi Pico', 'With the dht module in MicroPython.']],
    head: ['Arduino Uno', 'ESP32'], wiring: [['VCC (1)', '5V', '3V3'], ['DATA (2)', 'D2, with 4.7 kΩ to 5V', 'GPIO4, with 4.7 kΩ to 3V3'], ['Pin 3', 'Leave empty', 'Leave empty'], ['GND (4)', 'GND', 'GND']],
    code: { board: 'uno', lib: 'DHT sensor library', text: `#include <Arduino.h>
#include <DHT.h>

DHT dht(2, DHT11);  // use DHT22 for the white one

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);  // it can't be read faster
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {
    Serial.println("no answer from the sensor");
    return;
  }
  Serial.print(t);
  Serial.print(" C, ");
  Serial.print(h);
  Serial.println(" %");
}` },
    app: 'Set the temperature and humidity with two sliders, so you can test a heat alarm without heating anything.',
    faq: [['Why do I get nan?', 'The sensor did not answer. Check the pull-up resistor on DATA, and wait 2 seconds between readings.'], ['DHT11 or DHT22?', 'Take the DHT22 when you need freezing cold or half a degree. For a room, a DHT11 is enough.']],
    projects: ['temperature-fan'],
  },
  {
    slug: 'sg90-servo', ids: ['servo-sg90', 'servo-mg996r'], name: 'SG90 servo', title: 'SG90 micro servo: wiring and code for Arduino',
    about: 'Connect an SG90 micro servo to an Arduino Uno and turn it from 0 to 180 degrees. Wire colours, the power it needs and a short sketch.',
    lead: 'A small motor that turns to the angle you ask for and holds it there, from 0 to 180 degrees.',
    facts: [['Turns', '0 to 180 degrees'], ['Supply', '4.8 to 6 V'], ['Current', '100 to 250 mA moving, up to about 650 mA when blocked'], ['Signal', 'A 0.5 to 2.4 ms pulse every 20 ms']],
    boards: [['Arduino Uno', 'With the Servo library.'], ['ESP32', 'With ESP32Servo. Power the servo from 5 V, not 3V3.'], ['Raspberry Pi Pico', 'With machine.PWM.']],
    head: ['Arduino Uno'], wiring: [['Brown', 'GND'], ['Red', '5V'], ['Orange', 'D9']],
    code: { board: 'uno', lib: 'Servo', text: `#include <Arduino.h>
#include <Servo.h>

Servo servo;

void setup() {
  servo.attach(9);
}

void loop() {
  servo.write(0);
  delay(1000);
  servo.write(90);
  delay(1000);
  servo.write(180);
  delay(1000);
}` },
    app: 'The arm turns in 3D as your code moves it. In its settings, choose whether the signal comes from a 5 V or a 3.3 V board. The bigger MG996R is there too.',
    faq: [['Why does my Arduino restart when the servo moves?', 'The servo takes more current than USB can give for a moment. Use a separate 5 V supply and connect the grounds.'], ['Can it turn all the way round?', 'No. A normal SG90 stops at about 180 degrees.']],
    projects: [], also: ['/arduino-simulator', 'Arduino Uno simulator'],
  },
  {
    slug: 'relay-module-5v', ids: ['relay-module-5v', 'relay-module-2ch'], name: '5 V relay module', title: '5 V relay module with Arduino: wiring and code',
    about: 'Switch a pump or a motor with a 5 V relay module and an Arduino Uno. What COM, NO and NC mean, a wiring table and a short sketch.',
    lead: 'A switch that your code can press. It keeps the Arduino apart from the motor, pump or lamp on the other side.',
    pic: ['/img/projects/arduino-automatic-plant-watering-system.webp', 'A 5 V relay module switching a small pump, with an Arduino Uno'],
    facts: [['Supply', '5 V, about 70 mA when on'], ['Contacts', 'Up to 10 A at 30 V DC'], ['COM and NO', 'Connected when the relay is on'], ['COM and NC', 'Connected when the relay is off']],
    boards: [['Arduino Uno', 'IN goes straight to a pin.']],
    head: ['Arduino Uno'], wiring: [['VCC (DC+)', '5V'], ['GND (DC-)', 'GND'], ['IN', 'D7'], ['COM', 'Battery +'], ['NO', 'Motor or pump +'], ['NC', 'Leave empty']],
    code: { board: 'uno', text: `#include <Arduino.h>

const int RELAY = 7;

void setup() {
  digitalWrite(RELAY, HIGH);  // off: this module turns on with LOW
  pinMode(RELAY, OUTPUT);
}

void loop() {
  digitalWrite(RELAY, LOW);   // on
  delay(2000);
  digitalWrite(RELAY, HIGH);  // off
  delay(2000);
}` },
    app: 'The contacts are real switches in the circuit, so you see the current start and stop on the other side. A jumper setting changes it from on-with-LOW to on-with-HIGH.',
    faq: [['Why is my relay on when it should be off?', 'Most of these modules turn on with LOW. Swap HIGH and LOW in your code, or move the jumper if yours has one.'], ['Can I switch mains voltage with it?', 'Do not do that without proper training and a closed box. Practise with batteries.']],
    projects: ['plant-watering'],
  },
  {
    slug: 'ne555-timer', ids: ['ic-ne555'], name: 'NE555 timer', title: 'NE555 timer: astable circuit, pinout and formula',
    about: 'Blink an LED with a 555 timer and no code. NE555 pinout, the astable wiring and the formula, with a circuit you can try in a free simulator.',
    lead: 'A chip that keeps time with two resistors and a capacitor. It can blink an LED, make a tone or wait a few seconds, all without code.',
    pic: ['/img/sim/555-timer-breadboard-9v-battery.webp', 'A 555 timer circuit on a breadboard with its LED lit, powered by a 9 V battery'],
    facts: [['Supply', '4.5 to 16 V'], ['Output', 'Up to 200 mA'], ['Blink rate', '1.44 ÷ ((R1 + 2 x R2) x C)'], ['One pulse', '1.1 x R x C seconds']],
    boards: [['No board needed', 'It works with a battery on its own.']],
    head: ['Connect to'], wiring: [['1 GND', 'Battery -'], ['2 TRIG', 'Pin 6'], ['3 OUT', 'LED, with a resistor to GND'], ['4 RESET', 'Battery +'], ['5 CTRL', 'Leave empty, or 10 nF to GND'], ['6 THRES', 'R2 (68 kΩ) to pin 7, and C (10 µF) to GND'], ['7 DISCH', 'R1 (10 kΩ) to battery +'], ['8 VCC', 'Battery +']],
    app: 'With 10 kΩ, 68 kΩ and 10 µF it blinks about once a second, in real time. Change a value and count again.',
    faq: [['How do I make it blink faster?', 'Use a smaller capacitor or a smaller R2. Half the capacitor is twice the speed.'], ['Why does the LED stay on?', 'Check that pins 2 and 6 are joined, and that the capacitor goes from there to GND.']],
    projects: [], also: ['/breadboard-simulator', 'breadboard simulator'],
  },
  {
    slug: 'potentiometer', ids: ['potentiometer', 'slide-pot-module-b10k'], name: 'Potentiometer', title: 'Potentiometer with Arduino: wiring and analogRead code',
    about: 'Connect a potentiometer to an Arduino Uno, ESP32 or Raspberry Pi Pico and read its position with analogRead(). Three wires and a short sketch.',
    lead: 'A knob that gives your code a number. Turn it and the voltage on the middle pin goes from 0 V to the supply.',
    pic: ['/img/projects/arduino-blink-led-breadboard.webp', 'A potentiometer and a red LED on a breadboard, wired to an Arduino Uno'],
    facts: [['Usual value', '10 kΩ'], ['Arduino Uno reads', '0 to 1023'], ['ESP32 reads', '0 to 4095'], ['Pins', 'Two ends and a middle']],
    boards: [['Arduino Uno', 'Middle pin to A0 to A5.'], ['ESP32', 'Middle pin to an ADC pin such as GPIO34. Use 3V3, never 5 V.'], ['Raspberry Pi Pico', 'Middle pin to GP26, GP27 or GP28, with 3V3.']],
    head: ['Arduino Uno', 'ESP32', 'Pico'], wiring: [['Left pin', 'GND', 'GND', 'GND'], ['Middle pin', 'A0', 'GPIO34', 'GP26'], ['Right pin', '5V', '3V3', '3V3']],
    code: { board: 'uno', text: `#include <Arduino.h>

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);            // 0 to 1023
  int percent = map(raw, 0, 1023, 0, 100);
  Serial.print(percent);
  Serial.println(" %");
  delay(100);
}` },
    app: 'Turn the knob with the mouse and watch the number change. The probe shows the voltage on the middle pin.',
    faq: [['The number goes the wrong way. What now?', 'Swap the two outer wires, or use 1023 - raw.'], ['Why does the number jump around?', 'A little noise is normal on a real board. Take the average of a few readings.']],
    projects: ['blink-led', 'lcd-menu', 'pico-dimmer'],
  },
  {
    slug: 'soil-moisture-sensor', ids: ['soil-moisture-module'], name: 'Soil moisture sensor', title: 'Soil moisture sensor with Arduino: wiring and code',
    about: 'Read a soil moisture sensor (YL-69 with LM393) with an Arduino Uno. What AO and DO do, a wiring table and a sketch that prints wet or dry.',
    lead: 'Two metal legs that you push into the soil. Wet soil conducts better, and that is what the sensor measures.',
    pic: ['/img/projects/arduino-automatic-plant-watering-system.webp', 'An automatic plant watering circuit with a soil sensor and an Arduino Uno'],
    facts: [['Supply', '3.3 to 5 V'], ['AO', 'High when dry, lower when wet'], ['DO', 'LOW when wetter than the knob setting'], ['Type', 'YL-69 probe with an LM393 board']],
    boards: [['Arduino Uno', 'AO to an analog pin.'], ['ESP32', 'Power it from 3V3, so AO stays below 3.3 V.']],
    head: ['Arduino Uno', 'ESP32'], wiring: [['VCC', 'D8', 'GPIO25'], ['GND', 'GND', 'GND'], ['AO', 'A0', 'GPIO34'], ['DO', 'Leave empty', 'Leave empty']],
    code: { board: 'uno', text: `#include <Arduino.h>

const int POWER = 8;  // only on while reading, so the probe lasts longer

void setup() {
  Serial.begin(9600);
  pinMode(POWER, OUTPUT);
}

void loop() {
  digitalWrite(POWER, HIGH);
  delay(20);
  int raw = analogRead(A0);  // high = dry, low = wet
  digitalWrite(POWER, LOW);

  Serial.print(raw);
  Serial.println(raw > 600 ? "  dry" : "  wet");
  delay(1000);
}` },
    app: 'Set the moisture from 0 to 100 % with a slider and see when your pump would start.',
    faq: [['What number means dry?', 'It depends on your soil. Read it once in dry soil and once just after watering, and take a number in between.'], ['Why does the probe rust?', 'Current through wet soil eats the metal. Power the sensor only while you read it, as in the sketch above.']],
    projects: ['plant-watering'],
  },
  {
    slug: 'pir-hc-sr501', ids: ['pir-hc-sr501'], name: 'HC-SR501 PIR motion sensor', title: 'HC-SR501 PIR motion sensor with Arduino: wiring and code',
    about: 'Detect movement with an HC-SR501 PIR sensor and an Arduino Uno or ESP32. Pinout, range, the warm-up minute and a short sketch.',
    lead: 'Notices people and animals by the heat they give off. Its output goes HIGH when something warm moves.',
    pic: ['/img/projects/arduino-pir-motion-sensor-alarm.webp', 'A PIR motion sensor in an alarm circuit with an Arduino Uno'],
    facts: [['Range', 'Up to about 7 m, 120 degrees'], ['Supply', '5 to 20 V'], ['Output', '3.3 V when it sees movement'], ['Warm-up', 'About 1 minute']],
    boards: [['Arduino Uno', 'Straight to a pin.'], ['ESP32', 'Straight to a pin: the output is 3.3 V.']],
    head: ['Arduino Uno', 'ESP32'], wiring: [['VCC', '5V', 'VIN'], ['OUT', 'D2', 'GPIO27'], ['GND', 'GND', 'GND']],
    code: { board: 'uno', text: `#include <Arduino.h>

const int PIR = 2;
bool before = false;

void setup() {
  Serial.begin(9600);
  pinMode(PIR, INPUT);
}

void loop() {
  bool now = digitalRead(PIR);
  if (now != before) {
    Serial.println(now ? "movement" : "quiet again");
    before = now;
  }
}` },
    app: 'Switch the movement on and off in its settings and test your alarm without walking past it.',
    faq: [['Why does it go off by itself?', 'Give it a minute after power-up. Warm air from a heater or sunlight can also trigger it.'], ['How long does the output stay HIGH?', 'From about 5 seconds to 5 minutes. One of the two small knobs on the board sets it.']],
    projects: ['security-alarm'],
  },
];

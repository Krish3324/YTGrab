ULTRASONIC:

#define TRIG_PIN 9
#define ECHO_PIN 10
void setup() {
 Serial.begin(9600);
 pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}
void loop() {
 digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
 digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
 digitalWrite(TRIG_PIN, LOW);
 unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
 if (us == 0) Serial.println("No echo");
 else {
 float cm = us * 0.0343f / 2.0f;
 Serial.print("Distance: ");
Serial.print(cm, 1);
Serial.println(" cm");
 }
 delay(300);
}



VCC-5V
GND-GND
TRIG-D9
ECHO-D10



============================IR SENSOR=========================================


#define IR_PIN 2

void setup() {
  Serial.begin(9600);
  pinMode(IR_PIN, INPUT);
}

void loop() {
  int sensorValue = digitalRead(IR_PIN);

  if (sensorValue == LOW) {
    Serial.println("Obstacle Detected!");
  }
  else {
    Serial.println("No Obstacle");
  }

  delay(300);
}




VCC-5V
GND-GND
OUT- -3



============================GAS SENSOR WITH BUZZER=========================================
#define GAS_PIN A0
#define BUZZER 8

#define GAS_THRESHOLD 300

void setup() {
  Serial.begin(9600);

  pinMode(GAS_PIN, INPUT);
  pinMode(BUZZER, OUTPUT);

  digitalWrite(BUZZER, LOW);
}

void loop() {

  int gasValue = analogRead(GAS_PIN);

  Serial.print("Gas Value: ");
  Serial.println(gasValue);

  if (gasValue > GAS_THRESHOLD) {

    Serial.println("GAS DETECTED!");

    digitalWrite(BUZZER, HIGH);

  } else {

    Serial.println("NO GAS DETECTED");

    digitalWrite(BUZZER, LOW);
  }

  delay(500);
}


BUZZER + - D8
- - GND

GAS SENSOR S - D8
 + - 5V
 - - GND


 ============================LDR SENSOR WITH LED=========================================


#define LDR_PIN A0
#define LED_PIN 7

#define LDR_THRESHOLD 500

void setup() {
  Serial.begin(9600);

  pinMode(LDR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {

  int ldrValue = analogRead(LDR_PIN);

  Serial.print("LDR Value: ");
  Serial.println(ldrValue);

  if (ldrValue < LDR_THRESHOLD) {

    digitalWrite(LED_PIN, HIGH);
    Serial.println("DARK - LED ON");

  }
  else {

    digitalWrite(LED_PIN, LOW);
    Serial.println("LIGHT - LED OFF");

  }

  delay(500);
}


LED + -10
 - RESISTOR TO - IN BOARD

LDR ONE LEG - TO - IN BREADBOARD
ONE LEG CONNECTED TO RESISTOR TO + IN BOARD
SAME ONE UPPER LEG TO A5

 BREADBOARD - TO GND
 + TO 5V

 ============================PULSE SENSOR=========================================


 
#define PULSE_PIN A0

int threshold = 550;

unsigned long lastBeatTime = 0;
int bpm = 0;

bool pulseDetected = false;

void setup() {
  Serial.begin(9600);
  pinMode(PULSE_PIN, INPUT);

  Serial.println("HEARTBEAT MONITOR");
  Serial.println("Place your finger on the sensor");
}

void loop() {

  int pulseValue = analogRead(PULSE_PIN);

  Serial.print("Pulse Value: ");
  Serial.println(pulseValue);

  if (pulseValue > threshold && !pulseDetected) {

    unsigned long currentTime = millis();

    if (lastBeatTime > 0) {

      unsigned long interval = currentTime - lastBeatTime;

      if (interval >= 300 && interval <= 2000) {
        bpm = 60000 / interval;

        Serial.print("Heart Rate: ");
        Serial.print(bpm);
        Serial.println(" BPM");
      }
    }

    lastBeatTime = currentTime;
    pulseDetected = true;
  }

  if (pulseValue < threshold) {
    pulseDetected = false;
  }

  delay(10);
}



S - A0
+(VCC) - 5V
-(GND) - GND
 


  ============================PULSE SENSOR=========================================

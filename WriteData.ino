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



=====================================================================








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
 


  ============================ALL DATA TO THINGSPEAK OF SENSORS=========================================


 #include <ESP8266WiFi.h>
#include <ThingSpeak.h>
#include <Wire.h>
#include <Adafruit_ADS1X15.h>
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";
unsigned long channelID = 123456; // Replace
const char* writeKey = "YOUR_WRITE_API_KEY";
WiFiClient client;
Adafruit_ADS1115 ads;
#define IR_PIN D7
#define TRIG_PIN D5
#define ECHO_PIN D6 // ECHO through 1k/2k divider
float distanceCm() {
 digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
 digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
 digitalWrite(TRIG_PIN, LOW);
 unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
 return us == 0 ? -1.0 : us * 0.0343f / 2.0f;
}
void setup() {
 Serial.begin(115200);
 pinMode(IR_PIN, INPUT);
 pinMode(TRIG_PIN, OUTPUT);
 pinMode(ECHO_PIN, INPUT);
 Wire.begin(D2, D1); // SDA, SCL
 if (!ads.begin()) { Serial.println("ADS1115 missing"); while (1) delay(1000); }
 ads.setGain(GAIN_ONE); // analog inputs must stay <= 3.3 V
 WiFi.begin(ssid, password);
 while (WiFi.status() != WL_CONNECTED) delay(500);
 ThingSpeak.begin(client);
}
void loop() {
 int ir = digitalRead(IR_PIN);
 float dist = distanceCm();
 int pulseRaw = ads.readADC_SingleEnded(0);
 int ldrRaw = ads.readADC_SingleEnded(1);
 int gasRaw = ads.readADC_SingleEnded(2);
 ThingSpeak.setField(1, ir);
 ThingSpeak.setField(2, dist);
 ThingSpeak.setField(3, pulseRaw);
 ThingSpeak.setField(4, ldrRaw);
 ThingSpeak.setField(5, gasRaw);
 int status = ThingSpeak.writeFields(channelID, writeKey);
 Serial.println(status == 200 ? "Upload OK" : "Upload failed");
 delay(20000); // ThingSpeak free update interval: generally >=15 s
}

  ============================ALL DATA TO MQTT OF SENSORS=========================================


#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_ADS1X15.h>
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";
const char* broker = "broker.hivemq.com";
const int port = 1883;
const char* topic = "replace-with-unique-id/sensors";
WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);
Adafruit_ADS1115 ads;
#define IR_PIN D7
#define TRIG_PIN D5
#define ECHO_PIN D6 // ECHO through voltage divider
float distanceCm() {
 digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
 digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
 digitalWrite(TRIG_PIN, LOW);
 unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
 return us == 0 ? -1.0 : us * 0.0343f / 2.0f;
}
void connectWiFi() {
 WiFi.begin(ssid, password);
 while (WiFi.status() != WL_CONNECTED) delay(500);
}
void reconnectMQTT() {
 while (!mqtt.connected()) {
 String id = "ESP8266-" + String(ESP.getChipId(), HEX);
 if (!mqtt.connect(id.c_str())) delay(3000);
 }
}
void setup() {
 Serial.begin(115200);
 pinMode(IR_PIN, INPUT);
 pinMode(TRIG_PIN, OUTPUT);
 pinMode(ECHO_PIN, INPUT);
 Wire.begin(D2, D1);
 if (!ads.begin()) { Serial.println("ADS1115 missing"); while (1) delay(1000); }
 ads.setGain(GAIN_ONE); // inputs must stay <= 3.3 V
 connectWiFi();
 mqtt.setServer(broker, port);
}
void loop() {
 if (WiFi.status() != WL_CONNECTED) connectWiFi();
 if (!mqtt.connected()) reconnectMQTT();
 mqtt.loop();
 int ir = digitalRead(IR_PIN);
 float dist = distanceCm();
 int pulseRaw = ads.readADC_SingleEnded(0);
 int ldrRaw = ads.readADC_SingleEnded(1);
 int gasRaw = ads.readADC_SingleEnded(2);
 char payload[180];
 snprintf(payload, sizeof(payload),
 "{\"ir\":%d,\"distance_cm\":%.1f,\"pulse_raw\":%d,\"ldr_raw\":%d,\"gas_raw\":%d}",
 ir, dist, pulseRaw, ldrRaw, gasRaw);
 Serial.println(payload);
 mqtt.publish(topic, payload);
 delay(5000);
}


========================================THINGSPEAK PULSE SENSOR==========================




#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>

// Wi-Fi details
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// ThingSpeak Write API Key
String apiKey = "YOUR_WRITE_API_KEY";

// Pulse sensor pin
#define PULSE_PIN A0

int threshold = 550;

unsigned long lastBeatTime = 0;
unsigned long lastUploadTime = 0;

int bpm = 0;
bool beatDetected = false;

WiFiClient client;

void setup() {

  Serial.begin(9600);

  pinMode(PULSE_PIN, INPUT);

  // Connect to Wi-Fi
  Serial.println("Connecting to WiFi...");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi Connected!");
  Serial.println("Heartbeat Monitoring Started");
}

void loop() {

  // Read pulse sensor
  int pulseValue = analogRead(PULSE_PIN);

  // Detect heartbeat
  if (pulseValue > threshold && !beatDetected) {

    unsigned long currentTime = millis();

    if (lastBeatTime != 0) {

      unsigned long interval = currentTime - lastBeatTime;

      if (interval >= 300 && interval <= 2000) {

        bpm = 60000 / interval;

        Serial.print("Heartbeat: ");
        Serial.print(bpm);
        Serial.println(" BPM");

      }
    }

    lastBeatTime = currentTime;
    beatDetected = true;
  }

  if (pulseValue < threshold) {
    beatDetected = false;
  }

  // Upload data every 20 seconds
  if (millis() - lastUploadTime >= 20000) {

    lastUploadTime = millis();

    if (bpm > 0 && millis() - lastBeatTime < 5000) {

      uploadToThingSpeak();
    }
    else {
      Serial.println("Waiting for valid heartbeat...");
    }
  }

  delay(10);
}

// Upload BPM to ThingSpeak
void uploadToThingSpeak() {

  if (WiFi.status() == WL_CONNECTED) {

    HTTPClient http;

    String url = "http://api.thingspeak.com/update?api_key=";
    url += apiKey;
    url += "&field1=";
    url += String(bpm);

    http.begin(client, url);

    int responseCode = http.GET();

    if (responseCode > 0) {

      Serial.println("Data Uploaded Successfully!");

      Serial.print("ThingSpeak Response: ");
      Serial.println(responseCode);

    }
    else {

      Serial.println("Upload Failed!");
    }

    http.end();
  }
  else {

    Serial.println("WiFi Disconnected!");
  }
}


========================================THINGSPEAK IR SENSOR==========================



#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>

// WiFi details
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// ThingSpeak API Key
String apiKey = "YOUR_WRITE_API_KEY";

// Ultrasonic sensor pins
#define TRIG_PIN D5
#define ECHO_PIN D6

unsigned long lastUploadTime = 0;

WiFiClient client;

void setup() {

  Serial.begin(9600);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  // Connect to WiFi
  Serial.println("Connecting to WiFi...");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi Connected!");

  Serial.println("Ultrasonic Monitoring Started");
}

void loop() {

  // Send ultrasonic pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);

  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);

  digitalWrite(TRIG_PIN, LOW);

  // Read echo duration
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);

  // Calculate distance in cm
  float distance = duration * 0.0343 / 2;

  if (duration == 0) {

    Serial.println("No object detected or out of range");

  }
  else {

    Serial.print("Distance: ");
    Serial.print(distance);
    Serial.println(" cm");

    // Upload every 20 seconds
    if (millis() - lastUploadTime >= 20000) {

      lastUploadTime = millis();

      uploadToThingSpeak(distance);
    }
  }

  delay(500);
}

// Upload distance to ThingSpeak
void uploadToThingSpeak(float distance) {

  if (WiFi.status() == WL_CONNECTED) {

    HTTPClient http;

    String url = "http://api.thingspeak.com/update?api_key=";
    url += apiKey;
    url += "&field5=";
    url += String(distance, 2);

    http.begin(client, url);

    int responseCode = http.GET();

    if (responseCode > 0) {

      Serial.println("Distance Data Uploaded!");

      Serial.print("ThingSpeak Response: ");
      Serial.println(responseCode);

    }
    else {

      Serial.println("Upload Failed!");
    }

    http.end();
  }

  else {

    Serial.println("WiFi Disconnected!");
  }
}



VCC - 5V/VIN
GND - GND
TRIG - D5
ECHO - D6



========================================THINGSPEAK IR SENSOR==========================



#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>

// WiFi details
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// ThingSpeak API Key
String apiKey = "YOUR_WRITE_API_KEY";

// IR sensor pin
#define IR_PIN D5

unsigned long lastUploadTime = 0;

WiFiClient client;

void setup() {

  Serial.begin(9600);

  pinMode(IR_PIN, INPUT);

  // Connect to WiFi
  Serial.println("Connecting to WiFi...");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi Connected!");

  Serial.println("IR Monitoring Started");
}

void loop() {

  // Read IR sensor
  int irValue = digitalRead(IR_PIN);

  int objectStatus;

  // Most IR obstacle sensors give LOW when object is detected
  if (irValue == LOW) {

    objectStatus = 1;
    Serial.println("OBJECT DETECTED!");

  }
  else {

    objectStatus = 0;
    Serial.println("NO OBJECT DETECTED");

  }

  // Upload every 20 seconds
  if (millis() - lastUploadTime >= 20000) {

    lastUploadTime = millis();

    uploadToThingSpeak(objectStatus);
  }

  delay(500);
}

// Upload data to ThingSpeak
void uploadToThingSpeak(int objectStatus) {

  if (WiFi.status() == WL_CONNECTED) {

    HTTPClient http;

    String url = "http://api.thingspeak.com/update?api_key=";
    url += apiKey;
    url += "&field3=";
    url += String(objectStatus);

    http.begin(client, url);

    int responseCode = http.GET();

    if (responseCode > 0) {

      Serial.println("IR Data Uploaded!");

      Serial.print("ThingSpeak Response: ");
      Serial.println(responseCode);

    }
    else {

      Serial.println("Upload Failed!");
    }

    http.end();
  }

  else {

    Serial.println("WiFi Disconnected!");
  }
}






========================================THINGSPEAK GAS SENSOR==========================



#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>

// WiFi details
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// ThingSpeak API Key
String apiKey = "YOUR_WRITE_API_KEY";

// Gas sensor pin
#define GAS_PIN A0

unsigned long lastUploadTime = 0;

WiFiClient client;

void setup() {

  Serial.begin(9600);

  pinMode(GAS_PIN, INPUT);

  // Connect to WiFi
  Serial.println("Connecting to WiFi...");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi Connected!");

  Serial.println("Gas Monitoring Started");
}

void loop() {

  // Read gas sensor
  int gasValue = analogRead(GAS_PIN);

  Serial.print("Gas Sensor Value: ");
  Serial.println(gasValue);

  // Upload data every 20 seconds
  if (millis() - lastUploadTime >= 20000) {

    lastUploadTime = millis();

    uploadToThingSpeak(gasValue);
  }

  delay(500);
}

// Upload gas value to ThingSpeak
void uploadToThingSpeak(int gasValue) {

  if (WiFi.status() == WL_CONNECTED) {

    HTTPClient http;

    String url = "http://api.thingspeak.com/update?api_key=";
    url += apiKey;
    url += "&field2=";
    url += String(gasValue);

    http.begin(client, url);

    int responseCode = http.GET();

    if (responseCode > 0) {

      Serial.println("Gas Data Uploaded!");

      Serial.print("ThingSpeak Response: ");
      Serial.println(responseCode);

    }
    else {

      Serial.println("Upload Failed!");
    }

    http.end();
  }

  else {

    Serial.println("WiFi Disconnected!");
  }
}

========================================THINGSPEAK==========================

 #include <ESP8266WiFi.h>
#include <ThingSpeak.h>

#define LDR_PIN A0

// WiFi Details
const char* ssid = "YOUR_WIFI";
const char* password = "YOUR_PASSWORD";

// ThingSpeak Details
WiFiClient client;

unsigned long myChannelNumber = YOUR_CHANNEL_ID;
const char* myWriteAPIKey = "YOUR_WRITE_API_KEY";

void setup() {

  Serial.begin(9600);

  // Connect to WiFi
  WiFi.begin(ssid, password);

  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi Connected!");

  // Initialize ThingSpeak
  ThingSpeak.begin(client);
}

void loop() {

  // Read LDR Sensor
  int ldrValue = analogRead(LDR_PIN);

  Serial.print("LDR Value = ");
  Serial.println(ldrValue);

  // Send LDR value to ThingSpeak
  int x = ThingSpeak.writeField(
    myChannelNumber,
    1,
    ldrValue,
    myWriteAPIKey
  );

  if (x == 200) {
    Serial.println("ThingSpeak update successful");
  }
  else {
    Serial.print("ThingSpeak error: ");
    Serial.println(x);
  }

  Serial.println("--------------------");

  // Wait 20 seconds
  delay(20000);
}



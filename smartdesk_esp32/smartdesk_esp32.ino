#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>
#include <LiquidCrystal_I2C.h>

// --- CONFIGURATION ---
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* backend_url = "https://cramp-jailer-goofy.ngrok-free.dev/status";

// --- PINS ---
const int LED_PIN = D5;
const int BUZZER_PIN = D6;

// --- LCD ---
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  // Initialize LCD
  lcd.init();
  lcd.backlight();
  lcd.print("Connecting WiFi...");

  // Connect WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  lcd.clear();
  lcd.print("WiFi Connected!");
  delay(1000);
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure client;
    client.setInsecure(); // Bypass ngrok HTTPS cert check
    
    HTTPClient http;
    http.begin(client, backend_url);
    http.addHeader("ngrok-skip-browser-warning", "true");

    int httpCode = http.GET();
    if (httpCode > 0) {
      String payload = http.getString();
      Serial.println(payload);

      // Simple parsing as requested
      if (payload.indexOf("FOCUSED") > 0) {
        digitalWrite(LED_PIN, HIGH);
        digitalWrite(BUZZER_PIN, LOW);
        lcd.setCursor(0, 0);
        lcd.print("State: FOCUSED  ");
        lcd.setCursor(0, 1);
        lcd.print("   PROCTOR: OK   ");
      } else {
        digitalWrite(LED_PIN, LOW);
        digitalWrite(BUZZER_PIN, HIGH);
        lcd.setCursor(0, 0);
        lcd.print("State: DISTRACT ");
        lcd.setCursor(0, 1);
        lcd.print("  !!! ALERT !!!  ");
      }
    } else {
      Serial.print("HTTP Error: ");
      Serial.println(httpCode);
    }
    http.end();
  }
  delay(2000); // Poll every 2 seconds
}

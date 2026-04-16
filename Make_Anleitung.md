# ⚙️ Zero-Click Agency: Make.com Setup Guide

Die App feuert alle Formulardaten einfach an **Make.com**. Damit die App im Browser die coolen Ergebnisse anzeigt, müssen deine beiden Make-Szenarien nach der KI-Generierung immer eine `Webhook Response` in einem bestimmten JSON-Format zurückschicken!

Hier sind die exakten Prompts, die du in die OpenAI-Module kopieren musst.

---

## 🎨 Szenario 1: Der Branding Generator

Wird getriggert, wenn du auf "Generieren" klickst.

### 1. Custom Webhook (Trigger)
- Nenne ihn "Agency OS - Branding Generator".
- Setze die Webhook-URL in den App-Einstellungen ein.

### 2. OpenAI (ChatGPT) Modul (Action)
- Füge das Modul **OpenAI (ChatGPT) -> Create a Chat Completion** hinzu.
- **Model:** `gpt-4o` (oder gpt-4o-mini).
- **Messages / System Prompt:**
  ```text
  Du bist ein weltklasse Art Director und Markenstratege. 
  Generiere ein Branding-Konzept basierend auf den folgenden Daten, die du erhältst.
  
  WICHTIG: ANTWORTE NUR UND AUSSCHLIESSLICH IN REINEM JSON! Nutze das "JSON Object" Response Format. Binde exakt dieses Format ein:
  {
    "colors": [
      { "name": "Primary Name", "hex": "#HEXCODE", "role": "primary" },
      { "name": "Secondary Name", "hex": "#HEXCODE", "role": "secondary" }
    ],
    "typography": {
      "primary": "Google-Font Name",
      "secondary": "Google-Font Name",
      "reasoning": "Warum diese Schriften perfekt sind"
    },
    "brandVoice": {
      "adjectives": ["Wort1", "Wort2", "Wort3"],
      "tone": "Details zur Tone of Voice...",
      "doList": ["Mach dies"],
      "dontList": ["Lass das"]
    },
    "taglines": ["Slogan 1", "Slogan 2", "Slogan 3"],
    "logoPrompt": "Ein extrem detaillierter englischer Prompt für einen Image-Generator wie Midjourney.",
    "brandPersonality": "Zusammenfassung der Persönlichkeit."
  }
  ```
- **Messages / User Message:** Wähle hier die Variablen aus dem Webhook (`Name`, `Branche`, `Audience` etc.) und baue sie zusammen.

### 3. Webhook Response (Ende)
- Füge **Webhooks -> Webhook Response** hinzu.
- **Status:** `200`
- **Body:** Den generierten Output aus dem OpenAI Modul einfügen. (Die App braucht exakt dieses generierte JSON).

---

## 🕵️ Szenario 2: Der Website Auditor (Scraper)

Scanne Websites, erkenne Fehler per Screenshot und texte Pitch-E-Mails.

### 1. Custom Webhook (Trigger)
- Nenne es "Agency OS - Website Audit".
- Kopiere die Webhook-URL in die App-Einstellungen unter "Make Webhook (Audit)".

### 2. OpenAI (ChatGPT) Vision Modul (Action)
- Füge das Modul **OpenAI (ChatGPT) -> Analyze Images (Vision)** hinzu.
- **Model:** `gpt-4o`
- **Messages / Prompt:** (Rolle: User)
  ```text
  Du bist ein Experte für Conversion-Rate-Optimierung und furchtloser Sales-Stratege.
  Im Anhang ist ein Screenshot einer Website (URL: {{url}}).
  1. Finde brutal ehrliche Design-Fehler oder Conversion-Killer.
  2. Schreibe eine sehr kurze, freche aber ultra-professionelle Kaltakquise E-Mail auf Deutsch an den C-Level, um unsere Agenturfunktionen (Brandings & Websites) zu pitchen.
  
  WICHTIG: Antworte AUSSCHLIESSLICH als gültiges JSON (Response Format: JSON Object).
  {
    "flaws": [
      "Erster Fehler auf dem Screenshot...",
      "Zweiter Fehler...",
      "Dritter Fehler..."
    ],
    "pitch": "Hallo [Name],\n\nich war gerade auf eurer Website..."
  }
  ```
- **Image URL:** Wähle hier die Variable `imageBase64` (*wichtig: Make.com kann Base64 direkt lesen, du musst 'Image URL' im OpenAI Modul so einstellen, dass es Text/Base64 akzeptiert*).

### 3. Webhook Response (Ende)
- Füge **Webhooks -> Webhook Response** hinzu.
- **Status:** `200`
- **Body:** Den puren Output aus dem OpenAI-Vision Schritt.

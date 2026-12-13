# Wurfklub

Ein Würfelspiel für zwei bis acht Personen mit React, Vite und MQTT. Ein Browser verwaltet den Tisch. Alle anderen folgen dem Einladungslink und melden sich mit dem gemeinsamen Tischcode an. Ein lokaler Modus funktioniert ohne MQTT.

## Entwicklung

Mit Node 22 und npm die Befehle `npm ci`, `npm test` und `npm run dev` ausführen. Für die Veröffentlichung `npm run build` verwenden. Das Verzeichnis `docs` enthält den statischen Build für GitHub Pages (main, /docs). Zum Testen des Builds `npx vite preview` verwenden.

## Online spielen

Der Gastgeber muss die Seite offen lassen. Die Rückkehr an den Tisch funktioniert über denselben Link mit demselben Browserprofil und erhaltenem lokalen Speicher. Pro Profil und Raum gibt es einen Sitzplatz. Die Spielstände werden beim Gastgeber im lokalen Speicher abgelegt.

Der öffentliche EMQX-Testbroker überträgt mit AES-GCM verschlüsselte Nachrichten. Raumlink und Code nur mit Mitspielern teilen. Der vierstellige Code ist eine einfache Hürde im Browser. Er schützt weder vor erratenen Codes noch vor Manipulation durch Mitspieler. Der Broker kann ausfallen oder durch Netzfilter blockiert werden. Für einen eigenen MQTT-Broker beim Build VITE_BROKER auf eine WSS-Adresse setzen.

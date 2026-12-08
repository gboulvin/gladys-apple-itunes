# Apple iTunes

iTunes am PC steuern: Wiedergabe, Pause, Lautstärke, aktueller Titel und Playlists.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Apple iTunes** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Die Integration spricht mit dem Server [itunes-api](https://github.com/maddox/itunes-api), der auf dem Windows-PC mit iTunes installiert wird (gleiches Netzwerk wie Gladys, nur lokal, kein Konto).

1. Starten Sie itunes-api auf dem PC (standardmäßig Port 8181).
2. Geben Sie im Tab **Konfiguration** die Adresse des PCs und den Port ein und speichern Sie.
3. Klicken Sie auf **Verbindung testen**.

## Verwendung

Fügen Sie das Gerät **iTunes** hinzu: Wiedergabestatus, Lautstärke, Stummschaltung, Zurück/Weiter, Titel, Interpret und Album. Gladys fragt es jede Minute ab und aktualisiert es direkt nach jedem Befehl.

## Szenen und Dashboards

- **Auslöser**: _Titel gewechselt_ (Variablen `title`, `artist`, `album`) und _Wiedergabestatus geändert_ (Filter Wiedergabe / Pause / Stopp).
- **Aktionen**: _Wiedergabe steuern_ (Abspielen, Pause, Weiter, Zurück), _Lautstärke einstellen_ (0-100) und _Playlist abspielen_ (nach Name).
- **Widget**: _iTunes läuft gerade_ zeigt Status, Titel und Lautstärke mit den Tasten Zurück / Abspielen / Pause / Weiter.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-apple-itunes/issues).

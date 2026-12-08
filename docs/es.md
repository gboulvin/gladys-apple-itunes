# Apple iTunes

Controle iTunes en su PC: reproducción, pausa, volumen, pista actual y listas.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Apple iTunes** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

La integración habla con el servidor [itunes-api](https://github.com/maddox/itunes-api), que se instala en el PC con Windows donde corre iTunes (misma red que Gladys, solo local, sin cuenta).

1. Inicie itunes-api en el PC (puerto 8181 por defecto).
2. En la pestaña **Configuración**, introduzca la dirección del PC y el puerto, y guarde.
3. Haga clic en **Probar la conexión**.

## Uso

Descubra el dispositivo **iTunes**: estado de reproducción, volumen, silencio, anterior/siguiente, título, artista y álbum. Gladys lo consulta cada minuto y lo actualiza justo después de cada comando.

## Escenas y paneles

- **Disparadores**: _Pista cambiada_ (variables `title`, `artist`, `album`) y _Estado de reproducción cambiado_ (filtro reproducción / pausa / detenido).
- **Acciones**: _Controlar la reproducción_ (reproducir, pausa, siguiente, anterior), _Ajustar el volumen_ (0-100) y _Reproducir una lista_ (por nombre).
- **Widget**: _iTunes en reproducción_ muestra el estado, la pista y el volumen, con botones anterior / reproducir / pausa / siguiente.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-apple-itunes/issues).

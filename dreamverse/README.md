# DREAMVERSE

## Folder layout (keep it exactly like this)
    dreamverse/
    ├── index.html               page and interface
    ├── css/style.css            styling
    ├── js/config.js             your text and certificate links
    ├── js/world.js              islands, bridges, portals, scenery
    ├── js/main.js               character, controls, camera
    └── assets/models/Soldier.glb   3D player (included)

## Run it
Don't double-click index.html: browsers block model loading from file://.
In this folder run `python -m http.server 8000`, then open http://localhost:8000
(or use the "Live Server" extension in VS Code). Internet is needed for Three.js and fonts.

## Certificates
Copy your seven PDFs into assets/certificates/ with these exact names (capitals and spaces matter):
    Dharani Dharani.pdf
    1-8a2f3eeb-f94a-402e-973a-5cc85c759126.pdf
    Networking_Basics_certificate_dharani120107-gmail-com_2b4a134a-52fd-4193-95e3-88ae3923ef24.pdf
    M Dharani - Certificate.pdf
    Dharani M - Certificate.pdf
    LinuxUnhatchedUpdate20250827-32-lf7tf3.pdf
    NetworkingBasicsUpdate20250830-31-5nzt42.pdf

## Publish
Upload the folder contents to a GitHub repository and enable Settings > Pages.

## Character
Soldier.glb comes from the three.js examples (a Mixamo character). Check the source terms before reuse.
It has Idle, Walk and Run clips; the jump pose is made in code.
To swap models, use a GLB with clips named Idle, Walk, Run (and optionally Jump),
then adjust the path, facing rotation and scale in js/main.js.

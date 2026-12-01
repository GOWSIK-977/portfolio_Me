SATURN — REFERENCE-DIMENSION MODEL

Open Saturn_Viewer.html in a WebGL 2 browser. It is self-contained and works offline. Drag to orbit, scroll to zoom, switch sunlight/studio fill, or start accelerated cloud rotation. The embedded GLB download matches Saturn.glb.

Import Saturn.glb in Blender via File > Import > glTF 2.0. It contains a textured oblate planet and flat translucent ring geometry, with the texture embedded. External engines need appropriate lighting and alpha blending. Ring shadows in the HTML are custom analytic shader effects, not baked into the GLB. HTML rendering uses analytic intersections of the same reference ellipsoid and ring plane for smooth silhouettes and mutual shadows. No external dependencies are loaded.

ACCURACY
Equatorial radius: 60,268 km. Polar radius: 54,364 km. Model equatorial radius: 1 unit. North: +Y. Rings: XZ equatorial plane. The camera is a chosen presentation view, not an ephemeris. Axial obliquity is not applied separately because no orbital reference plane is included.

Ring radii from NASA's fact sheet (km from center): D 66,900–74,510; C 74,658–91,975; B 91,975–117,507; Cassini division 117,507–122,340; A 122,340–136,780. The Cassini division is rendered faintly populated, not completely empty. D ring is effectively invisible at this scale. Fine radial bands, colors and density profiles are visual approximations within broad optical-depth ranges. F/G/E rings, small gaps/ringlets, spokes, moons and individual particles are omitted. Rings are modeled with zero thickness at whole-planet scale. No claim of a fully physically exact simulation is made.

Cloud texture: Björn Jónsson's 2880 x 1440 map assembled from Cassini southern-hemisphere observations in September 2004 and Voyager 2 northern-hemisphere observations. Original imagery NASA/JPL/Space Science Institute. The map includes synthetic green, color adjustments and image cleanup by the map author. It is an observationally based historical composite, not a current global photograph or calibrated spectral albedo. UV coordinates use planetographic latitude as specified by the map author. Cloud evolution is not simulated. Viewer rotation is accelerated; lighting and display exposure are presentation choices.

SOURCES AND CREDIT
Map and processing notes: https://bjj.mmedia.is/data/saturn/index.html
Map image: https://bjj.mmedia.is/data/saturn/saturn.jpg
Planet dimensions: https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html
Ring boundaries: https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html
Retain the original map credit when reusing the model. Consult the map author for redistribution/licensing beyond this supplied project.

Rebuild: install numpy and run python build_saturn.py with the source files and JPEG together. The HTML and GLB themselves do not require Python.

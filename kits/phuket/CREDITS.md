# แหล่งข้อมูลชุดภูเก็ต

Three.js r160 ใช้สัญญาอนุญาต [MIT](three-LICENSE.txt) เครื่องมือสร้างเกมมีไฟล์นี้รวมอยู่ด้วย

ปั้นองค์พระจากรูปทรงสามมิติด้วยโค้ดตามภาพถ่าย สัดส่วนและรอยพับเป็นการประมาณ  อ้างอิงท่าทางและฐานจาก [Phuket 101](https://www.phuket101.net/phuket-big-buddha/) [ภาพด้านข้าง](https://oneyearinthailand.com/uploads/postcontent/16046/images/BIG-BUDDHA-13.jpg) และ [ภาพมุมสูง](https://static.amarintv.com/images/upload/editor/source/RAY/2024/421937.jpg) รายละเอียดลาน อาคาร ท่าเรือ สนามบินและประภาคารจัดขึ้นเพื่อฉากนี้ ตำแหน่งดวงอาทิตย์ ดวงจันทร์และเมฆจัดตามแสงที่ต้องการในแต่ละช่วงเวลา

ข้อมูลถนน 20,904 ช่วงในพื้นที่ที่ดึงมามี 1,337 ช่วงที่ระบุจำนวนเลนไว้ ใช้ชื่อถนน ทิศทางเดียวและจำนวนเลนที่มีใน OpenStreetMap ส่วนที่ไม่มีจำนวนเลนใช้ค่าประมาณตามประเภทถนนและทิศทางเดินรถ ทางเท้า สีขอบทาง ตำแหน่งป้าย ไฟ เครื่องหมายจราจรและรอบสัญญาณจำลอง การเลี้ยวและการหยุดของรถใช้เส้นทางสั้น ๆ ที่วนซ้ำ รถอาจซ้อนกันบางจุด ใช้สำหรับดูฉากเท่านั้น

วัสดุเรือและอาคารใช้แผนที่สีและนอร์มัลจาก Poly Haven ภายใต้ [CC0](https://polyhaven.com/license) ได้แก่ [ไม้](https://polyhaven.com/a/wood_planks_dirt) · [ปูน](https://polyhaven.com/a/worn_cracked_plaster) · [กระเบื้อง](https://polyhaven.com/a/clay_roof_tiles_02) · [สังกะสี](https://polyhaven.com/a/worn_corrugated_iron)

ผิวดินและแผนที่นอร์มัลจาก [Poly Haven CC0](https://polyhaven.com/license) ได้แก่ aerial_grass_rock, aerial_asphalt_01, coast_sand_01 และ rocky_terrain_02 ใช้ผสมกับข้อมูลพื้นที่จริง คลื่นดัดแปลงจาก sea.glsl และ waves.glsl จากโปรเจกต์ Sainam / Similan โดยใช้ระยะจากฝั่งภูเก็ต ความลึกและแนวปะการังเป็นภาพจำลอง

Contains modified Copernicus Sentinel data (2025) · [Sentinel-2 L2A COGs](https://registry.opendata.aws/sentinel-2-l2a-cogs/) 47PMK วันที่ 2 ก.พ. และ 24 มี.ค. กับ 47NMJ วันที่ 20 ม.ค. 4 มี.ค. และ 24 มี.ค. 2025 ปรับพิกัดและลดเมฆ ผสมสีพื้นดินกับภาพที่สร้างจากความสูงและการใช้ที่ดิน เหลือเมฆเล็กน้อย ข้อมูลต่างช่วงเวลา สีและรูปทรงอาคารเป็นแบบจำลอง

ใช้ Terrain Tiles (Mapzen, SRTM โดย USGS) N07E098 และ N08E098 จาก [AWS](https://registry.opendata.aws/terrain-tiles/) และ [ESA WorldCover 2021 v200](https://doi.org/10.5281/zenodo.7254221) N06E096 ภายใต้ [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ดาวน์โหลด 18 ธ.ค. 2569

Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. ข้อมูลผ่านการลดความละเอียด กรองเกาะและชายฝั่ง ปรับสี สร้างเงา และขยายความสูงประมาณห้าเท่า ความลึกทะเล ส่วนสูงอาคาร จุดสังเกต และการเดินทางเป็นภาพจำลองเพื่อการชม

แนวถนน © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) ภายใต้ [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ผ่าน [Geofabrik](https://download.geofabrik.de/asia/thailand.html) ชุดวันที่ 17 ธ.ค. 2569 คัดเส้นทางหลัก ซอย ทางบริการ และถนนคนเดิน ใช้ความกว้างประมาณตามประเภทถนน

ขอบอาคารจาก [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) ตาม [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/) ไทล์ 132221211 และ 132221300 ข้อมูลมาจากการตรวจอาคารด้วยภาพถ่าย อาจตกหล่นหรือรวมหลายหลังเป็นอาคารเดียว มีการปัดพิกัด กรองอาคารที่มีจุดศูนย์กลางบนถนน และปรับแนวอาคารที่ทับถนนกับทางเท้า 24,260 แห่งก่อนสร้างโมเดล ความสูง สี หน้าต่างและรูปทรงหลังคาเป็นการประมาณ
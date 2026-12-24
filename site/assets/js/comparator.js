/* Comparador de 73 variedades de granada. Solo se activa en las páginas que incluyen #cmp-grid. */
(function () {
  if (!document.getElementById("cmp-grid")) return;
  var currentLang = document.documentElement.lang === "en" ? "en" : "es";
/* ---------- Comparador de variedades de granada ----------
   Datos: los mismos 73 registros verificados del comparador
   (cada tarjeta enlaza su fuente; null = sin dato verificado).
   [nombre, origen, inicio, fin, ventana_es, ventana_en, piel_es, piel_en,
    arilos_es, arilos_en, sabor_es, sabor_en, semilla, rasgo_es, rasgo_en,
    fuente, esFertviher] */
var CMP_V = [
["Supreme","España (Fertviher, Elche)",8.5,10,"Mediados ago – finales sep","Mid-Aug – late Sep","Roja","Red",null,null,"Dulce","Sweet",null,"Variedad temprana de Fertviher que abre la campaña","Early Fertviher variety that opens the season","https://www.freshplaza.com/north-america/article/9222125/sweet-black-pomegranate-black-candy-to-be-launched-soon/",1],
["Black Candy R36","España (Fertviher, Elche)",10,11.2,"Finales sep – principios nov","Late Sep – early Nov","Negra, púrpura al madurar","Black, turning purple when ripe","Rojo intenso","Deep red","Dulce, muy jugosa","Sweet, very juicy","blanda/pequeña","Piel negra todo el ciclo; fruto mediano tipo Acco pero más dulce","Black skin throughout growth; medium Acco-sized fruit, sweeter","https://www.freshplaza.com/north-america/article/9222125/sweet-black-pomegranate-black-candy-to-be-launched-soon/",1],
["Mollar de Elche","España (Elche)",10,12,"Finales sep – finales nov","Late Sep – late Nov","Rojiza sobre fondo crema","Reddish over cream ground","Rojo oscuro","Dark red","Dulce, poco ácida","Sweet, low acid","blanda","DOP desde 2016; la más cultivada en España, consumo en fresco","PDO since 2016; most grown in Spain, for fresh eating","https://rosalandia.com/arboles-frutales/arboles-frutales-granado",0],
["Valenciana","España (Valencia)",8,9.5,"Principios ago – mediados sep","Early Aug – mid-Sep","Rosa intenso","Intense pink","Rosa claro","Light pink","Dulce","Sweet","blanda","Grupo temprano español; precios altos por escasez","Early Spanish group; high prices due to scarcity","https://sfttmurcia.es/comportamiento-agronomico-y-caracterizacion-de-siete-variedades-de-granado-en-la-comarca-de-la-huerta-de-murcia/",0],
["Purple Queen","España (Caliplant)",8.5,10,"Mediados ago – finales sep","Mid-Aug – late Sep","Rojo oscuro, casi púrpura","Dark red, almost purple","Rojo intenso","Striking red","Dulce","Sweet","semiblanda","Extra-temprana protegida (CPVO 49181), 300–350 g","Extra-early protected variety (CPVO 49181), 300–350 g","https://www.freshplaza.com/north-america/article/195296/New-Purple-Queen-pomegranate-receives-CPVO-protection/",0],
["Wonderful","EE. UU. (Florida/California)",10,12,"Octubre – noviembre","October – November","Roja a rojo púrpura","Red to purple-red","Rojo a rojo oscuro","Red to dark red","Agridulce","Sweet-tart","media-dura","Referencia comercial mundial; zumo y fresco, buena conservación","World commercial standard; juice and fresh, stores well","https://ucanr.edu/site/fruit-nut-research-information-center/pomegranate-scion-rootstock-selection",0],
["Granada","EE. UU. (California, 1966)",8,9.5,"Agosto – septiembre","August – September","Rojo oscuro sangre","Dark blood-red","Rojo profundo","Deep red","Dulce, menos ácida que Wonderful","Sweet, less tart than Wonderful",null,"Mutación de yema de Wonderful; madura ~1 mes antes","Bud sport of Wonderful; ripens ~1 month earlier","https://ucanr.edu/site/fruit-nut-research-information-center/pomegranate-scion-rootstock-selection",0],
["Early Wonderful","EE. UU. (California)",9,10.5,"Septiembre – mediados oct","September – mid-Oct","Rojo profundo, piel fina","Deep red, thin skin",null,null,"Buen sabor","Good flavour",null,"Tipo Wonderful unas 2 semanas más temprano","Wonderful type about two weeks earlier","https://sowandtellapp.com/plants/pomegranate/",0],
["Angel Red (Smith)","EE. UU. (California)",8.8,10,"Finales ago – septiembre","Late Aug – September","Rojo vivo","Vivid red","Rojo brillante","Bright red","Agridulce, muy jugosa","Sweet-tart, very juicy","blanda","De las de mayor contenido en zumo; ideal para zumo","Among the highest juice content; ideal for juicing","https://thepatentgarden.com/patents/pomegranate-tree-denominated-smith-pp16578",0],
["Eversweet","EE. UU. (California)",9,10.5,"Septiembre – mediados oct","September – mid-Oct","Rosa y amarilla","Pink and yellow","Rosa claro / rojo claro","Light pink / light red","Muy dulce, poca acidez","Very sweet, low acid","blanda","Zumo claro que no mancha; casi sin semilla","Clear non-staining juice; nearly seedless","https://sowandtellapp.com/plants/pomegranate/",0],
["Ariana","EE. UU. / Asia Central",10,10.5,"Finales sep – mediados oct","Late Sep – mid-Oct","Rojo vivo","Vivid red","Rojo oscuro","Dark red","Agridulce intenso","Sweet, punchy sweet-tart","blanda","Considerada de las mejores en sabor","Rated among the best tasting","https://gardenoracle.com/images/punica-granatum.html",0],
["Kashmir Blend",null,null,null,null,null,"Roja con tinte amarillo-verdoso","Red with yellowish-green tinge","Rojo oscuro","Dark red","Ácida a agridulce","Tart to sour","media-dura","Buena para cocinar, sobre todo con proteínas","Good for cooking, especially with proteins","https://www.gardeningknowhow.com/edible/fruits/pomegranate/varieties-of-pomegranate.htm",0],
["Parfianka","Turkmenistán",10,11,"Finales sep – finales oct","Late Sep – late Oct","Roja","Red","Rojo brillante","Bright red","Agridulce, vinoso","Sweet-tart, wine-like","blanda","De las mejores en sabor; semilla muy pequeña comestible","Among the best tasting; very small edible seeds","https://sowandtellapp.com/plants/pomegranate/",0],
["Desertnyi","Turkmenistán",10,12,"Octubre – noviembre","October – November","Naranja claro / roja al madurar","Light orange / red when fully ripe","Rojo oscuro","Dark red","Agridulce con nota cítrica","Sweet-tart with citrus note","blanda","Sabor comparado con zumo de naranja","Flavour compared to orange juice","https://cultivar.guide/pomegranate",0],
["Salavatski","Turkmenistán/Rusia",10,11.5,"Octubre – otoño tardío","October – late fall","Amarilla con rubor rosa","Yellow with pink blush","Rosa claro a rojo","Light pink to red","Semidulce","Semi-sweet","dura","Muy resistente al frío (hasta ~-18 °C)","Very cold-hardy (to about 0 °F)","https://americangardener.net/types-of-pomegranates/",0],
["Kazake","Uzbekistán",9,11,"Septiembre – octubre","September – October","Amarilla","Yellow","Rosa claro a rojo","Light pink to red","Agridulce","Sweet-tart","dura","Resistente al frío, porte compacto","Cold-hardy, compact habit","https://cultivar.guide/pomegranate",0],
["Afganski","Afganistán/Asia Central",10,11,"Octubre","October","Amarillo-rosa","Yellow-pink","Rojo oscuro","Dark red","Agridulce","Sweet-tart","blanda","Tipo ruso resistente al frío (R26)","Cold-hardy Russian type (R26)","https://sowandtellapp.com/plants/pomegranate/",0],
["Vkusnyi","Asia Central (USDA)",null,null,null,null,null,null,null,null,"Muy dulce (20,5 °Brix en ensayo USDA)","Very sweet (20.5 °Brix in USDA trial)",null,"Mayor °Brix entre 20 accesiones USDA evaluadas","Highest TSS among 20 USDA accessions evaluated","http://journals.ashs.org/view/journals/hortsci/61/6/article-p1168.xml",0],
["Acco (Akko)","Israel",8.8,10,"Finales ago – finales sep","Late Aug – late Sep","Rojo brillante","Bright red","Rojo","Red","Dulce","Sweet","blanda","Temprana israelí, no necesita otoño largo","Early Israeli variety, needs no long autumn","https://agris.fao.org/search/en/providers/122535/records/65de375963b8185d9ca79aa5",0],
["Emek","Israel",8.5,9.5,"Mediados ago – mediados sep","Mid-Aug – mid-Sep","Rosa oscuro a roja","Dark pink to red","Rojo","Red","Dulce","Sweet",null,"Temprana patentada (PP21,907), fruto mediano","Early patented variety (PP21,907), medium fruit","https://patents.justia.com/patent/PP21907",0],
["Shani (Shani-Yonay)","Israel",8.7,9.5,"Finales ago – mediados sep","Late Aug – mid-Sep","Rojo brillante","Bright red","Rojo brillante","Bright red","Dulce","Sweet","blanda","Temprana y productiva, consumo en fresco","Early and productive, for fresh market","https://www.lomesuperfruit.com/en/pomegranate.html",0],
["Hershkovitz","Israel",null,null,null,null,null,null,null,null,"Ácida","Sour","dura","Una de las tres comerciales clásicas de Israel","One of Israel's three classic commercial cultivars","https://www.researchgate.net/figure/Fruit-characteristics-and-yield-of-pomegranate-cultivars-Wonderful-Acco-and-Herskovitz_tbl2_270708398",0],
["116 (P.G.116-17)","Israel",9.8,10.5,"Finales sep – principios oct","Late Sep – early Oct","Rojo intenso","Strong red","Rojo oscuro","Dark red","Ácida","Sour",null,"Selección israelí de color intenso; alta acidez","Israeli selection with intense colour; high acidity","https://volcaniarchive.agri.gov.il/skn/en/c6/e21802/Scientific_Publication/Improving_pomegranate_cultivars_in_Israel",0],
["Manfalouty","Egipto (Assiut)",9.5,10.5,"Segunda mitad sep – principios oct","Second half of Sep – early Oct",null,null,null,null,"Buen sabor para fresco","Good taste for fresh market",null,"Principal variedad local egipcia; alto % de arilos (59%)","Main Egyptian local cultivar; high aril % (59%)","https://mail.idosi.org/jhsop/12(3)20/3.pdf",0],
["Hicaznar","Turquía (Antalya)",10,12.5,"Octubre – mediados dic","October – mid-Dec","Rojo oscuro","Dark red","Rojo oscuro","Dark red","Agridulce","Sour-sweet","intermedia","Variedad de exportación turca, fruto grande","Turkish export variety, large fruit","https://www.hatipoglutarim.com/turkish-pomegranate-export-hicaznar-varieties-season-and-supply/",0],
["Silifke Aşısı","Turquía (Mersin)",null,null,null,null,"Roja","Red","Rojo","Red","Agridulce","Sour-sweet","intermedia","Regional turca, lado ácido","Turkish regional variety, tart side","https://www.researchgate.net/publication/282673073_THE_POMEGRANATE_GENETIC_RESOURCES_IN_TURKEY",0],
["Zivzik","Turquía (Siirt)",null,null,null,null,"Rosa a verde","Pink to green","Rosa a rosa oscuro","Pink to dark pink","Agridulce","Sour-sweet","dura","Local histórica, arilos grandes, se conserva ~6 meses","Historic local variety, large arils, stores ~6 months","https://www.researchgate.net/publication/332141334_Phenotypic_and_biochemical_parameters_within_historical_zivzik_pomegranate_cultivar",0],
["Bhagwa","India",null,null,"170–190 días desde floración","170–190 days from flowering","Rojo azafrán brillante","Glossy saffron-red","Rojo oscuro","Dark red","Dulce","Sweet","blanda","Estándar de exportación indio, piel gruesa","Indian export standard, thick rind","https://pomegranatecultivation.com/pomegranate-varieties/",0],
["Ganesh","India",null,null,"150–155 días desde floración","150–155 days from flowering","Amarillenta con tinte rojo","Yellowish with red tinge","Rosa claro","Light pink","Dulce suave","Mild sweet","blanda","Clásica india, progenitora de híbridos modernos","Classic Indian cultivar, parent of modern hybrids","https://pomegranatecultivation.com/pomegranate-varieties/",0],
["Mridula","India",null,null,"135–140 días desde floración","135–140 days from flowering","Rojo oscuro","Dark red","Rojo sangre","Blood-red","Agridulce equilibrada","Balanced sweet-sour","muy blanda","Arilos oscuros con semilla muy blanda, ~250 g","Dark arils with very soft seeds, ~250 g","https://pomegranatecultivation.com/pomegranate-varieties/",0],
["Phule Arakta","India",null,null,"130–140 días desde floración","130–140 days from flowering","Rojo oscuro brillante","Deep red glossy","Rojo oscuro","Dark red","Dulce","Sweet","muy blanda","Precoz, buena conservación","Early bearing, good keeping quality","https://pomegranatecultivation.com/pomegranate-varieties/",0],
["Ruby","India",null,null,"170–175 días desde floración","170–175 days from flowering","Marrón rojiza con vetas verdes","Reddish-brown with green streaks","Rojo intenso","Bold red","Dulce (16 °Brix)","Sweet (16 °Brix)","blanda","Híbrido múltiple; 72% zumo","Multiple hybrid; 72% juice","https://arowest.com/fruits/pomegranate/varieties/ruby/",0],
["Kandahari","Afganistán (Kandahar)",null,null,null,null,"Rojo oscuro","Deep red","Rojo sangre","Blood-red","Agridulce","Sweet-acidic","dura","Principal variedad de exportación afgana, >300 g","Main Afghan export variety, >300 g","https://epubs.icar.org.in/index.php/IJAgS/article/download/124062/48568/340653",0],
["Malas-e Saveh","Irán (Saveh)",null,null,null,null,"Rosa pálido amarillenta","Pale pinkish-yellow","Rojo oscuro","Deep red","Agridulce, predominio dulce","Sweet-sour, mostly sweet","blanda","La más famosa de Irán; exportación en fresco y zumo","Iran's most famous; fresh export and juice","https://asllmarket.com/buy/iranian-pomegranate-products",0],
["Rabab-e Neyriz","Irán (Neyriz)",null,null,null,null,"Roja brillante, piel gruesa","Brilliant red, thick peel","Rojo rubí","Ruby-red","Ácida-dulce","Sour-sweet",null,"Buena conservación; zumo, pasta y exportación","Good keeping; juice, paste and export","https://asllmarket.com/buy/iranian-pomegranate-products",0],
["Tunisian Soft-Seed","Túnez / China",9.5,10,"Mediados – finales sep (Henan)","Mid–late Sep (Henan)","Roja","Red","Rojo rubí","Ruby-red","Dulce, ~17 °Brix","Sweet, ~17 °Brix","muy blanda","Semilla comestible sin escupir; muy popular en China","Edible seeds, no spitting; very popular in China","https://www.freshplaza.com/north-america/article/2161631/china-tunisian-soft-seed-pomegranates-increase-sales/",0],
["Gabsi","Túnez (Gabès)",9.5,12,"Finales sep – diciembre","Late Sep – December","Roja","Red","Rosa-rojo","Pink-red","Dulce","Sweet","blanda","Variedad comercial tunecina, DOP Grenades de Gabès","Tunisian commercial variety, Gabès PDO","https://agris.fao.org/search/en/providers/122535/records/65de426163b8185d9ca7d7d2",0],
["Dente di Cavallo","Italia (Sicilia)",10,12,"Octubre – noviembre","October – November","Amarillo rojiza","Reddish-yellow","Rojo rubí vivo, muy grandes","Vivid ruby-red, very large","Dulce equilibrada","Sweet, balanced","media","Arilos enormes tipo 'diente de caballo'; fresco premium","Huge 'horse-tooth' arils; premium fresh","https://pmc.ncbi.nlm.nih.gov/articles/PMC11434734/",0],
["Mely", "España (Caliplant, Murcia)", 9.5, 10.5, "Mitad sep – mitad oct", "Mid-Sep – mid-Oct", "Rojo intenso", "Intense red", "Rojo", "Red", "Semiácida, acidez baja, mucho zumo", "Semi-acid, low acidity, very juicy", "blanda/pequeña", "Temprana roja de 375–450 g; aguanta en el árbol hasta mitad de octubre", "Early red variety, 375–450 g; holds on tree until mid-October", "https://www.viveroscaliplant.com/mely/", 0],
["MR-100 (Mollar Roja)", "España (Caliplant)", 10, 11, "Primera semana oct – finales oct", "First week of Oct – late Oct", null, null, "Rojizo / rosado", "Reddish / pinkish", "Dulce", "Sweet", "blanda", "Media estación, ~400 g, hasta 40.000 kg/ha; título comunitario UE (2017)", "Mid-season, ~400 g, up to 40,000 kg/ha; EU CPVR title (2017)", "https://www.infoagro.com/noticias/2017/genesis_innovation_group_registra_dos_nuevas_variedades_de_granada_en_.asp", 0],
["Kingdom", "España (Caliplant, Murcia)", 10.7, 12, "Tercera semana oct – finales nov", "Third week of Oct – late Nov", "Rojo oscuro a granate", "Dark red to garnet", "Rojo oscuro", "Dark red", "Semiácida, menor acidez de su gama; alto Brix", "Semi-acid, lowest acidity of its range; high Brix", "media", "Tardía premium de 500–600 g; registro definitivo feb 2017", "Late premium variety, 500–600 g; definitive registration Feb 2017", "https://www.freshplaza.es/spain/article/9781392/la-demanda-actual-de-granada-kingdom-es-muy-superior-a-la-oferta/", 0],
["Dolce Vega", "España (Caliplant, Murcia)", null, null, null, null, "Roja intensa", "Intense red", null, null, "Semiácida, sabor equilibrado", "Semi-acid, balanced flavour", "blanda", "Temprana nueva del programa Kingdom; excelente poscosecha", "New early selection from the Kingdom programme; excellent postharvest", "https://www.freshplaza.es/spain/article/9781392/la-demanda-actual-de-granada-kingdom-es-muy-superior-a-la-oferta/", 0],
["Earlyful", "España (Nurfruits)", 8.5, 9.5, "Temprana, desde mediados ago", "Early, from mid-Aug", "Amarillo anaranjado a rojizo (grupo)", "Orange-yellow to reddish (group)", "Rojo", "Red", "Dulce", "Sweet", null, "Precoz y productiva, porte vertical; fruto pequeño (~79 mm)", "Early and productive, upright habit; small fruit (~79 mm)", "https://www.carm.es/web/descarga?ARCHIVO=19OHM1_5_Granado.pdf&ALIAS=ARCH&IDCONTENIDO=163452&IDTIPO=60", 0],
["Sugarful", "España (Nurfruits)", 10, 11, "Media estación, desde principios oct", "Mid-season, from early Oct", "Amarillo anaranjado a rojizo (grupo)", "Orange-yellow to reddish (group)", "Rojo", "Red", "Dulce; la más ácida del ensayo de Murcia", "Sweet; most acidic in the Murcia trial", null, "Muy productiva y compacta; ~387 g", "Very productive and compact; ~387 g", "https://www.carm.es/web/descarga?ARCHIVO=19OHM1_5_Granado.pdf&ALIAS=ARCH&IDCONTENIDO=163452&IDTIPO=60", 0],
["Bigful", "España (Nurfruits)", 10, 11, "Media estación, desde principios oct", "Mid-season, from early Oct", "Amarillo anaranjado a rojizo (grupo)", "Orange-yellow to reddish (group)", "Rojo", "Red", "Dulce", "Sweet", null, "Fruto grande (~405 g, 87–95 mm)", "Large fruit (~405 g, 87–95 mm)", "https://www.carm.es/web/descarga?ARCHIVO=19OHM1_5_Granado.pdf&ALIAS=ARCH&IDCONTENIDO=163452&IDTIPO=60", 0],
["Lateful", "España (Nurfruits)", 11, 12, "Tardía, recolección en noviembre", "Late, harvested in November", "Amarillo anaranjado a rojizo (grupo)", "Orange-yellow to reddish (group)", "Rojo", "Red", "Dulce", "Sweet", null, "Muy vigorosa, porte vertical", "Very vigorous, upright", "https://www.carm.es/web/descarga?ARCHIVO=19OHM1_5_Granado.pdf&ALIAS=ARCH&IDCONTENIDO=163452&IDTIPO=60", 0],
["Iliana", "España (IVIA, Valencia)", 8, 9.2, "Agosto – primera semana sep", "August – first week of Sep", "Roja", "Red", "Roja", "Red", "Dulce, altos °Brix", "Sweet, high Brix", "semiblanda", "Temprana roja y dulce, 316 g; título OEVV 002801 (2018)", "Early red and sweet, 316 g; OEVV title 002801 (2018)", "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2018-2391", 0],
["Rugalate", "España (IVIA, Valencia)", 10, 11, "Octubre (tardía)", "October (late)", "Rojo brillante", "Bright red", "Roja", "Red", "Dulce, buen zumo", "Sweet, good juice", "semiblanda", "Tardía roja y dulce, 351 g; título OEVV 002803 (2018)", "Late red and sweet, 351 g; OEVV title 002803 (2018)", "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2018-2391", 0],
["Crucial", "España (IVIA/Cambayas)", null, null, null, null, null, null, null, null, null, null, null, "Variedad protegida, boletín OEVV/BOE: título 002800, hasta 31-12-2048", "Protected variety, OEVV/BOE bulletin: title 002800, until 31-12-2048", "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2018-2391", 0],
["Taste M", "España (IVIA/Cambayas)", null, null, null, null, null, null, null, null, null, null, null, "Variedad protegida, boletín OEVV/BOE: título 002804, hasta 31-12-2048", "Protected variety, OEVV/BOE bulletin: title 002804, until 31-12-2048", "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2018-2391", 0],
["Crisol", "España (Innovación Vegetal Mediterránea)", null, null, null, null, null, null, null, null, null, null, null, "Solicitud en el Registro de Variedades Comerciales (boletín OEVV 3/2015)", "Application to the Spanish Register of Commercial Varieties (OEVV bulletin 3/2015)", "https://www.mapa.gob.es/ministerio/pags/Biblioteca/Revistas/pdf%5FRVC%2FRVC%5F2015%5F3.pdf", 0],
["Albar (Albar de Blanca)", "España (Cuenca del Segura)", null, null, null, null, null, null, "Granos alargados y tiernos", "Elongated, tender arils", "Apreciada como postre", "Valued as dessert fruit", "blanda", "Tradicional del Segura, fruto globoso medio", "Traditional Segura variety, medium globose fruit", "https://dspace.umh.es/jspui/bitstream/11000/2476/1/TFG%20Abarca%20Motos%2c%20Vicente%20Javier.pdf", 0],
["Cajín", "España (Cuenca del Segura)", null, null, null, null, null, null, null, null, "Ácida, poco apreciada en fresco", "Acidic, little valued fresh", null, "Frutos de gran tamaño; adecuada para jarabe/granadina", "Large fruit; suited to syrup/grenadine", "https://www.mapa.gob.es/dam/mapa/contenido/agricultura/temas/medios-de-produccion/semillas-y-plantas-de-vivero/recursos-fitogeneticos-para-la-agricultura-y-la-alimentacion/docs/iectba_1_capitulos/capitulo_3_fichas_especies/tardio_etal2018_iectbavol1_214-226_fagopyrumesculentummoench.pdf", 0],
["Casta del Reino", "España (Cuenca del Segura)", null, null, null, null, null, null, null, null, null, null, "alto contenido en semillas", "Globosas algo achatadas, tamaño mediano a grande", "Globose, slightly flattened, medium to large", "https://www.mapa.gob.es/dam/mapa/contenido/agricultura/temas/medios-de-produccion/semillas-y-plantas-de-vivero/recursos-fitogeneticos-para-la-agricultura-y-la-alimentacion/docs/iectba_1_capitulos/capitulo_3_fichas_especies/tardio_etal2018_iectbavol1_214-226_fagopyrumesculentummoench.pdf", 0],
["Ciñuela", "España (Cuenca del Segura)", null, null, null, null, "Cáscara delgada y lisa", "Thin, smooth rind", "Granos muy jugosos", "Very juicy arils", "Agridulce", "Sweet-sour", null, "Frutos de tamaño mediano, tradicionales del Segura", "Medium fruit, traditional Segura variety", "https://www.mapa.gob.es/dam/mapa/contenido/agricultura/temas/medios-de-produccion/semillas-y-plantas-de-vivero/recursos-fitogeneticos-para-la-agricultura-y-la-alimentacion/docs/iectba_1_capitulos/capitulo_3_fichas_especies/tardio_etal2018_iectbavol1_214-226_fagopyrumesculentummoench.pdf", 0],
["Diente de perro", "España (Cuenca del Segura)", null, null, null, null, null, null, "Granos largos como dientes", "Long, tooth-like arils", null, null, null, "Tradicional del Segura, nombrada por la forma del grano", "Traditional Segura variety named for its aril shape", "https://www.mapa.gob.es/dam/mapa/contenido/agricultura/temas/medios-de-produccion/semillas-y-plantas-de-vivero/recursos-fitogeneticos-para-la-agricultura-y-la-alimentacion/docs/iectba_1_capitulos/capitulo_3_fichas_especies/tardio_etal2018_iectbavol1_214-226_fagopyrumesculentummoench.pdf", 0],
["De embarque", "España (Cuenca del Segura)", null, null, null, null, null, null, null, null, null, null, null, "Usada para exportación por resistir bien el transporte", "Used for export as it withstands transport well", "https://www.mapa.gob.es/dam/mapa/contenido/agricultura/temas/medios-de-produccion/semillas-y-plantas-de-vivero/recursos-fitogeneticos-para-la-agricultura-y-la-alimentacion/docs/iectba_1_capitulos/capitulo_3_fichas_especies/tardio_etal2018_iectbavol1_214-226_fagopyrumesculentummoench.pdf", 0],
["Piñón tierno de Ojós", "España (Ojós, Murcia)", null, null, null, null, null, null, null, null, "Dulce y jugosa", "Sweet and juicy", "blanda", "Frutos de gran tamaño; delicada y sensible a los golpes", "Large fruit; delicate and bruise-sensitive", "https://dspace.umh.es/jspui/bitstream/11000/2476/1/TFG%20Abarca%20Motos%2c%20Vicente%20Javier.pdf", 0],
["Agridulce de Ojós", "España (Ojós, Murcia)", null, null, null, null, null, null, "Rojos", "Red", "Agridulce amarga, acidez media", "Bitter sweet-sour, medium acid", "dura", "Fruto de ~524 g (Amorós et al. 2000)", "Fruit ~524 g (Amorós et al. 2000)", "https://www.researchgate.net/publication/43259423_The_Pomegranate_A_New_Look_at_the_Fruit_of_Paradise", 0],
["Borde de Albatera", "España (Albatera, Alicante)", null, null, null, null, null, null, "Rojo oscuro", "Deep red", "Amarga, alta acidez", "Bitter, high acid", "dura", "Fruto de ~370 g (Amorós et al. 2000)", "Fruit ~370 g (Amorós et al. 2000)", "https://www.researchgate.net/publication/43259423_The_Pomegranate_A_New_Look_at_the_Fruit_of_Paradise", 0],
["Kamel", "Israel (Volcani Center)", 10, 11, "Tardía, desde principios oct", "Late, from beginning of Oct", "Rojo oscuro uniforme", "Uniform dark red", "Rojos", "Red", "Agridulce, buena producción de zumo", "Sweet-sour, good juice production", null, "Fruto grande; patente US PP21966 (2011)", "Large fruit; US patent PP21966 (2011)", "https://thepatentgarden.com/patents/pomegranate-tree-named-kamel-pp21966", 0],
["Ernar", "Turquía", 8.8, 9.5, "Finales ago – septiembre", "Late Aug – September", "Rojo oscuro / rojo brillante", "Dark red / bright red", "Rojo a rojo oscuro", "Red to dark red", "Dulce, acidez muy baja (0,33%)", "Sweet, very low acidity (0.33%)", "dura", "Temprana turca que abre la campaña antes de Hicaznar", "Early Turkish variety opening the season before Hicaznar", "https://om.ciheam.org/om/pdf/a42/00600254.pdf", 0],
["Fellahyemez", "Turquía", null, null, null, null, null, null, "Rosa tenue, de los más grandes", "Faint pink, among the largest", "La más dulce (acidez 0,22%)", "Sweetest (0.22% acidity)", "blanda", "Selección mediterránea turca de semilla blanda", "Turkish Mediterranean soft-seeded selection", "https://om.ciheam.org/om/pdf/a42/00600254.pdf", 0],
["Katırbaşı", "Turquía", null, null, null, null, null, null, "Rojo a rojo oscuro, grandes", "Red to dark red, large", "Agridulce (acidez 1,37%)", "Sour-sweet (1.37% acidity)", null, "Fruto muy grande, ~517 g", "Very large fruit, ~517 g", "https://om.ciheam.org/om/pdf/a42/00600254.pdf", 0],
["Ekşilik", "Turquía", null, null, null, null, null, null, "Rojo a rojo oscuro", "Red to dark red", "La más ácida (acidez 4,98%)", "Sourest (4.98% acidity)", null, "Selección turca para uso ácido/industrial", "Turkish selection for sour/industrial use", "https://om.ciheam.org/om/pdf/a42/00600254.pdf", 0],
["Asinar (Aşınar)", "Turquía (Erdemli)", null, null, null, null, null, null, "Rojos", "Red", "Agridulce (acidez 1,24%)", "Sour-sweet (1.24% acidity)", "blanda", "Fruto grande, ~505 g, semilla blanda", "Large fruit, ~505 g, soft seeds", "https://om.ciheam.org/om/pdf/a42/00600254.pdf", 0],
["Sefri", "Marruecos", null, null, null, null, null, null, null, null, "15,2 °Brix en estudio CIHEAM", "15.2 °Brix in CIHEAM study", null, "Fruto muy grande, ~535 g; gran calibre", "Very large fruit, ~535 g; large calibre", "https://om.ciheam.org/ressources/om/pdf/a103/00006911.pdf", 0],
["Ermioni (Rodi Ermionis)", "Grecia (Argólida)", null, null, null, null, "Amarillenta-rosa a roja, fina y brillante", "Yellowish-pink to red, thin and shiny", "Rosa a rojos", "Pink to red", "Dulce, ≥15 °Brix, acidez ≤0,4%", "Sweet, ≥15 °Brix, acidity ≤0.4%", "blanda", "Ecotipo local griego con DOP 'Rodi Ermionis' (UE, 2020)", "Greek local ecotype with EU PDO 'Rodi Ermionis' (2020)", "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX:52020XC0615(01)", 0],
["Bedana", "India", null, null, null, null, "Parduzca o blanquecina", "Brownish or whitish", "Rosa-blanco", "Pinkish-white", "Dulce, muy jugosa", "Sweet, very juicy", "blanda", "Clásica india 'sin semilla', tamaño medio a grande", "Classic Indian 'seedless' type, medium to large", "https://hort.purdue.edu/newcrop/morton/pomegranate.html", 0],
["Alandi (Vadki)", "India (Maharashtra)", null, null, null, null, "Rosa", "Pink", "Rosa oscuro / rojo sangre", "Deep pink / blood red", "Agridulce", "Subacid / sweet-sour", "muy dura", "De las más antiguas de Maharashtra, 170–190 g; progenitora de Ganesh", "One of Maharashtra's oldest, 170–190 g; parent of Ganesh", "https://hort.purdue.edu/newcrop/morton/pomegranate.html", 0],
["Dholka", "India (Gujarat)", null, null, null, null, "Amarillo-roja, gruesa", "Yellow-red, thick", "Blanco purpúreo / rosa claro", "Purplish-white / light pink", "Dulce", "Sweet", "dura", "Grande, 400–500 g; árbol perennifolio sin sierpes", "Large, 400–500 g; evergreen, non-suckering tree", "https://hort.purdue.edu/newcrop/morton/pomegranate.html", 0],
["Azadi", "Turkmenistán", null, null, null, null, "Crema amarillo", "Cream-yellow", "Rojo claro", "Light red", "Dulce, acidez baja", "Sweet, low acid", "blanda", "Maduración temprana, ligeramente resistente al frío", "Early ripening, slightly cold-hardy", "https://cultivodelgranado.es/category/variedades/", 0],
["King", "EE. UU.", null, null, null, null, "Rosa crema", "Cream-pink", "Rosa intenso", "Deep pink", "Muy dulce, acidez baja", "Very sweet, low acid", "media", "Tendencia al rajado y producción deficiente", "Prone to fruit splitting, poor production", "https://cultivodelgranado.es/category/variedades/", 0]
];
var CMP_T = {
  es: {
    search: "Buscar variedad…", searchLabel: "Buscar variedad",
    originLabel: "Filtrar por origen", all: "Todos los orígenes",
    count: function (n, total) { return n === total ? total + " variedades" : n + " de " + total + " variedades"; },
    hint: "Toca una tarjeta (o su nombre en la línea de tiempo) para añadirla a la comparativa: de 2 a 3 variedades a la vez. Supreme y Black Candy R36, nuestras variedades, van destacadas en verde.",
    max: "Ya hay 3 variedades en la comparativa. Quita una para añadir otra.",
    tlTitle: "Ventana de recolección · julio–diciembre",
    legendFert: "Variedades Fertviher", legendOther: "Otras variedades",
    tlEmpty: "Ninguna de las variedades mostradas tiene ventana de recolección con meses verificados.",
    fertTag: "Variedad Fertviher", origin: "Origen", win: "Recolección", skin: "Piel",
    aril: "Arilos", taste: "Sabor", seed: "Semilla", trait: "Rasgo destacado",
    src: "Fuente", cmp: "Comparativa",
    compare: "Comparar", inCmp: "En la comparativa ✓",
    prompt: "Selecciona al menos dos variedades para verlas comparadas lado a lado.",
    empty: "Ninguna variedad coincide con esa búsqueda.",
    trayLabel: "En la comparativa", view: "Ver comparativa", clear: "Limpiar",
    months: ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"], na: "sin dato verificado",
    foot: "Ventanas de recolección orientativas (hemisferio norte); varían según el año y la zona. Las variedades indias se cultivan en varias floraciones inducidas al año, por eso se indican los días desde la floración en vez de meses. Cada tarjeta enlaza la fuente de sus datos; donde no hay dato verificado, así consta. Supreme y Black Candy R36 son variedades de Fertviher."
  },
  en: {
    search: "Search variety…", searchLabel: "Search variety",
    originLabel: "Filter by origin", all: "All origins",
    count: function (n, total) { return n === total ? total + " varieties" : n + " of " + total + " varieties"; },
    hint: "Tap a card (or its name on the timeline) to add it to the comparison: 2 to 3 varieties at a time. Supreme and Black Candy R36, our varieties, are highlighted in green.",
    max: "There are already 3 varieties in the comparison. Remove one to add another.",
    tlTitle: "Harvest window · July–December",
    legendFert: "Fertviher varieties", legendOther: "Other varieties",
    tlEmpty: "None of the varieties shown has a verified month-based harvest window.",
    fertTag: "Fertviher variety", origin: "Origin", win: "Harvest", skin: "Skin",
    aril: "Arils", taste: "Taste", seed: "Seed", trait: "Standout trait",
    src: "Source", cmp: "Comparison",
    compare: "Compare", inCmp: "In comparison ✓",
    prompt: "Select at least two varieties to see them compared side by side.",
    empty: "No variety matches that search.",
    trayLabel: "In the comparison", view: "View comparison", clear: "Clear",
    months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], na: "no verified data",
    foot: "Indicative harvest windows (northern hemisphere); they vary by year and area. Indian varieties are grown in several induced flowering seasons a year, so days from flowering are shown instead of months. Each card links the source of its data; where there is no verified data, it says so. Supreme and Black Candy R36 are Fertviher varieties."
  }
};
var cmpSel = ["Supreme", "Black Candy R36"];
var cmpQ = "", cmpOrg = "", cmpMsg = "";
var cmpOrigins = [];
CMP_V.forEach(function (v) {
  if (!v[1]) return;
  var o = v[1].split(" (")[0];
  if (cmpOrigins.indexOf(o) === -1) cmpOrigins.push(o);
});
cmpOrigins.sort();
function cmpEsc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function cmpNorm(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function cmpFiltered() {
  var q = cmpNorm(cmpQ);
  return CMP_V.filter(function (v) {
    if (cmpOrg && (v[1] || "").indexOf(cmpOrg) !== 0) return false;
    if (q && cmpNorm(v[0] + " " + (v[1] || "")).indexOf(q) === -1) return false;
    return true;
  });
}
function cmpPct(month) { return ((month - 7) / 6 * 100).toFixed(2) + "%"; }
function renderComparator() {
  var t = CMP_T[currentLang], L = currentLang === "es" ? 0 : 1;
  var qInput = document.getElementById("cmp-q");
  qInput.placeholder = t.search;
  qInput.setAttribute("aria-label", t.searchLabel);
  var sel = document.getElementById("cmp-origin");
  sel.setAttribute("aria-label", t.originLabel);
  if (sel.getAttribute("data-lang") !== currentLang) {
    sel.innerHTML = '<option value="">' + cmpEsc(t.all) + "</option>" + cmpOrigins.map(function (o) {
      return "<option" + (o === cmpOrg ? " selected" : "") + ">" + cmpEsc(o) + "</option>";
    }).join("");
    sel.setAttribute("data-lang", currentLang);
  }
  document.getElementById("cmp-tl-title").textContent = t.tlTitle;
  document.getElementById("cmp-legend-fert").textContent = t.legendFert;
  document.getElementById("cmp-legend-other").textContent = t.legendOther;
  document.getElementById("cmp-foot").textContent = t.foot;
  var status = document.getElementById("cmp-status");
  status.innerHTML = cmpMsg ? "<strong>" + cmpEsc(cmpMsg) + "</strong>" : cmpEsc(t.hint);
  var list = cmpFiltered();
  document.getElementById("cmp-count").textContent = t.count(list.length, CMP_V.length);
  /* Línea de tiempo de recolección */
  var withWin = list.filter(function (v) { return v[2] != null && v[3] != null; });
  var tl = '<div class="cmp-months"><span></span><div class="cmp-months-track">' +
    t.months.map(function (m) { return "<span>" + m + "</span>"; }).join("") + "</div></div>";
  if (!withWin.length) {
          tl += '<p class="cmp-prompt cmp-tl-empty">' + cmpEsc(t.tlEmpty) + "</p>";
  }
        withWin.forEach(function (v) {
          var i = CMP_V.indexOf(v), on = cmpSel.indexOf(v[0]) !== -1;
          tl += '<div class="cmp-row"><button type="button" class="cmp-row-name' + (v[16] ? " fert" : "") +
            '" data-cmp-idx="' + i + '" aria-pressed="' + on + '">' + (on ? "✓ " : "") + cmpEsc(v[0]) + "</button>" +
            '<div class="cmp-track"><div class="cmp-span' + (v[16] ? " fert" : "") + '" data-left="' + cmpPct(v[2]) +
            '" data-width="calc(' + cmpPct(Math.min(v[3], 13)) + " - " + cmpPct(v[2]) + ')"></div></div></div>';
        });
        document.getElementById("cmp-tl").innerHTML = tl;
        document.querySelectorAll("#cmp-tl .cmp-span").forEach(function (span) {
          span.style.left = span.getAttribute("data-left");
          span.style.width = span.getAttribute("data-width");
        });
  /* Tarjetas */
  function metaRow(k, val) {
    return "<div><span>" + cmpEsc(k) + '</span><b' + (val ? "" : ' class="na"') + ">" + cmpEsc(val || t.na) + "</b></div>";
  }
  document.getElementById("cmp-grid").innerHTML = list.length ? list.map(function (v) {
    var i = CMP_V.indexOf(v), on = cmpSel.indexOf(v[0]) !== -1;
    return '<article class="cmp-card' + (v[16] ? " fert" : "") + (on ? " sel" : "") + '" data-cmp-idx="' + i + '">' +
      (v[16] ? '<span class="cmp-tag">' + cmpEsc(t.fertTag) + "</span>" : "") +
      "<h3>" + cmpEsc(v[0]) + '</h3><div class="cmp-origin">' + cmpEsc(v[1] || t.na) + "</div>" +
      '<p class="cmp-trait">' + cmpEsc(v[13 + L]) + '</p><div class="cmp-meta">' +
      metaRow(t.win, v[4 + L]) + metaRow(t.skin, v[6 + L]) + metaRow(t.aril, v[8 + L]) +
      metaRow(t.taste, v[10 + L]) + metaRow(t.seed, v[12]) + "</div>" +
      '<div class="cmp-card-foot"><a class="cmp-src" href="' + cmpEsc(v[15]) + '" target="_blank" rel="noopener">' +
      cmpEsc(t.src) + ' ↗</a><button type="button" class="cmp-toggle" data-cmp-idx="' + i +
      '" aria-pressed="' + on + '">' + cmpEsc(on ? t.inCmp : t.compare) + "</button></div></article>";
  }).join("") : '<p class="cmp-empty">' + cmpEsc(t.empty) + "</p>";
  /* Comparativa lado a lado */
  var chosen = cmpSel.map(function (n) {
    return CMP_V.filter(function (v) { return v[0] === n; })[0];
  }).filter(Boolean);
  var cmpBox = document.getElementById("cmp-compare");
  if (chosen.length < 2) {
    cmpBox.innerHTML = '<div class="cmp-panel"><p class="cmp-prompt">' + cmpEsc(t.prompt) + "</p></div>";
  } else {
    function crow(k, f) {
      return '<tr><th scope="row">' + cmpEsc(k) + "</th>" + chosen.map(function (v) {
        var val = f(v);
        return "<td>" + (val ? cmpEsc(val) : '<em>' + cmpEsc(t.na) + "</em>") + "</td>";
      }).join("") + "</tr>";
    }
    cmpBox.innerHTML = '<div class="cmp-table-wrap"><table class="cmp-table"><thead><tr><th scope="col">' +
      cmpEsc(t.cmp) + "</th>" + chosen.map(function (v) {
        return '<th scope="col">' + cmpEsc(v[0]) + "</th>";
      }).join("") + "</tr></thead><tbody>" +
      crow(t.origin, function (v) { return v[1]; }) +
      crow(t.win, function (v) { return v[4 + L]; }) +
      crow(t.skin, function (v) { return v[6 + L]; }) +
      crow(t.aril, function (v) { return v[8 + L]; }) +
      crow(t.taste, function (v) { return v[10 + L]; }) +
      crow(t.seed, function (v) { return v[12]; }) +
      crow(t.trait, function (v) { return v[13 + L]; }) +
      '<tr><th scope="row">' + cmpEsc(t.src) + "</th>" + chosen.map(function (v) {
        return '<td><a href="' + cmpEsc(v[15]) + '" target="_blank" rel="noopener">' + cmpEsc(t.src) + " ↗</a></td>";
      }).join("") + "</tr></tbody></table></div>";
  }
  /* Bandeja de seleccionadas */
  var tray = document.getElementById("cmp-tray");
  tray.hidden = cmpSel.length === 0;
  document.getElementById("cmp-tray-label").textContent = t.trayLabel + " (" + cmpSel.length + "/3)";
  document.getElementById("cmp-tray-names").textContent = cmpSel.join(" · ");
  var viewBtn = document.getElementById("cmp-tray-view");
  viewBtn.textContent = t.view;
  viewBtn.disabled = cmpSel.length < 2;
  document.getElementById("cmp-tray-clear").textContent = t.clear;
}
function cmpToggle(idx) {
  var name = CMP_V[idx][0], at = cmpSel.indexOf(name);
  if (at !== -1) { cmpSel.splice(at, 1); cmpMsg = ""; }
  else if (cmpSel.length >= 3) { cmpMsg = CMP_T[currentLang].max; }
  else { cmpSel.push(name); cmpMsg = ""; }
  renderComparator();
}
document.getElementById("cmp-q").addEventListener("input", function (ev) {
  cmpQ = ev.target.value; cmpMsg = ""; renderComparator();
});
document.getElementById("cmp-origin").addEventListener("change", function (ev) {
  cmpOrg = ev.target.value; cmpMsg = ""; renderComparator();
});
document.getElementById("cmp-grid").addEventListener("click", function (ev) {
  if (ev.target.closest("a")) return;
  var card = ev.target.closest("[data-cmp-idx]");
  if (card) cmpToggle(Number(card.getAttribute("data-cmp-idx")));
});
document.getElementById("cmp-tl").addEventListener("click", function (ev) {
  var btn = ev.target.closest("[data-cmp-idx]");
  if (btn) cmpToggle(Number(btn.getAttribute("data-cmp-idx")));
});
document.getElementById("cmp-tray-view").addEventListener("click", function () {
  document.getElementById("cmp-compare").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("cmp-tray-clear").addEventListener("click", function () {
  cmpSel = []; cmpMsg = ""; renderComparator();
});
renderComparator();
})();

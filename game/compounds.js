// Real compounds: atoms by atomic number | name | melts, K | boils, K | density, g/cm3 (~ worked out, not measured) | heat of formation, kJ/mol | catches fire by itself, K | least and most share in air that explodes.
// Figures collected from handbook tables by the open source project "chemicals" (Caleb Bell and contributors, MIT licence).
const COMPOUNDS=`1:10.6:4|Butane|135|273|~0.61|-126|645
1:12.6:5|Pentane|143|309|0.63|-174|516
1:12.6:6.8:6|Glucose|419||1.56|-1070
1:14.6:6|Hexane|178|342|0.66|-198|498
1:16.6:7|Heptane|183|372|0.68|-224|477
1:18.6:8|Octane|216|399|0.7|-250|479
1:6.6:3.8|Acetone|178|329|0.78|-248|812
1:8.6:7|Toluene|178|384|0.86|12|803
1:8.6:8|Styrene|242|418|0.9|104|763
1:8.6:9.8:4|Aspirin|408||1.4|-816
1.11|Sodium hydride|911||1.39|-56
1.11.16|Sodium hydrogen sulfide|623||1.79
1.14.17:3|Trichlorosilane|145|306|1.33|-539
1.16.19|Potassium hydrogen sulfide|723||1.69
1.16.47:2|Silver(I) sulfide|1109||7.23|-33
1.17|Hydrogen chloride|159|188|~1.23|-92
1.17:4.79|Chloroauric(III) acid tetrahydrate||373|3.9
1.19|Potassium hydride|892||1.43|-58
1.3|Lithium hydride|965||0.78|-90
1.3.8|Lithium hydroxide|746|1899|1.45|-488
1.35|Hydrogen bromide|186|207|~2.28|-36
1.37|Rubidium hydride|858||2.6|-52
1.5.8:2|Metaboric acid (γ form)|509|1663|2.49|-794
1.5.9:4|Tetrafluoroboric acid|183|403|1.8
1.53|Hydrogen iodide|222|238|~2.71|26
1.6.14.17:5|Trichloro(dichloromethyl)silane||418|1.55
1.6.17.35:2|Chlorodibromomethane|253|393|2.45|-38
1.6.17:2.35|Bromodichloromethane|217|363|1.98|-83
1.6.17:3|Chloroform|210|334|1.48|-134
1.6.35:3|Bromoform|282|422|2.88|1
1.6.53:3|Iodoform|393|491|4.01|-181
1.6.7|Hydrogen cyanide|260|299|0.69|109|811
1.6.7.16|Thiocyanic acid|273|185|~0.94|139
1.6.7.16.80|Mercury(II) thiocyanate|438||3.71
1.6.7.8|Cyanic acid|187|296|1.14|-15
1.6.8.9|Formyl fluoride|131|247|~1.14|-383
1.6.8:2.11|Sodium formate|530||1.92|-666
1.6.8:2.19|Potassium formate|440||1.91|-680
1.6.8:2.81|Thallium(I) formate|374||4.97
1.6.8:3.11|Sodium hydrogen carbonate|800||2.2|-951
1.6.8:3.19|Potassium hydrogen carbonate|373||2.17|-963
1.6.9.17.35|Bromochlorofluoromethane|158|312|1.98|-259
1.6.9.17:2|Dichlorofluoromethane|143|282|1.41|-284
1.6.9.35:2|Dibromofluoromethane|195|338|2.42|-209
1.6.9:2.17|Difluorochloromethane|116|232|~1.44|-483
1.6.9:2.35|Bromodifluoromethane|128|258|1.55|-424
1.6.9:3|Fluoroform|118|191|~1.46|-696
1.6:2.17|Chloroethyne|147|243|~1.05|229
1.6:2.17:3|Trichloroethylene|188|360|1.46|-44
1.6:2.17:5|Pentachloroethane|244|434|1.68|-188
1.6:2.35|Bromoethyne|219|278|~1.68|276
1.6:2.35:3|Tribromoethylene|490|437|2.71|63
1.6:2.53|Iodoethyne|217|305|~2.09|257
1.6:2.7.17:2|Dichloroacetonitrile|222|386|1.37|10
1.6:2.7.35:2|Dibromoacetonitrile|282|442|2.37|89
1.6:2.8.17:3|Chloral|216|371|1.51|-234
1.6:2.8.17:3|Dichloroacetyl chloride|237|381|1.53|-280
1.6:2.8.35:3|Tribromoacetaldehyde|216|446|2.66|-89
1.6:2.8.9:5|(difluoromethoxy)(trifluoro)methane|116|238|~1.56|-1211
1.6:2.8:2.17:3|Trichloroacetic acid|332|471|1.61|-503
1.6:2.8:2.9:3|Trifluoroacetic acid|258|345|1.54|-1070
1.6:2.9|Fluoroacetylene|77|199||104
1.6:2.9.17:2|Ctk1b6630|164|311|1.37|-191
1.6:2.9.17:4|1-fluoro-1,1,2,2-tetrachloroethane|191|390|1.55|-360
1.6:2.9:2.17|Ethene, 2-chloro-1,1-difluoro-|135|254|~1.36|-316
1.6:2.9:2.17:3|1,2,2-trichloro-1,1-difluoroethane|123|345|1.54|-554
1.6:2.9:3|Trifluoroethylene|195|220|~1.35|-488|592
1.6:2.9:3.17.35|Halothane|155|323|1.86|-720
1.6:2.9:3.17.35|1-bromo-2-chloro-1,1,2-trifluoroethane|146|326|1.86|-675
1.6:2.9:3.17:2|2,2-Dichloro-1,1,1-trifluoroethane|166|301|1.46|-762
1.6:2.9:3.17:2|1,2-Dichloro-1,1,2-trifluoroethane|195|303|1.5|-728
1.6:2.9:3.17:2|1,1-Dichloro-1,2,2-trifluoroethane|161|303|~1.48|-721
1.6:2.9:3.35:2|1,2-dibromo-1,1,2-trifluoroethane|221|349|2.27|-665
1.6:2.9:4.17|1-chloro-1,1,2,2-tetrafluoroethane|156|260|~1.46|-894
1.6:2.9:4.17|HCFC 124|74|261|~1.51|-916
1.6:2.9:5|Pentafluoroethane|173|225|~1.56|-1100
1.6:3.17:5|1h-pentachloropropene|287|458|1.63|-132
1.6:3.7|Cyanoacetylene|278|334|0.82|325
1.6:3.9:3|3,3,3-trifluoroprop-1-yne|175|225|~1.22|-410
1.6:4.8:3.17|Chloromaleic acid anhydride|306|469|1.54
1.7.8:3|Nitric acid|232|356|1.51|-174
1.7.9:2|Difluoramine|157|250|~1.68|-382
1.7:3|Hydrazoic acid|193|309|1.09|264
1.8.11|Sodium hydroxide|596|1661|2.13|-426
1.8.17.23|Vanadyl chloride||400|1.72|-607
1.8.19|Potassium hydroxide|679|1600|2.04|-425
1.8.37|Rubidium hydroxide|658|1663|3.2|-419
1.8.55|Cesium hydroxide|615||3.68|-416
1.8:2.15|Phosphinic acid|300|403|1.49|-605
1.8:3.11.16|Sodium hydrogen sulfite|423||1.48
1.8:3.15.47|Silver(I) metaphosphate|763||6.37
1.8:3.16.17|Chlorosulfonic acid|193|425|1.75
1.8:3.53|Iodic acid|383|364|4.63|-230
1.8:3.9.16|Fluorosulfonic acid|184|436|1.73|-792
1.8:4.11.16|Sodium hydrogen sulfate|588||2.43|-1126
1.8:4.16.19|Potassium hydrogen sulfate|473||2.32|-1161
1.8:4.16.37|Rubidium hydrogen sulfate|481||2.9|-1159
1.8:4.17|Perchloric acid|161|385|1.77|-41
1.8:4.33.82|Lead(II) hydrogen arsenate|553||5.94
1.9|Hydrogen fluoride|190|293|~0.83|-273
11.17|Sodium chloride|1074|1738|2.17|-411
11.35|Sodium bromide|1020|1663|3.2|-361
11.53|Sodium iodide|934|1577|3.67|-288
11:2.16|Sodium sulfide|1445||1.86|-365
12.16|Magnesium sulfide|2499||2.68|-346
12.17:2|Magnesium chloride|987|1685|2.33|-641
12.35:2|Magnesium bromide|984||3.72|-524
12.53:2|Magnesium iodide|907||4.43|-364
12:2.14|Magnesium silicide|1375||1.99|-78
12:3.15:2|Magnesium phosphide|1023||2.06
12:3.33:2|Magnesium arsenide|1473||3.15
12:3.51:2|Magnesium antimonide|1518||3.99
13.15|Aluminum phosphide|2823||2.4|-166
13.17:3|Aluminum chloride|466|453|2.48|-704
13.33|Aluminum arsenide|2013||3.76
13.35:3|Aluminum bromide|371|528|3.2|-527
13.51|Aluminum antimonide|1338||4.26
13.53:3|Aluminum iodide|461|655|3.98|-303
13:2.16:3|Aluminum sulfide|1373||2.02|-724
13:2.34:3|Aluminum selenide|1233||3.44
13:2.52:3|Aluminum telluride|1168||4.5
13:3.73|Tantalum aluminide|1673||7.02
14.16|Silicon monosulfide|1363|1213|1.85|6
14.16:2|Silicon disulfide|1363|1363|2.04|-213
14.17.35:3|Tribromochlorosilane|252|400|2.5
14.17:2.35:2|Dibromodichlorosilane|228|377|2.17
14.17:3.35|Bromotrichlorosilane|211|353|1.83
14.17:4|Tetrachlorosilane|204|331|1.5|-687
14.20|Calcium silicide (CaSi)|1597||2.39
14.23:3|Vanadium silicide (V3Si)|2208||5.7
14.24:3|Chromium silicide (Cr3Si)|2043||6.4
14.26|Iron silicide|1683||6.1
14.28:2|Nickel silicide (Ni2Si)|1528||7.4
14.35|Bromosilane|179|275|~1.67|-78
14.35:3|Tribromosilane|200|382|2.7|-356
14.35:4|Tetrabromosilane|279|427|2.8|-457
14.53:4|Tetraiodosilane|394|560|4.1|-190
14:2.20|Calcium silicide [CaSi2]|1313||2.5
14:2.22|Titanium silicide|1773||4
14:2.23|Vanadium silicide [VSi2]|1950||4.42
14:2.24|Chromium silicide [CrSi2]|1763||4.91
14:2.26|Iron disilicide|1493||4.74
14:2.27|Cobalt silicide|1599||4.9
14:2.28|Nickel silicide [NiSi2]|1266||4.83
14:2.38|Strontium silicide|1373||3.35
14:2.40|Zirconium silicide|1893||4.88|439
14:2.41|Niobium silicide|2223||5.7
14:2.42|Molybdenum silicide [MoSi2]|2173||6.2
14:2.57|Lanthanum silicide|1793||5
14:2.58|Cerium silicide|1693||5.31
14:2.59|Praseodymium silicide|1985||5.46
14:2.63|Europium silicide|1773||5.46
14:2.66|Dysprosium silicide|1823||5.2
14:2.72|Hafnium silicide|1973||7.6
14:2.73|Tantalum silicide|2473||9.14
14:2.74|Tungsten silicide [WSi2]|2433||9.3
14:2.90|Thorium silicide|2123||7.9
14:3.74:5|Tungsten silicide [W5Si3]|2593||14.4
15.16.17:3|Phosphorothioc trichloride|237|398|1.64|-416
15.17:3|Phosphorus(III) chloride|180|349|1.57|-320
15.17:5|Phosphorus(V) chloride|421|433|2.1|-444
15.22|Titanium phosphide|2263||4.08
15.26:2|Iron phosphide (Fe2P)|1643||6.8
15.27|Cobalt phosphide|1659||6.4
15.31|Gallium phosphide|1730||4.14|-88
15.35:3|Phosphorus(III) bromide|232|446|2.8|-184
15.48|Cadmium phosphide|973||5.96
15.49|Indium phosphide|1335||4.81|-89
15.53:3|Phosphorus(III) iodide|334||4.18|-46
15:2.16:5|Phosphorus(V) sulfide|558|788|2.03
15:2.20:3|Calcium phosphide|1873||2.51
15:2.29|Copper phosphide|1173||4.2
15:2.53:4|Diphosphorus tetraiodide|399||3.89
15:4.16:3|Phosphorus sesquisulfide|446|680|2.03|-225
15:4.16:7|Phosphorus heptasulfide|581|796|2.19
15:4.34:3|Phosphorus(III) selenide|518|653|1.31
16.17:2|Sulfur dichloride|151|333|1.62|-50
16.19:2|Potassium sulfide|1221||1.74|-381
16.20|Calcium sulfide|2797||2.59|-482
16.21|Scandium sulfide|2048||2.91
16.25|Manganese(II) sulfide (α form)|1803||4|-214
16.26|Iron(II) sulfide|1461||4.7|-100
16.27|Cobalt(II) sulfide|1390||5.45|-83
16.28|Nickel(II,III) sulfide|1268||4.77|-301
16.28|Nickel(II) sulfide|1249||5.5|-82
16.29:2|Copper(I) sulfide|1402||5.6|-80
16.30|Zinc sulfide (wurtzite)|2100||4.09|-206
16.32|Germanium(II) sulfide|931||4.1|-69
16.38|Strontium sulfide|2499||3.7|-472
16.48|Cadmium sulfide|1753||4.83|-162
16.50|Tin(II) sulfide|1154|1483|5.08|-100
16.56|Barium sulfide|2500||4.3|-460
16.58|Cerium(II) sulfide|2718||5.9|-459
16.60|Neodymium(III) sulfide|2480||5.46
16.68|Erbium sulfide|2003||6.07
16.80|Mercury(II) sulfide (black)|1093||7.7|-58
16.81:2|Thallium(I) sulfide|730|1640|8.39|-97
16.82|Lead(II) sulfide|1386|1554|7.6|-100
16:2.17:2|Sulfur chloride [SSCl2]|196|410|1.69|-59
16:2.22|Titanium(II) sulfide|2200||3.85
16:2.32|Germanium(IV) sulfide|1113|1803|3.01
16:2.35:2|Sulfur bromide [SSBr2]|227|284|2.63|93
16:2.40|Zirconium(IV) sulfide|1823||3.87
16:2.42|Molybdenum(IV) sulfide|2023||5.06|-235
16:2.50|Tin(IV) sulfide|1143||4.5
16:2.90|Thorium(IV) sulfide|2178||7.3
16:3.49:2|Indium(II) sulfide|965||5.2|-138
16:3.51:2|Antimony(III) sulfide|823|1286|4.56
16:3.57:2|Lanthanum sulfide|2383||4.9
16:3.58:2|Cerium(III) sulfide|2723||5.02
16:3.59:2|Praseodymium(III) sulfide|2038||5.1
16:3.62:2|Samarium(III) sulfide|1993||5.87
16:4.33:4|Arsenic sulfide|580|838|3.5
16:6.33:4|Arsenic(III) sulfide|585|980|3.46|-169
16:6.34:2|Selenium sulfide [Se2S6]|395||2.44
17.19|Potassium chloride|1044|1689|1.99|-436
17.29|Copper(I) chloride|696|1763|4.14|-137
17.35|Bromine chloride|207|303|~2.17|-12
17.37|Rubidium chloride|997|1663|2.76|-435
17.47|Silver(I) chloride|728|1820|5.56|-127
17.49|Indium(I) chloride|498|881|4.19|-186
17.53|Iodine chloride|301|330|3.24|-35
17.55|Cesium chloride|919|1570|3.99|-443
17.79|Gold(I) chloride|615||7.6|-35
17.81|Thallium(I) chloride|704|993|7|-204
17:2.20|Calcium chloride|1048|2208|2.15|-795
17:2.22|Titanium(II) chloride|1308|1773|3.13|-514
17:2.23|Vanadium(II) chloride|1623|1183|3.23
17:2.24|Chromium(II) chloride|1097|1393|2.88|-395
17:2.25|Manganese(II) chloride|923|1463|2.98|-481
17:2.26|Iron(II) chloride|950|1296|3.16|-342
17:2.27|Cobalt(II) chloride|1010|1322|3.36|-312
17:2.28|Nickel(II) chloride|1304|1258|3.51|-305
17:2.29|Copper(II) chloride|871|1266|3.4|-220
17:2.30|Zinc chloride|598|1005|2.91|-415
17:2.31|Gallium(II) chloride|446|808|2.74
17:2.34:2|Selenium chloride|188|400|2.77
17:2.38|Strontium chloride|1147|1523|3.05|-829
17:2.46|Palladium(II) chloride|952||4
17:2.48|Cadmium chloride|841|1237|4.08|-392
17:2.49|Indium(II) chloride|508|843|3.64
17:2.50|Tin(II) chloride|520|896|3.9|-325
17:2.52|Tellurium dichloride|481|601|6.9
17:2.56|Barium chloride|1234|1833|3.9|-855
17:2.62|Samarium(II) chloride|1128||3.69
17:2.63|Europium(II) chloride|1004|2463|4.9
17:2.70|Ytterbium(II) chloride|994|2306|5.27
17:2.78|Platinum(II) chloride|854||6|-123
17:2.80|Mercury(II) chloride|550|577|5.6|-224
17:2.80:2|Mercury(I) chloride|673|656|7.16|-265
17:2.82|Lead(II) chloride|774|1224|5.98|-359
17:2.88|Radium chloride|1273||4.9
17:3.21|Scandium chloride|1240||2.4|-925
17:3.22|Titanium(III) chloride|452|1233|2.64|-721
17:3.24|Chromium(III) chloride|1100||2.76|-556
17:3.26|Iron(III) chloride|581|589|2.9|-400
17:3.31|Gallium(III) chloride|351|474|2.47|-525
17:3.32|Trichlorogermane|202|348|1.93
17:3.33|Arsenic(III) chloride|257|403|2.15|-305
17:3.39|Yttrium chloride|994|1755|2.61|-1000
17:3.40|Zirconium(III) chloride|900||3.05|-714
17:3.44|Ruthenium(III) chloride|873||3.1|-205
17:3.45|Rhodium(III) chloride|963|990|5.38|-299
17:3.49|Indium(III) chloride|856|928|4|-537
17:3.51|Antimony(III) chloride|347|493|3.14|-382
17:3.53|Iodine trichloride|306|406|3.2|-161
17:3.57|Lanthanum chloride|1131||3.84|-1072
17:3.58|Cerium(III) chloride|1080||3.97|-1060
17:3.59|Praseodymium(III) chloride|1059||4|-1057
17:3.60|Neodymium(III) chloride|1032|1873|4.13|-1041
17:3.62|Samarium(III) chloride|955||4.46|-1026
17:3.63|Europium(III) chloride|896||4.89|-936
17:3.64|Gadolinium(III) chloride|875||4.52|-1008
17:3.65|Terbium(III) chloride|855||4.35|-997
17:3.66|Dysprosium(III) chloride|991|1803|3.67|-1000
17:3.67|Holmium chloride|993|1773|3.7|-1005
17:3.68|Erbium chloride|1049||4.1|-999
17:3.71|Lutetium chloride|1198|1695|3.98|-946
17:3.77|Iridium(III) chloride|1036||5.3|-246
17:3.79|Gold(III) chloride|376|538|4.7|-118
17:3.81|Thallium(III) chloride|428||4.7|-315
17:3.83|Bismuth trichloride|507|714|4.75|-379
17:3.92|Uranium(III) chloride|1110||5.51|-866
17:4.22|Titanium(IV) chloride|249|410|1.73|-804
17:4.23|Vanadium(IV) chloride|245|424|1.82|-569
17:4.32|Germanium(IV) chloride|222|360|1.88|-532
17:4.34|Selenium tetrachloride|578|465|2.6
17:4.40|Zirconium(IV) chloride|709|604|2.8|-980
17:4.50|Tin(IV) chloride|239|387|2.23|-511
17:4.52|Tellurium tetrachloride|497|660|3|-326
17:4.74|Tungsten(IV) chloride|573||4.62|-443
17:4.75|Rhenium(IV) chloride|623||4.9
17:4.76|Osmium(IV) chloride||723|4.38
17:4.78|Platinum(IV) chloride pentahydrate|600||2.43
17:4.90|Thorium(IV) chloride|1043|1194|4.59|-1186
17:4.92|Uranium(IV) chloride|863|1064|4.72|-1019
17:5.41|Niobium(V) chloride|479|521|2.78|-798
17:5.42|Molybdenum(V) chloride|467|541|2.93|-527
17:5.51|Antimony(V) chloride|277|449|2.34
17:5.73|Tantalum(V) chloride|490|512|3.68|-859
17:5.74|Tungsten(V) chloride|526|559|3.88|-513
17:5.91|Protactinium(V) chloride|579||3.74|-1145
17:6.19:2.78|Potassium hexachloroplatinate|523||3.5
17:6.74|Tungsten(VI) chloride|555|610|3.52|-602
17:6.92|Uranium(VI) chloride|450||3.6|-1092
19.35|Potassium bromide|1007|1708|2.74|-394
19.53|Potassium iodide|954|1596|3.12|-328
19:2.34|Potassium selenide|1073||2.29
1:10.14:4|Tetrasilane|183|381|0.79
1:10.5.6:4.8.9:3|Boron trifluoride etherate|213|399|1.13
1:10.6:10.17:2.22|Titanocene dichloride|562|629|1.6|-561
1:10.6:10.26|Ferrocene|446|522|1.49|156
1:10.6:13.8|Benzophenone|321|579|1.11|-34|833
1:10.6:14|Phenanthrene|372|612|0.98|116|723
1:10.6:14|Anthracene|489|614|~0.83|129
1:10.6:2.7:2.8:5|Ammonium oxalate monohydrate|348||1.5
1:10.6:3.14|Trimethylsilane|137|280|~0.64|-157
1:10.6:3.7.17|Ethylmethylamine hydrochloride|401||1.09
1:10.6:3.7.17|Trimethylamine hydrochloride|551|319|~0.92|-283
1:10.6:3.7:2|1,3-diaminopropane|262|412|0.88|-74
1:10.6:3.7:2|Propylenediamine||391|0.88|-98
1:10.6:3.7:2|N-methylethylenediamine|259|389|0.84|-52
1:10.6:4|Isobutane|114|261|~0.61|-135|733
1:10.6:4.13.17|Chlorodiethylaluminum|199|481|0.96|-348
1:10.6:4.14.17:2|Dichlorodiethylsilane|177|403|1.05
1:10.6:4.16|2-methyl-2-propanethiol|274|337|0.79|-140
1:10.6:4.16|1-butanethiol|157|372|0.84|-125|545
1:10.6:4.16|Diethyl sulfide|169|365|0.84|-119
1:10.6:4.16|Isobutyl mercaptan|128|362|0.84|-132
1:10.6:4.16|2-butanethiol|108|358|0.83|-131
1:10.6:4.16|Isopropyl methyl sulfide|172|358|0.83|-125
1:10.6:4.16|Methyl propyl sulfide|160|369|0.84|-118
1:10.6:4.16:2|Diethyl disulfide|172|427|0.99|-120
1:10.6:4.16:2|Methyl propyl disulfide|160|369|0.98|-75
1:10.6:4.16:2|1,4-butanedithiol|219|469|1|-106
1:10.6:4.16:3|2-mercaptoethyl sulfide|262|486|1.18|-50
1:10.6:4.16:3|Trisulfide, diethyl|201|358|1.11|-32
1:10.6:4.30|Zinc diethyl|245|391|1.21|18
1:10.6:4.33|Diethylarsine||378|1.13
1:10.6:4.34|Ethyl selenide|328|381|1.23
1:10.6:4.52|Diethyltelluride||411|1.6
1:10.6:4.7:2.8|N-nitrosodiethylamine||445|0.94|-266
1:10.6:4.7:2.8|Trimethylurea|347|506|1.19|-330
1:10.6:4.7:2.8|4-aminomorpholine|292|439|1.06|-114
1:10.6:4.7:2.8|Azoxyethane||319|~0.71|-255
1:10.6:4.7:2.8:2|N-nitrodiethylamine|311|480|1.06|-106
1:10.6:4.8|1-butanol|185|391|0.81|-327|616
1:10.6:4.8|Diethyl ether|157|308|0.71|-280|448
1:10.6:4.8|Tert-butanol|299|355|0.79|-359|633
1:10.6:4.8|2-methyl-1-propanol|171|381|0.8|-335|681
1:10.6:4.8|2-butanol|185|373|0.81|-343|679
1:10.6:4.8|1-methoxypropane|157|312|0.74|-266
1:10.6:4.8|2-methoxypropane|142|304|0.72|-279
1:10.6:4.8.16|Diethyl sulfoxide|287|484|1.01|-268
1:10.6:4.8.16|2-(ethylthio)ethanol|173|448|1.02|-276
1:10.6:4.8.16:2|2-Mercaptoethyl ether|193|490|1.11|-224
1:10.6:4.80|Diethylmercury||432|2.43|30
1:10.6:4.8:2|2,3-butanediol|280|451|1|-542
1:10.6:4.8:2|Tert-butyl hydroperoxide|279|406|0.9|-294
1:10.6:4.8:2|1,3-butanediol|196|481|1.01|-501
1:10.6:4.8:2|1-methoxy-2-propanol|176|393|0.96|-450
1:10.6:4.8:2|1,4-butanediol|294|503|1.02|-505
1:10.6:4.8:2|1,2-dimethoxyethane|204|358|0.86|-377|470
1:10.6:4.8:2|2-ethoxyethanol|203|408|0.93|-436|508
1:10.6:4.8:2|1,1-dimethoxyethane|160|336|0.85|-421|511
1:10.6:4.8:2|1,2-butanediol||470|1|-524
1:10.6:4.8:2|2-Methoxy-1-propanol|203|403|0.94|-451
1:10.6:4.8:2|Peroxide, diethyl|203|319|0.82|-224
1:10.6:4.8:2|2-Methyl-1,2-propanediol|259|450|1|-540
1:10.6:4.8:2|2-methyl-1,3-propanediol|182|494|1.02|-479
1:10.6:4.8:2.16|Thiodiglycol|263|555|1.18|-437
1:10.6:4.8:2.16|Diethyl sulfone|343|537|1.36|-516
1:10.6:4.8:3|Diethylene glycol|263|519|1.12|-628
1:10.6:4.8:3|Trimethoxymethane|288|373|0.97|-572
1:10.6:4.8:3|1,2,4-butanetriol|253|567|1.18|-638
1:10.6:4.8:3|3-methoxy-1,2-propanediol|264|493|1.11|-611
1:10.6:4.8:3.16|Diethyl sulfite||431|1.12|-601
1:10.6:4.8:4|1,2,3,4-butanetetrol|391|604|1.45|-910
1:10.6:4.8:4.16|Diethyl sulfate|247|481|1.17|-813|633
1:10.6:4.8:6.48|Cadmium acetate dihydrate|528||2.01
1:10.6:5|1-pentene|108|303|0.64|-47|548
1:10.6:5|Cyclopentane|180|322|0.75|-105|593
1:10.6:5|2-methyl-2-butene|139|312|0.66|-69|563
1:10.6:5|3-methyl-1-butene|105|293|0.62|-28
1:10.6:5|2-methyl-1-butene|136|304|0.65|-61
1:10.6:5|Cyclobutane, methyl-|112|310|0.69|-44
1:10.6:5|Cis-2-pentene|122|310|0.66|-54
1:10.6:5|Ethylcyclopropane|124|309|0.68|-25
1:10.6:5|1,1-dimethylcyclopropane|164|294|0.66|-8
1:10.6:5|1,2-dimethylcyclopropane|132|310|0.69|-26
1:10.6:5|1,2-dimethylcyclopropane|123|301|0.66|-31
1:10.6:5|Trans-2-pentene|133|309|0.64|-58
1:10.6:5.16|Thiane|292|415|0.99|-106
1:10.6:5.16|Cyclopentanethiol|193|405|0.96|-90
1:10.6:5.17:2|Amylene dichloride|193|402|1.07|-227
1:10.6:5.17:2|1,5-dichloropentane|200|456|1.1|-240
1:10.6:5.17:2|1,2-dichloropentane|191|421|1.09|-220
1:10.6:5.17:2|2,3-dichloropentane|196|416|1.08|-225
1:10.6:5.35:2|1,5-dibromopentane|233|495|1.69|-163
1:10.6:5.35:2|1,2-dibromopentane|251|452|1.67|-165
1:10.6:5.35:2|2,3-dibromo-2-methylbutane|280|444|1.67|-177
1:10.6:5.35:2|1,4-dibromopentane|239|355|1.62|-173
1:10.6:5.35:2|1,3-dibromo-2,2-dimethylpropane|268|458|1.68|-148
1:10.6:5.35:2|2,4-dibromopentane|236|455|1.67|-144
1:10.6:5.53:2|1,5-diiodopentane|282|500|2.17|-37
1:10.6:5.7:2|Diethylcyanamide|192|460|0.85|16
1:10.6:5.7:2|Dmapn|229|450|0.87|44|590
1:10.6:5.7:2.8|N-nitrosopiperidine|443|484|1.06|-31
1:10.6:5.8|3-pentanone|234|375|0.81|-296|718
1:10.6:5.8|Cyclopentanol|256|414|0.95|-300
1:10.6:5.8|2-methyltetrahydrofuran|137|353|0.86|-249
1:10.6:5.8|2-pentanone|196|375|0.81|-297|725
1:10.6:5.8|Pentanal|192|376|0.81|-267|479
1:10.6:5.8|2-methyl-3-buten-2-ol|232|372|0.82|-182
1:10.6:5.8|Tetrahydropyran|224|361|0.88|-258
1:10.6:5.8|3-methyl-2-buten-1-ol|333|417|0.85|-228
1:10.6:5.8|Allyl ethyl ether|167|338|0.77|-183
1:10.6:5.8|3-methyl-2-butanone|180|367|0.81|-300
1:10.6:5.8|3-methylbutanal|222|366|0.8|-269|480
1:10.6:5.8|1-penten-3-ol|428|391|0.84|-213
1:10.6:5.8|4-penten-2-ol|190|389|0.84|-213
1:10.6:5.8|Trimethylacetaldehyde|274|347|0.79|-280
1:10.6:5.8|4-penten-1-ol|333|409|0.85|-209
1:10.6:5.8|Vinyl isopropyl ether|133|329|0.75|-205
1:10.6:5.8|3,3-dimethyloxetane|211|351|0.83|-182
1:10.6:5.8|3-buten-2-ol, 3-methyl-|176|387|0.85|-222
1:10.6:5.8|Propyl vinyl ether|167|338|0.77|-191
1:10.6:5.8|1-cyclopropylethanol|241|396|0.88|-266
1:10.6:5.8|Cis-2-penten-1-ol|202|411|0.85|-218
1:10.6:5.8|2-penten-1-ol|202|411|0.85|-218
1:10.6:5.8|3-penten-2-ol||396|0.83
1:10.6:5.8.16|S-propyl thioacetate|230|411|0.95|-294
1:10.6:5.8:2|Pivalic acid|309|437|0.91|-564
1:10.6:5.8:2|Tetrahydrofurfuryl alcohol|193|449|1.05|-436|553
1:10.6:5.8:2|Ethyl propionate|200|372|0.88|-503
1:10.6:5.8:2|Isopropyl acetate|200|362|0.87|-519|698
1:10.6:5.8:2|Valeric acid|240|459|0.93|-559
1:10.6:5.8:2|Propyl acetate|180|374|0.88|-498|703
1:10.6:5.8:2|2-allyloxyethanol|227|432|0.96|-344
1:10.6:5.8:2|3-hydroxy-3-methyl-2-butanone|358|422|0.95|-457
1:10.6:5.8:2|2-methylbutanoic acid|193|450|0.93|-554
1:10.6:5.8:2|Isovaleric acid|244|450|0.93|-562
1:10.6:5.8:2|Isobutyl formate|178|372|0.88|-469
1:10.6:5.8:2|Methyl isobutyrate|189|365|0.89|-501
1:10.6:5.8:2|Butyl formate|183|379|0.9|-460
1:10.6:5.8:2|Methyl butyrate|187|375|0.9|-484
1:10.6:5.8:2|3-acetyl-1-propanol|257|482|1.01|-454
1:10.6:5.8:2|4-methyl-1,3-dioxane|229|388|0.98|-416
1:10.6:5.8:2|3-ethoxypropionaldehyde|332|408|0.92|-400
1:10.6:5.8:2|Ethyl glycidyl ether|213|399|0.97|-296
1:10.6:5.8:2|Tert-butyl formate||356|0.87|-493
1:10.6:5.8:2|Sec-butyl formate||367|0.88|-478
1:10.6:5.8:2|Acrolein dimethyl acetal|174|361|0.86|-323
1:10.6:5.8:2.16|Methyl 3-(methylthio)propionate|223|441|1.08|-461
1:10.6:5.8:2.16|3-methylsulfolane|274|550|1.19|-468
1:10.6:5.8:3|Ethyl lactate|247|424|1.03
1:10.6:5.8:3|Diethyl carbonate|230|399|0.97|-682|723
1:10.6:5.8:3|2-methoxyethyl acetate|203|415|1.01|-623
1:10.6:5.8:3|Methyl 3-methoxypropionate|211|414|1.01|-632
1:10.6:5.8:3|Beta-hydroxyisovaleric acid|241|435|0.94|-696
1:10.6:6|Cyclohexene|170|356|0.81|-38|517
1:10.6:6|Biisopropenyl|197|342|0.72|12
1:10.6:6|1,5-hexadiene|132|332|0.69|54
1:10.6:6|1,4-hexadiene||343|0.7|47
1:10.6:6|1,4-hexadiene|134|338|0.7|44
1:10.6:6|2,4-hexadiene|204|358|0.73|20
1:10.6:6|Hexadiene||346|0.7|29
1:10.6:6|1-hexyne|141|344|0.72|93
1:10.6:6|1-methylcyclopentene|147|348|0.77|-36
1:10.6:6|3,3-dimethyl-1-butyne|195|311|0.66|78
1:10.6:6|4-methyl-1,3-pentadiene|203|349|0.72|35
1:10.6:6|3-hexyne|169|355|0.72|74
1:10.6:6|3-methylcyclopentene|146|338|0.76|-24
1:10.6:6|Cyclopentene, 4-methyl-|112|341|0.76|-18
1:10.6:6|3-methyl-1,3-pentadiene||350|0.73
1:10.6:6|2-hexyne|184|357|0.73|76
1:10.6:6|1,3-Hexadiene, (3E)-|171|345|0.7|24
1:10.6:6|Methylenecyclopentane|146|348|0.78|-20
1:10.6:6|Isopropenylcyclopropane|171|343|0.75|-9
1:10.6:6|1,2-hexadiene|162|349|0.71|-97
1:10.6:6|4-methyl-1-pentyne|168|334|0.7|84
1:10.6:6|4-methyl-2-pentyne|163|346|0.71|67
1:10.6:6|Trans,trans-2,4-Hexadiene|228|356|0.71|13
1:10.6:6|Cis,trans-2,4-Hexadiene|177|356|0.72|17
1:10.6:6|1,3-pentadiene, 3-methyl-, (z)-|156|353|0.71|35
1:10.6:6.16|Allyl sulfide|188|411|0.89|89
1:10.6:6.16:2|Diallyl disulfide|223|461|1.02|127
1:10.6:6.17:2|1,1-dichlorocyclohexane|237|444|1.16|-168
1:10.6:6.17:2|Cis-1,2-dichlorocyclohexane|268|464|1.2|-206
1:10.6:6.7:2|1,3,5-trimethylpyrazole|310|443|0.93|74
1:10.6:6.8|Meparfynol|304|393|0.87|-71
1:10.6:6.8|1-hexyn-3-ol|193|415|0.87|-69
1:10.6:6.8|Cyclohexanone|245|429|0.95|-271|692
1:10.6:6.8|5-hexen-2-one|206|402|0.83|-190
1:10.6:6.8|2,4-hexadien-1-ol|302|351|0.9|-116
1:10.6:6.8|Mesityl oxide|220|403|0.87|-221|579
1:10.6:6.8|Cyclohexene oxide|238|405|0.97|-166
1:10.6:6.8|Hexenal|433|420|0.85|-172
1:10.6:6.8|Allyl ether|267|367|0.83|-81
1:10.6:6.8|2-cyclohexen-1-ol|381|449|0.99|-247
1:10.6:6.8|2-methylcyclopentanone|198|413|0.91|-265
1:10.6:6.8|4-hexen-3-one|202|411|0.86|-199
1:10.6:6.8|4-penten-2-one, 4-methyl-|201|397|0.84|-199
1:10.6:6.8|3-hexyn-1-ol|436|435|0.9|-85
1:10.6:6.8|Cyclopentanecarbaldehyde|210|407|0.94|-228
1:10.6:6.8|3,6-dihydro-4-methyl-2h-pyran|209|391|0.91|-213
1:10.6:6.8|Butane, 1-(ethynyloxy)-|227|377|0.82|-41
1:10.6:6.8|Cis-3-hexenal|194|394|0.85|-170
1:10.6:6.8|2-methyl-2-pentenal|179|409|0.86|-181|479
1:10.6:6.8:2|Ethyl methacrylate|198|389|0.91|-415
1:10.6:6.8:2|Allyl glycidyl ether|173|427|0.97|-271|522
1:10.6:6.8:2|Acetonylacetone|268|467|0.74|-433
1:10.6:6.8:2|2-oxepanone|272|488|1.08|-458
1:10.6:6.8:2|Ethyl crotonate|195|413|0.92|-420
1:10.6:6.8:2|Ethyl crotonate||409|0.92
1:10.6:6.8:2|Gamma-caprolactone|255|491|1.03|-455
1:10.6:6.8:2|Methyl 3,3-dimethylacrylate|387|410|0.93|-413
1:10.6:6.8:2|2-hexenoic acid, (2e)-|310|490|0.97|-443
1:10.6:6.8:2|5-hexenoic acid|236|476|0.96|-434
1:10.6:6.8:2|3-hexyne-2,5-diol|343|529|1.02|-256
1:10.6:6.8:2|Cyclopentanecarboxylic acid|266|485|1.05|-500
1:10.6:6.8:2|2,3-hexanedione|243|401|0.93|-428
1:10.6:6.8:2|3-hexenoic acid, (3e)-|285|481|0.96
1:10.6:6.8:2|5953-76-4|398|412|0.93
1:10.6:6.8:2|Vinyl butyrate|390|390|0.9|-393
1:10.6:6.8:2|Allyl propionate|198|396|0.91|-394
1:10.6:6.8:2|3-pentenoic acid, 2-methyl-|298|472|0.97|-447
1:10.6:6.8:2|3,4-hexanedione|263|403|0.94|-428
1:10.6:6.8:2|Adipaldehyde|265|434|1|-377
1:10.6:6.8:2|Ethyl 3-butenoate|198|392|0.91|-394
1:10.6:6.8:2|2,4-hexanedione|471|433|0.96|-505
1:10.6:6.8:2|Ethyl cyclopropanecarboxylate|218|401|0.96|-447
1:10.6:6.8:2|3,4-Dihydro-2-methoxy-2H-pyran|289|400|1.01|-355
1:10.6:6.8:2|4-methylpent-2-enoic acid|308|490|0.95|-449
1:10.6:6.8:2|Trans-2-methyl-2-pentenoic acid|298|487|0.98|-453
1:10.6:6.8:3|Ethyl acetoacetate|228|453|1.04|-620|623
1:10.6:6.8:3|Propionic anhydride|228|441|1.01|-679|558
1:10.6:7|1,3-cycloheptadiene|163|394|0.87|89
1:10.6:7|2-methyl-1,3-cyclohexadiene|367|383|0.83|-43
1:10.6:7.8|3-cyclohexene-1-carboxaldehyde|274|437|0.97|-200
1:10.6:7.8|3-methyl-2-cyclohexen-1-one|252|474|0.97|-246
1:10.6:7.8|2,4-heptadienal|358|358|0.88|-70
1:10.6:7.8|Dicyclopropyl ketone|317|434|0.98|-193
1:10.6:7.8|1-ethynylcyclopentanol|300|431|0.96|-10
1:10.6:7.8|2-methyl-2-cyclohexen-1-one|262|452|0.97|-244
1:10.6:7.8|1-cyclohexene-1-carboxaldehyde|236|437|0.97|-191
1:10.6:8|O-xylene|248|418|0.88|-24|743
1:10.6:8|Ethylbenzene|178|409|0.86|-12|704
1:10.6:8|P-xylene|286|411|0.86|-24|808
1:10.6:8|M-xylene|225|412|0.86|-25|738
1:10.6:8|1871-52-9|187|417|0.9|-9
1:10.6:8|1,7-octadiyne|274|409|0.82|334
1:10.6:8|6,6-dimethylfulvene|274|428|0.88|106
1:10.6:8.7:4.8:2|Caffeine|509||1.23|-5
1:10.6:8.8:2|2-phenoxyethanol|285|519|1.1|-302|748
1:10.6:9|Alpha-methylstyrene|251|439|0.91|80|718
1:10.8:6.11.17|Sodium hypochlorite pentahydrate|291||1.6
1:10.8:8.11:2.16:2|Sodium thiosulfate pentahydrate|338||1.69
1:10.8:9.16.29|Copper(II) sulfate pentahydrate|383||2.29
1:11.6:4.14.17|Chloromethyltrimethylsilane||372|0.88
1:11.6:4.14.17|Ethyldimethylchlorosilane||363|0.87
1:11.6:4.14.35|(bromomethyl)trimethylsilane||390|1.17
1:11.6:4.15|Diethylphosphine||358|0.79
1:11.6:4.7|Tert-butylamine|206|317|0.7|-151
1:11.6:4.7|Isobutylamine|187|342|0.72|-133|647
1:11.6:4.7|Butylamine|224|350|0.74|-128|585
1:11.6:4.7|Diethylamine|223|329|0.71|-104|585
1:11.6:4.7|N,n-dimethylethylamine|133|310|0.68|-77
1:11.6:4.7|N-methylpropylamine|188|336|0.72|-96
1:11.6:4.7|Sec-butylamine|169|336|0.72|-138
1:11.6:4.7.8|3-methoxypropylamine|139|386|0.87|-258
1:11.6:4.7.8|Deanol|208|404|0.89|-254|493
1:11.6:4.7.8|2-(ethylamino)ethanol|264|451|0.91|-264
1:11.6:4.7.8|2-amino-2-methyl-1-propanol|299|437|0.93|-292
1:11.6:4.7.8|N,n-diethylhydroxylamine|283|404|0.87|-175
1:11.6:4.7.8|2-amino-1-butanol|272|451|0.92
1:11.6:4.7.8|4-amino-1-butanol|290|476|0.97|-286
1:11.6:4.7.8|2-ethoxyethylamine|240|381|0.85|-258
1:11.6:4.7.8:2|Diethanolamine|301|544|1.1|-494|935
1:11.6:4.7.8:2|2-(2-aminoethoxy)ethanol|261|496|1.06|-409
1:11.6:4.7.8:2|Aminoacetaldehyde dimethyl acetal|195|411|0.97|-398
1:11.6:4.8.14|Dimethylethoxysilane||327|0.76
1:11.6:5.14.17|Allyldimethylchlorosilane||384|0.9
1:11.6:5.17|1-chloro-3-methylbutane|169|372|0.88|-216
1:11.6:5.17|1-chloropentane|174|381|0.88|-213
1:11.6:5.17|3-chloropentane|168|368|0.87|-190
1:11.6:5.17|1-chloro-2,2-dimethylpropane|253|357|0.87|-195
1:11.6:5.17|2-chloro-2-methylbutane|201|358|0.87|-236
1:11.6:5.17|2-chloro-3-methylbutane|146|365|0.88|-227
1:11.6:5.35|2-bromopentane|178|390|1.21|-160
1:11.6:5.35|Isoamyl bromide|161|394|1.21|-160
1:11.6:5.35|1-bromopentane|185|399|1.22|-170
1:11.6:5.35|Neopentyl bromide|208|381|1.2|-162
1:11.6:5.35|3-bromopentane|147|391|1.21|-160
1:11.6:5.35|1-bromo-2-methylbutane||392|1.22
1:11.6:5.35|Tert-amyl bromide|208|378|1.2|-162
1:11.6:5.53|Isoamyl iodide|417|418|1.51|-112
1:11.6:5.53|2-iodo-2-methylbutane|207|398|1.49|-113
1:11.6:5.53|1-iodopentane|188|429|1.52|-107
1:11.6:5.53|3-iodopentane|189|414|1.52|-111
1:11.6:5.53|Neopentyl iodide|207|403|1.49|-114
1:11.6:5.7|Cyclopentylamine|190|382|0.87|-95
1:11.6:5.7|Piperidine|262|379|0.86|-86
1:11.6:5.7|N-methylpyrrolidine|183|479|0.82|-50
1:11.6:5.7|Allyldimethylamine|273|335|0.71|17
1:11.6:5.7.8|4-methylmorpholine|209|395|0.91|-165
1:11.6:5.7.8|N,n-diethylformamide|334|448|0.91
1:11.6:5.7.8|Pentanamide|377|498|0.87|-380
1:11.6:5.7.8|N,n-dimethylpropionamide|228|449|0.93|-290
1:11.6:5.7.8|N-tert-butylformamide|289|475|0.9|-326
1:11.6:5.7.8|Tetrahydrofurfurylamine|382|426|0.98|-222
1:11.6:5.7.8|2-pentanone oxime||442|0.91|-265
1:11.6:5.7.8:2|L-valine|588|531|1.23|-618
1:11.6:5.7.8:2|Isoamyl nitrite||372|0.88|-485
1:11.6:5.7.8:2|Amyl nitrite||378|0.88|-480
1:11.6:5.7.8:2|Ethyl ethylcarbamate|241|449|0.98|-450
1:11.6:5.7.8:2|3-nitropentane|275|427|0.96|-200
1:11.6:5.7.8:2|1-nitropentane|290|446|0.95|-215
1:11.6:5.9|1-fluoropentane|153|336|0.79|-323
1:11.6:6.17|Chlorocyclohexane|228|416|1|-207
1:11.6:6.35|Bromocyclohexane|217|439|1.34|-125
1:11.6:6.53|Iodocyclohexane|325|451|1.62|-76
1:11.6:6.7|Isocapronitrile|222|428|0.8|-20
1:11.6:6.7|Hexanenitrile|193|437|0.81|-17
1:11.6:6.7.8|N-methyl-2-piperidone|273|494|1.03|-293
1:11.6:6.7.8|N-formylpiperidine|242|494|1.02
1:11.6:6.7.8|1-methyl-4-piperidone|466|437|0.97|-195
1:11.6:6.8.17|Hexanoyl chloride|186|426|0.98|-333
1:11.6:6.8.17|2-ethylbutyryl chloride|222|413|0.98|-337
1:11.6:6.8.17|3,3-dimethylbutyryl chloride|240|402|0.97|-340
1:11.6:6.8.17|4-methylvaleryl chloride|222|416|0.97|-337
1:11.6:6.9|Fluorocyclohexane|286|376|0.93|-374
1:11.6:7.7|Cyclohexanecarbonitrile|285|461|0.92|-47
1:11.6:7.7|1,2,5-trimethylpyrrole|246|441|0.81|20
1:11.6:8.7|N,n-dimethylaniline|275|466|0.96|46|643
1:11.6:8.7|Phenethylamine|273|477|0.96|20|698
1:12.14:5|Pentasilane|200|426|0.83
1:12.6:10|1,2,3,4-tetrahydronaphthalene|237|480|0.96|-29|658
1:12.6:14.8:2|Benzyl benzoate|292|594|1.11|-243|753
1:12.6:4.14|Tetramethylsilane|174|300|0.65|-264
1:12.6:4.14|Diethylsilane|139|330|0.68
1:12.6:4.14:2.17:2|1,2-dichlorotetramethyldisilane||421|1.01
1:12.6:4.32|Tetramethylgermane|185|317|1.01|-117
1:12.6:4.33:2|Cacodyl|267|438|1.45
1:12.6:4.50|Tetramethyltin|218|350|1.31|-52
1:12.6:4.7.17|Tetramethylammonium chloride|642||1.17|-276
1:12.6:4.7.17|N-butylamine hydrochloride|486|402|0.98|-199
1:12.6:4.7.17|Diethylamine hydrochloride|502|560|1.05|-359
1:12.6:4.7.35|Tetramethylammonium bromide|503||1.56|-251
1:12.6:4.7:2|Putrescine|295|429|0.88|-96
1:12.6:4.7:2|N,n'-dimethylethylenediamine|398|393|0.83|-54
1:12.6:4.7:2|1,2-diamino-2-methylpropane|394|404|0.84|-134
1:12.6:4.7:2|Hydrazine, 1,2-diethyl-|240|359|0.8|-51
1:12.6:4.7:2|N,n-dimethylethylenediamine|453|377|0.8|-58
1:12.6:4.7:2|N-ethylethylenediamine|271|402|0.84|-74
1:12.6:4.7:2.8|2-(2-aminoethylamino)ethanol|240|515|1.03|-236
1:12.6:4.8.14:2|1,1,3,3-tetramethyldisiloxane|195|344|0.76
1:12.6:4.82|Tetramethyllead|243|383|2|98
1:12.6:4.8:2.14|Dimethoxydimethylsilane|193|355|0.86
1:12.6:4.8:3.14|Methyltrimethoxysilane|195|376|0.95
1:12.6:4.8:7.82|Lead(II) acetate trihydrate|348||2.55
1:12.6:5|Isopentane|113|301|0.62|-178|693
1:12.6:5|Neopentane|257|283|~0.63|-168|723
1:12.6:5.14|Vinyltrimethylsilane|141|328|0.65
1:12.6:5.16|1-pentanethiol|197|400|0.85|-151
1:12.6:5.16|3-Methyl-1-butanethiol|168|391|0.84|-154
1:12.6:5.16|Butyl methyl sulfide|175|397|0.84|-143
1:12.6:5.16|Tert-amyl mercaptan|169|372|0.81|-163
1:12.6:5.16|Ethyl propyl sulfide|156|392|0.84|-145
1:12.6:5.16|Ethyl isopropyl sulfide|151|380|0.82|-156
1:12.6:5.16|2-pentanethiol|104|386|0.83|-118
1:12.6:5.16|3-pentanethiol|162|389|0.84|-151
1:12.6:5.7:2|1-aminopiperidine|277|420|0.93|-1
1:12.6:5.7:2.8|1,3-diethylurea|383|536|1.04|-380
1:12.6:5.7:2.8|Tetramethylurea|270|450|0.97|-262
1:12.6:5.8|1-pentanol|196|411|0.81|-352|593
1:12.6:5.8|Neopentyl alcohol|328|385|0.81|-399
1:12.6:5.8|2-methyl-2-butanol|264|376|0.81|-380|665
1:12.6:5.8|2-methyl-1-butanol||402|0.82|-357
1:12.6:5.8|3-pentanol|203|396|0.82|-369
1:12.6:5.8|3-methyl-2-butanol||387|0.82|-367
1:12.6:5.8|Ether, isobutyl methyl|153|332|0.73|-295
1:12.6:5.8|Ethyl isopropyl ether|386|327|0.72|-315
1:12.6:5.8|1-methoxybutane|157|343|0.74|-291
1:12.6:5.8|Propane, 1-ethoxy-|146|336|0.74|-304
1:12.6:5.8|Tert-butyl methyl ether|165|328|0.74|-314|658
1:12.6:5.8|2-pentanol|200|392|0.81|-365
1:12.6:5.8|3-methyl-1-butanol|156|404|0.81|-356|612
1:12.6:5.8:2|2,2-dimethoxypropane|226|351|0.85|-459
1:12.6:5.8:2|2-isopropoxyethanol|213|415|0.9|-473
1:12.6:5.8:2|1,5-pentanediol|253|514|0.99|-529
1:12.6:5.8:2|Diethoxymethane|207|359|0.83|-450
1:12.6:5.8:2|2,4-pentanediol|318|491|0.96|-505
1:12.6:5.8:2|3-methoxy-1-butanol|188|432|0.92|-474
1:12.6:5.8:2|2-propoxyethanol|198|425|0.91|-458
1:12.6:5.8:2|1,1-dimethoxypropane|176|361|0.86|-444
1:12.6:5.8:2|1,4-pentanediol|253|475|0.99|-506
1:12.6:5.8:2|1-Ethoxy-2-methoxyethane|191|361|0.85|-443
1:12.6:5.8:2|2,3-pentanediol|238|461|0.98|-502
1:12.6:5.8:2|3-methyl-1,3-butanediol|270|481|0.94|-522
1:12.6:5.8:3|2-(2-methoxyethoxy)ethanol|203|467|1.04|-670|514
1:12.6:5.8:3|Trimethyl orthoacetate|215|382|0.94|-611
1:12.6:6|Methylcyclopentane|131|345|0.75|-138|531
1:12.6:6|Cyclohexane|280|354|0.77|-156|517
1:12.6:6|3,3-dimethyl-1-butene|158|314|0.65|-88
1:12.6:6|2,3-dimethyl-1-butene|116|329|0.68|-93
1:12.6:6|2,3-dimethyl-2-butene|199|346|0.71|-101
1:12.6:6|1-hexene|133|337|0.67|-74|518
1:12.6:6|Cis-3-hexene|159|340|0.68|-86
1:12.6:6|2-methyl-2-pentene|138|340|0.69|-98
1:12.6:6|4-methyl-1-pentene|119|327|0.66|-80
1:12.6:6|3-methyl-1-pentene|119|327|0.67|-78
1:12.6:6|2-ethyl-1-butene|141|338|0.69|-87
1:12.6:6|2-methyl-1-pentene|137|335|0.68|-90
1:12.6:6|2-hexene|140|341|0.67|-86
1:12.6:6|Cyclopropane, isopropyl-|160|331|0.69|-48
1:12.6:6|Cyclopropane, 1,1,2-trimethyl-|135|326|0.69|-96
1:12.6:6|Trans-4-Methyl-2-pentene|132|332|0.67|-92
1:12.6:6|Ethylcyclobutane|130|343|0.73|-59|485
1:12.6:6|Trans-3-Methyl-2-pentene|135|341|0.69|-95
1:12.6:6|3-Hexene, (3Z)-|134|340|0.68|-79
1:12.6:6|Cis-2-hexene|132|342|0.68|-84
1:12.6:6|Cis-3-Methyl-2-pentene|138|344|0.69|-94
1:12.6:6|Cis-4-Methyl-2-pentene|138|330|0.67|-87
1:12.6:6.16|Cyclohexanethiol|243|432|0.98|-141
1:12.6:6.16|Thiepane|274|428|0.99|-113
1:12.6:6.16|Thiophene, tetrahydro-2,5-dimethyl-, cis-|184|416|0.92|-120
1:12.6:6.17:2|1,2-dichlorohexane|202|445|1.09|-243
1:12.6:6.17:2|1,6-dichlorohexane|260|478|1.07|-241
1:12.6:6.35:2|1,6-dibromohexane|272|519|1.6|-160
1:12.6:6.35:2|1,2-dibromohexane|262|360|1.58|-151
1:12.6:6.35:2|3,4-Dibromohexane|247|468|1.6|-166
1:12.6:6.53:2|1,6-diiodohexane|283|523|2.03|-59
1:12.6:6.7:2|Diethylaminoacetonitrile|255|442|0.87|16
1:12.6:6.7:2|Acetone, azine|261|406|0.84|-58
1:12.6:6.8|Hexanal|215|403|0.83|-252
1:12.6:6.8|Pinacolone|222|379|0.72|-329
1:12.6:6.8|2-ethylbutanal|184|391|0.81|-300
1:12.6:6.8|4-methyl-2-pentanone|188|389|0.8|-382|748
1:12.6:6.8|Cyclohexanol|299|434|0.96|-348|573
1:12.6:6.8|Isobutyl vinyl ether|161|356|0.76|-211
1:12.6:6.8|N-butyl vinyl ether|181|367|0.79|-219
1:12.6:6.8|Ethyl isopropyl ketone|390|391|0.81|-326
1:12.6:6.8|3-hexanone|218|397|0.81|-320
1:12.6:6.8|2-hexanone|218|401|0.81|-322|693
1:12.6:6.8|Oxepane|192|391|0.89|-265
1:12.6:6.8|Trans-2-hexen-1-ol||430|0.85
1:12.6:6.8|Trans-2-hexen-1-ol|429|445|0.85|-241
1:12.6:6.8|1-propene, 3-propoxy-|178|364|0.78|-206
1:12.6:6.8|1-hexen-3-ol|201|407|0.83|-235
1:12.6:6.8|Tetramethylethylene oxide|245|364|0.82|-248
1:12.6:6.8|Cyclopentanol, 2-methyl-, cis-|225|422|0.94|-346
1:12.6:6.8|5-hexen-2-ol|201|412|0.84|-236
1:12.6:6.8|Tert-butyl vinyl ether|161|348|0.77|-213
1:12.6:6.8|1-methylcyclopentanol|309|409|0.9|-352
1:12.6:6.8|Cyclopentanemethanol|395|436|0.93|-297
1:12.6:6.8|2-ethyltetrahydrofuran|195|380|0.86|-96
1:12.6:6.8|4-methyl-3-penten-2-ol|184|407|0.84|-253
1:12.6:6.8|4-hexen-1-ol|213|432|0.85|-240
1:12.6:6.8|Cis-3-hexen-1-ol|364|430|0.85|-240
1:12.6:6.8:2|2-ethylbutanoic acid|241|466|0.92|-558
1:12.6:6.8:2|2-methylpentanoic acid||468|0.92
1:12.6:6.8:2|Ethyl isobutyrate|175|384|0.87|-533|711
1:12.6:6.8:2|Tetrahydropyran-2-methanol|252|462|1.03|-438
1:12.6:6.8:2|3-methylvaleric acid|232|470|0.93
1:12.6:6.8:2|Sec-butyl acetate|174|381|0.87|-537|695
1:12.6:6.8:2|Ethyl butyrate|176|394|0.87|-528|708
1:12.6:6.8:2|Propyl propionate|197|395|0.88|-518
1:12.6:6.8:2|Isobutyl acetate|176|390|0.87|-529|694
1:12.6:6.8:2|Isopentyl formate|180|397|0.88|-489
1:12.6:6.8:2|Hexanoic acid|269|478|0.92|-584
1:12.6:6.8:2|Tert-butyl acetate|211|371|0.87|-554|708
1:12.6:6.8:2|Methyl isovalerate|185|389|0.88|-539
1:12.6:6.8:2|1,4-cyclohexanediol|416||1.18
1:12.6:6.8:2|2,2-dimethylbutyric acid|258|461|0.93|-567
1:12.6:6.8:2|Methyl valerate|182|401|0.89|-514
1:12.6:6.8:2|Isopropyl propionate|185|383|0.87|-535
1:12.6:6.8:2|Amyl formate|200|399|0.89|-483
1:12.6:6.8:2|4-methylvaleric acid|240|473|0.92|-564
1:12.6:6.8:2|3,3-dimethylbutyric acid|279|457|0.91|-566
1:12.6:6.8:2|Glycidyl isopropyl ether|209|411|0.92|-343
1:12.6:6.8:2|Diacetone alcohol|226|441|0.94|-593|953
1:12.6:6.8:2|Butyl acetate|196|399|0.88|-529|663
1:12.6:6.8:2|2-ethyl-2-methyl-1,3-dioxolane|191|392|0.94|-390
1:12.6:6.8:2|Methyl pivalate|202|375|0.89|-530
1:12.6:6.8:2|Cyclohexyl hydroperoxide|253|330|1.02|-244
1:12.6:6.8:2|Cis-1,2-cyclohexanediol|368|393|1.03|-472
1:12.6:6.8:2|1,1-diethoxyethene|186|378|0.79|-349
1:12.6:6.8:3|2-ethoxyethyl acetate|211|430|0.97|-649|653
1:12.6:6.8:3|Paraldehyde|285|397|0.99|-673|508
1:12.6:6.8:6|Fructose|376||1.69|-1266
1:12.6:7|Norcarane|201|387|0.85|-32
1:12.6:7|4-methyl-1-cyclohexene|154|376|0.8|-75
1:12.6:7|3-methyl-1-cyclohexene|150|376|0.8
1:12.6:7|Cyclohexene, 1-methyl-|153|383|0.81|-70
1:12.6:7|1-heptyne|192|373|0.73|101
1:12.6:7|Cycloheptene|218|388|0.82|-5
1:12.6:7|2-heptyne|275|387|0.74|51
1:12.6:7|Methylenecyclohexane|168|376|0.81|-61
1:12.6:7|2-methyl-1,5-hexadiene|144|361|0.72|70
1:12.6:7|2,4-dimethyl-1,3-pentadiene|157|367|0.73|3
1:12.6:7|1,2-dimethylcyclopentene|183|378|0.79|-75
1:12.6:7|3-heptyne|143|382|0.73|49
1:12.6:7|Vinylcyclopentane|147|372|0.78|-35
1:12.6:7|1,5-dimethylcyclopentene|155|372|0.78|-62
1:12.6:7|4,4-dimethyl-2-pentyne|191|356|0.72|32
1:12.6:7|1-ethyl-1-cyclopentene|154|379|0.79|-53
1:12.6:7|5-methyl-1-hexyne|149|364|0.73|62
1:12.6:7|2-hexyne, 5-methyl-|181|375|0.74|41
1:12.6:7|1-pentyne, 4,4-dimethyl-|197|348|0.71|51
1:12.6:7|2-methyl-3-hexyne|156|367|0.73|42
1:12.6:7.8|Cycloheptanone|252|454|0.95|-298
1:12.6:7.8|2-methylcyclohexanone|259|438|0.93
1:12.6:7.8|4-methylcyclohexanone|233|444|0.91|-310
1:12.6:7.8|3-methylcyclohexanone|199|442|0.91
1:12.6:7.8|Cyclohexanecarboxaldehyde|308|428|0.9|-257
1:12.6:7.8|2-hepten-1-al|206|439|0.86|-195
1:12.6:7.8|5166-53-0|198|429|0.85|-226
1:12.6:7.8|5-methyl-5-hexen-2-one|203|423|0.85|-222
1:12.6:7.8|Cyclohexanol, 2-methylene-|251|471|0.96|-278
1:12.6:7.8:2|Isobutyl acrylate|212|410|0.89|-430|700
1:12.6:7.8:2|Butyl acrylate|210|420|0.89|-423|541
1:12.6:8|Vinylcyclohexene|164|403|0.83|30|530
1:12.6:8|1,5-cyclooctadiene|204|422|0.88|24
1:12.6:8|Cis-1,2-divinylcyclobutane||386|0.78|101
1:12.6:8|Cyclohexene, 1-ethenyl-||417|0.86
1:12.6:8|Ac1l39dy|220|417|0.88|-67
1:12.6:8|Cyclooctyne|272|431|0.87|101
1:12.6:8|1,2-dimethylenecyclohexane|219|398|0.84|0
1:12.6:8|1-octen-3-yne|284|407|0.77|141
1:12.6:9|Cumene|177|426|0.86|-41|697
1:12.6:9|Mesitylene|228|438|0.86|-63|772
1:12.6:9|1,2,3-trimethylbenzene|248|449|0.89|-58|743
1:12.7:2.8:12.12|Magnesium nitrate hexahydrate|362|420|1.46
1:12.7:2.8:12.27|Cobalt(II) nitrate hexahydrate|328||1.88
1:12.7:2.8:12.28|Nickel(II) nitrate hexahydrate|330||2.05
1:12.7:4.8:9.17:2|Hydrazine perchlorate hemihydrate|410||1.94
1:12.8:14.17:2.29|Copper(II) perchlorate hexahydrate|355||2.22
1:12.8:6.17:2.20|Calcium chloride hexahydrate|572||1.71
1:12.8:6.17:3.63|Europium(III) chloride hexahydrate|1123||4.89
1:13.6:4.7:3|Diethylenetriamine|234|480|0.96|-165|630
1:13.6:5.7|Isopentylamine|213|369|0.75|-210
1:13.6:5.7|Amylamine|222|378|0.75|-146
1:13.6:5.7|N-butylmethylamine|198|364|0.76|-141
1:13.6:5.7|1,2-dimethylpropylamine|223|354|0.76|-144
1:13.6:5.7|3-aminopentane|214|362|0.75|-150
1:13.6:5.7|N,n-diethylmethylamine|77|339|0.7|-106
1:13.6:5.7|Dimethyl-n-propylamine|179|338|0.72|-101
1:13.6:5.7|Tert-Amylamine|168|350|0.73|-144
1:13.6:5.7|Neopentylamine|354|355|0.75|-144
1:13.6:5.7|N-ethylpropylamine|351|358|0.72|-144
1:13.6:5.7.8|2-(isopropylamino)ethanol|402|442|0.9|-289
1:13.6:5.7.8|1-dimethylamino-2-propanol|188|398|0.84|-272
1:13.6:5.7.8|5-amino-1-pentanol|312|495|0.95|-308
1:13.6:5.7.8|3-dimethylamino-1-propanol|238|437|0.87|-270
1:13.6:5.7.8|2-(propylamino)ethanol|260|456|0.9|-285
1:13.6:5.7.8|2-(dimethylamino)propan-1-ol|224|423|0.88|-274
1:13.6:5.7.8:2|N-methyldiethanolamine|252|518|1.04|-426|578
1:13.6:5.7.8:2|2-amino-2-ethyl-1,3-propanediol|311|426|1.1|-463
1:13.6:5.7.8:2|Methylaminoacetaldehyde dimethyl acetal|200|413|0.93|-399
1:13.6:5.7.8:2|N,n-dimethylformamide dimethyl acetal|188|377|0.9|-395
1:13.6:6.17|1-chlorohexane|179|408|0.87|-196
1:13.6:6.17|2-chlorohexane|172|397|0.87|-246
1:13.6:6.17|3-chlorohexane|172|394|0.87|-223
1:13.6:6.17|2-Chloro-4-methylpentane|157|389|0.86|-228
1:13.6:6.17|3-(chloromethyl)pentane|172|399|0.89|-193
1:13.6:6.35|1-bromohexane|188|429|1.17|-194
1:13.6:6.35|2-bromohexane|202|412|1.17|-182
1:13.6:6.35|3-bromohexane|202|416|1.18|-183
1:13.6:6.35|1-bromo-4-methylpentane|202|418|1.17|-183
1:13.6:6.35|3-bromo-3-methylpentane|181|403|1.18|-185
1:13.6:6.35|1-bromo-2-methylpentane|202|412|1.16|-182
1:13.6:6.53|1-iodohexane|199|455|1.43|-130
1:13.6:6.7|Cyclohexylamine|255|407|0.82|-148|548
1:13.6:6.7|2-methylpiperidine|271|391|0.84|-125
1:13.6:6.7|Hexamethyleneimine|236|409|0.86|-89|552
1:13.6:6.7|1-methylpiperidine|170|375|0.82|-52
1:13.6:6.7|4-methylpiperidine|278|399|0.87|-110
1:13.6:6.7|3-methylpiperidine|246|398|0.84
1:13.6:6.7|N-ethyl-2-methylallylamine|194|378|0.75|-31
1:13.6:6.7|1,2-dimethylpyrrolidine|204|377|0.8|-66
1:13.6:6.7.8|4-ethylmorpholine|210|418|0.9|-188
1:13.6:6.7.8|Hexanamide|374|531|1|-423
1:13.6:6.7.8|N,n-diethylacetamide|240|472|0.91|-335
1:13.6:6.7.8|N,n-dimethylbutyramide|233|459|0.91|-311
1:13.6:6.7.8|N-butylacetamide|386|502|0.9|-381
1:13.6:6.7.8|1-pyrrolidineethanol|478|460|0.98|-205
1:13.6:6.7.8|3-hydroxy-1-methylpiperidine|262|457|0.96|-232
1:13.6:6.7.8|3-piperidinemethanol|334|497|1.03|-271
1:13.6:6.7.8|2,6-dimethylmorpholine|185|420|0.93|-264
1:13.6:6.7.8|Nsc406180|427|488|0.9|-269
1:13.6:6.8.17|6-chlorohexanol|375|466|1.02|-376
1:13.6:6.8:2.35|Bromoacetaldehyde diethyl acetal|247|443|1.28|-450|448
1:13.6:6.9|1-fluorohexane|170|361|0.8|-341
1:13.6:7.35|Bromocycloheptane|232|336|1.31|-143
1:13.6:7.35|1-bromo-3-methylcyclohexane|232|454|1.27|-167
1:13.6:7.35|(bromomethyl)cyclohexane|236|445|1.28|-146
1:13.6:7.7|Heptanenitrile|209|456|0.81|-83
1:14.4.6:10.8:4|Beryllium 2,4-pentanedioate|381|543|1.17
1:14.6:10|P-Cymene|205|450|0.86|-78|709
1:14.6:4.8:8.25|Manganese(II) acetate tetrahydrate|353||1.59
1:14.6:4.8:8.27|Cobalt(II) acetate tetrahydrate|413||1.71
1:14.6:5.7:2|1,5-diaminopentane|285|451|0.87|-119
1:14.6:5.7:2|Bis(dimethylamino)methane|218|357|0.75|-51|453
1:14.6:5.7:2|N,N-Dimethyl-1,3-propanediamine|208|402|0.83|-77|492
1:14.6:5.7:2.8|123-84-2|223|428|0.98|-254
1:14.6:5.8.14|Trimethylethoxysilane|190|349|0.76
1:14.6:5.82|Ethyltrimethylplumbane||402|1.88
1:14.6:5.8:2.14|Methyldiethoxysilane|371|371|0.83
1:14.6:6|2,2-dimethylbutane|174|323|0.64|-214|678
1:14.6:6|2,3-dimethylbutane|145|331|0.66|-207|669
1:14.6:6|3-methylpentane|110|336|0.66|-202|551
1:14.6:6|2-Methylpentane|120|333|0.65|-205|537
1:14.6:6.14|Allyltrimethylsilane||358|0.72
1:14.6:6.16|1-hexanethiol|193|426|0.84|-176
1:14.6:6.16|Propyl sulfide|170|416|0.81|-170
1:14.6:6.16|Isopropyl sulfide|195|393|0.81|-182
1:14.6:6.16|Butyl ethyl sulfide|178|417|0.84|-172
1:14.6:6.16|Amyl methyl sulfide|179|421|0.84|-167
1:14.6:6.16|Sulfide, isopropyl propyl|177|405|0.83|-171
1:14.6:6.16|2-hexanethiol|126|412|0.83|-136
1:14.6:6.16|Sulfide, methyl tert-pentyl|194|423|0.84|-175
1:14.6:6.16:2|Propyl disulfide|188|469|0.96|-172
1:14.6:6.16:2|1,6-hexanedithiol|252|510|0.99|-135
1:14.6:6.16:2|Isopropyl disulfide|204|450|0.94|-134
1:14.6:6.7:2|1-(2-aminoethyl)pyrrolidine|492|439|0.9|-18
1:14.6:6.7:2|N,n'-dimethylpiperazine|272|403|0.86|19|472
1:14.6:6.7:2|(1r,2r)-(-)-1,2-diaminocyclohexane|288|461|0.95
1:14.6:6.7:2|N-methylhomopiperazine|306|427|0.91|-25
1:14.6:6.7:2|Cis-1,2-cyclohexanediamine|327|497|0.95|-109
1:14.6:6.8|3-methyl-3-pentanol|250|402|0.83|-405
1:14.6:6.8|2-ethyl-1-butanol|258|428|0.83|-359|588
1:14.6:6.8|2-methyl-1-pentanol|203|430|0.83|-361
1:14.6:6.8|4-methyl-2-pentanol|183|405|0.81|-395|607
1:14.6:6.8|Diisopropyl ether|188|342|0.72|-352|678
1:14.6:6.8|1-hexanol|227|430|0.81|-378|553
1:14.6:6.8|Propyl ether|158|363|0.75|-329|448
1:14.6:6.8|Pinacolyl alcohol|279|394|0.81
1:14.6:6.8|3-methyl-2-pentanol|432|415|0.83|-372
1:14.6:6.8|2-methyl-3-pentanol|188|401|0.82|-396
1:14.6:6.8|3-methyl-1-pentanol||426|0.82
1:14.6:6.8|2-methyl-2-pentanol|170|394|0.84|-384
1:14.6:6.8|2,3-dimethyl-2-butanol|263|392|0.82|-411
1:14.6:6.8|3-hexanol||416|0.82|-392
1:14.6:6.8|3,3-dimethyl-1-butanol|213|416|0.84|-372
1:14.6:6.8|4-methyl-1-pentanol|203|424|0.81|-362
1:14.6:6.8|2-hexanol||411|0.82|-392
1:14.6:6.8|Ether, isopropyl propyl|165|355|0.74|-337
1:14.6:6.8|Butyl ethyl ether|149|362|0.75|-324
1:14.6:6.8|Tert-butyl ethyl ether|179|346|0.74|-351
1:14.6:6.8|2,2-dimethylbutan-1-ol|258|410|0.83|-366
1:14.6:6.8|Butane, 2-ethoxy-|165|354|0.75|-336
1:14.6:6.8|Tert-amyl methyl ether|182|360|0.77|-342|618
1:14.6:6.8|Amyl methyl ether|180|372|0.76|-312
1:14.6:6.8.14|Ethoxydimethylvinylsilane||372|0.79
1:14.6:6.8.16|Dipropyl sulfoxide|298|475|0.97|-329
1:14.6:6.8:2|Acetal|167|375|0.83|-491
1:14.6:6.8:2|Hexylene glycol|223|471|0.92|-576
1:14.6:6.8:2|2-butoxyethanol|198|444|0.9|-480|511
1:14.6:6.8:2|1,6-hexanediol|315|481|1.08|-570
1:14.6:6.8:2|1,2-diethoxyethane|199|394|0.84|-451|443
1:14.6:6.8:2|1-propoxy-2-propanol|193|423|0.89|-494
1:14.6:6.8:2|2,5-hexanediol|316|502|0.96|-544
1:14.6:6.8:2|2-propanol, 1-(1-methylethoxy)-|210|411|0.88|-498
1:14.6:6.8:2|2-isobutoxyethanol|225|428|0.89|-495
1:14.6:6.8:3|2-(2-ethoxyethoxy)ethanol|197|475|0.99|-607|463
1:14.6:7|Methylcyclohexane|147|374|0.77|-190|523
1:14.6:7|Cycloheptane|265|392|0.81|-157
1:14.6:7|1-heptene|154|367|0.7|-98
1:14.6:7|Cis-2-heptene|164|370|0.71|-105
1:14.6:7|Trans-3-heptene|137|369|0.7|-109
1:14.6:7|2,3,3-trimethyl-1-butene|162|351|0.71|-118
1:14.6:7|2,4-dimethyl-2-pentene|146|356|0.7|-123
1:14.6:7|4,4-dimethylpent-2-ene|158|350|0.69|-122
1:14.6:7|4,4-dimethylpent-2-ene|138|354|0.7|-105
1:14.6:7|4,4-dimethyl-1-pentene|137|346|0.68|-111
1:14.6:7|3-ethyl-2-pentene|150|368|0.72|-120
1:14.6:7|Trans-1,2-dimethylcyclopentane|155|365|0.75|-171
1:14.6:7|Cis-1,2-dimethylcyclopentane|219|373|0.77|-165
1:14.6:7|Gem-dimethylcyclopentane|204|361|0.75|-172
1:14.6:7|Ethylcyclopentane|135|377|0.77|-163|535
1:14.6:7|1,trans-3-dimethylcyclopentane|139|364|0.74|-168
1:14.6:7|2,4-dimethyl-1-pentene|149|355|0.69|-117
1:14.6:7|Cis-1,3-Dimethylcyclopentane|139|365|0.74|-170
1:14.6:7|2-methyl-2-hexene|143|368|0.7|-120
1:14.6:7|3-methyl-1-hexene|152|357|0.69|-95
1:14.6:7|3404-62-4||362|0.7|-110
1:14.6:7|2,3-dimethyl-1-pentene|136|357|0.71|-117
1:14.6:7|3,3-dimethyl-1-pentene|139|350|0.7|-109
1:14.6:7|4-methyl-1-hexene|132|360|0.69|-102
1:14.6:7|3-ethyl-1-pentene|146|357|0.69|-101
1:14.6:7|2-methyl-1-hexene|170|365|0.7|-108
1:14.6:7|3,4-dimethyl-1-pentene|137|355|0.69|-110
1:14.6:7|2,3-dimethyl-2-pentene|155|369|0.73|-111
1:14.6:7|2-methylhex-3-ene|131|359|0.69|-113
1:14.6:7|5-methyl-1-hexene|152|358|0.69|-100
1:14.6:7|2-ethyl-3-methylbut-1-ene|138|359|0.72|-114
1:14.6:7|2-ethyl-1-pentene|153|367|0.71|-108
1:14.6:7|(e)-3,4-dimethyl-2-pentene|160|364|0.71|-128
1:14.6:7|Trans-2-Heptene|164|371|0.7|-110
1:14.6:7|Cis-3,4-dimethyl-2-pentene|149|365|0.71|-134
1:14.6:7|(e)-3-methyl-3-hexene|132|367|0.71|-113
1:14.6:7|(e)-2-methyl-3-hexene|132|361|0.69|-113
1:14.6:7|(z)-3-methyl-2-hexene|155|370|0.71|-143
1:14.6:7|4-methylhex-2-ene||359|0.7|-115
1:14.6:7|4-methylhex-2-ene|147|361|0.69|-115
1:14.6:7|(z)-3-methyl-3-hexene|150|368|0.71|-116
1:14.6:7|2-hexene, 5-methyl-|149|360|0.69|-127
1:14.6:7|3-Heptene, (3Z)-|137|369|0.7|-104
1:14.6:7.8|Cis-4-Methylcyclohexanol|264|447|0.92|-413
1:14.6:7.8|Trans-4-Methylcyclohexanol|353|448|0.91|-433
1:14.6:7.8|Cyclohexanemethanol|230|456|0.93|-378
1:14.6:7.8|3-heptanone|236|419|0.82|-334|683
1:14.6:7.8|5-methyl-2-hexanone|199|412|0.89|-340
1:14.6:7.8|2-heptanone|238|424|0.81|-301|578
1:14.6:7.8|Heptanal|229|426|0.81|-312
1:14.6:7.8|Cycloheptanol|280|458|0.96|-332
1:14.6:7.8|2,4-dimethyl-3-pentanone|205|398|0.81|-353
1:14.6:7.8|4,4-dimethyl-2-pentanone|209|397|0.81|-355
1:14.6:7.8|1-methylcyclohexanol|299|428|0.92|-392|569
1:14.6:7.8|1-methoxycyclohexane|199|405|0.88|-301
1:14.6:7.8|1-hepten-4-ol|213|425|0.84|-257
1:14.6:7.8|2-methyl-3-hexanone|204|407|0.81|-341
1:14.6:7.8|Trans-2-Methylcyclohexanol|271|442|0.92|-416
1:14.6:7.8|4-heptanone|241|417|0.82|-335
1:14.6:7.8|2-hepten-1-ol, (2e)-||451|0.85
1:14.6:7.8|2,2-dimethylpentan-3-one|228|398|0.81|-356
1:14.6:7.8|3-methylhexanal|196|418|0.82|-315
1:14.6:7.8|Cis-3-methylcyclohexanol|268|441|0.92|-416
1:14.6:7.8|Cyclohexanol, 3-methyl-, (1R,3R)-rel-|273|440|0.92|-394
1:14.6:7.8|Cis-2-Methylcyclohexanol|280|438|0.94|-390
1:14.6:7.8:2|Butyl propionate|184|418|0.88|-539|678
1:14.6:7.8:2|Amyl acetate|202|423|0.88|-543|633
1:14.6:7.8:2|N-butyl glycidyl ether|332|444|0.92|-345|488
1:14.6:7.8:2|Isoamyl acetate|195|415|0.88|-548|633
1:14.6:8|Bimethallyl|198|387|0.74|-11
1:14.6:8|1-octyne|194|399|0.75|47
1:14.6:8|Vinylcyclohexane|394|400|0.82|-89
1:14.6:8|2,5-dimethyl-2,4-hexadiene|287|408|0.76|-63
1:14.6:8|Ethylidenecyclohexane|328|410|0.82|-104
1:14.6:8|Cyclohexene, 1,2-dimethyl-|189|410|0.82|-135
1:14.6:8|4-octyne|171|407|0.75|24
1:14.6:8|2-octyne|212|411|0.76|28
1:14.6:8|1,7-octadiene|203|390|0.73|8
1:14.6:8|1-ethylcyclohexene|163|409|0.82|-107
1:14.6:8|Allylcyclopentane|163|400|0.79|-64
1:14.6:8|3-octyne|169|409|0.75|27
1:14.6:8|1,3-dimethyl cyclohexene|201|399|0.8|-143
1:14.6:8|Cyclooctene|260|418|0.85|-61
1:14.6:8|Trans-cyclooctene|214|419|0.85|-17
1:14.6:8.8|2-Ethyl-2-hexenal|203|448|0.86|-261|457
1:14.6:8.8:2|Butyl methacrylate|198|437|0.89|-413|562
1:14.6:8.8:5|Manganese boride [MnB2]|2100|731|5.3|-877
1:14.6:9.8|Isophorone|265|488|0.93|-294|733
1:14.8:11.16.26|Iron(II) sulfate heptahydrate|338|603|1.9
1:14.8:11.16.27|Cobalt(II) sulfate heptahydrate|370|693|2.03
1:14.8:11.16.30|Zinc sulfate heptahydrate|373||1.97
1:15.5.6:6|Triethylborane|180|368|0.7|-195
1:15.6:5.7.14|N,n-dimethyltrimethylsilylamine||359|0.74
1:15.6:5.7.50|(Dimethylamino)trimethystannane|274|399|1.22|-56
1:15.6:6.13|Triethylaluminum|225|466|0.83|-191
1:15.6:6.14|Triethylsilane|116|382|0.73
1:15.6:6.14.17|Chlorotriethylsilane|198|419|0.9
1:15.6:6.14.17|Butyldimethylchlorosilane||412|0.88
1:15.6:6.14.17|(3-chloropropyl)trimethylsilane||424|0.88
1:15.6:6.14.35|Bromotriethylsilane|224|436|1.14
1:15.6:6.15|Triethylphosphine|185|402|0.8
1:15.6:6.33|Triethylarsine||412|1.15
1:15.6:6.51|Triethylstibine|175|435|1.32|5
1:15.6:6.7|Diisopropylamine|212|357|0.72|-178|558
1:15.6:6.7|Hexylamine|252|405|0.77|-239
1:15.6:6.7|Triethylamine|158|362|0.73|-128|488
1:15.6:6.7|Dipropylamine|210|381|0.74|-156|533
1:15.6:6.7|N,n-dimethylbutylamine|369|365|0.72|-124
1:15.6:6.7|Ethylbutylamine|195|378|0.74|-146
1:15.6:6.7|N,n-dimethylisobutylamine|354|353|0.71|-129
1:15.6:6.7|2-butanamine, 3,3-dimethyl-|253|374|0.77|-186
1:15.6:6.7.8|2-(diethylamino)ethanol|203|435|0.89|-306|593
1:15.6:6.7.8|2-(butylamino)ethanol|271|472|0.89|-307
1:15.6:6.7.8|2-(tert-butylamino)ethanol|317|453|0.88|-315
1:15.6:6.7.8:3|Triethanolamine|295|623|1.12|-664|589
1:15.6:6.8:3.33|Arsenic(III) ethoxide||439|1.21
1:15.6:7.17|1-chloroheptane|204|432|0.88|-214
1:15.6:7.17|4-chloroheptane|184|429|0.87|-247
1:15.6:7.17|3-chloroheptane|184|429|0.87|-247
1:15.6:7.17|2-chloroheptane|184|414|0.87|-245
1:15.6:7.35|1-bromoheptane|217|452|1.14|-218
1:15.6:7.35|2-bromoheptane|320|439|1.13|-205
1:15.6:7.35|4-bromoheptane|213|436|1.14|-205
1:15.6:7.53|1-iodoheptane|225|474|1.37|-153
1:15.6:7.53|Heptane, 3-iodo-|212|452|1.37|-156
1:15.6:7.7|N-methylcyclohexylamine|265|420|0.87|-140
1:15.6:7.7|1-ethylpiperidine|253|406|0.82|-75
1:15.6:7.7|Heptamethyleneimine|302|448|0.9|-127
1:15.6:7.7|2,6-dimethylpiperidine|287|401|0.82|-151
1:15.6:7.7|Cyclohexanemethylamine|436|435|0.87|-138
1:15.6:7.7|Allyldiethylamine|199|383|0.75|-29
1:15.6:7.7|3,5-dimethylpiperidine|277|417|0.85|-153
1:15.6:7.9|1-fluoroheptane|200|395|0.81|-360
1:15.8:11.11:2.33|Sodium hydrogen arsenate heptahydrate|403||1.87
1:16.6:10|Limonene|183|449|~0.68|-73|510
1:16.6:10.8|Camphor|452|477|~0.78|-353
1:16.6:13.8:5|Calcium carbide|2573||2.22|-60
1:16.6:6.7.17|Triethylamine hydrochloride|533|387|1.07|-205
1:16.6:6.7:2|Temed|215|394|0.77|-67
1:16.6:6.7:2|N,n-diethylethylenediamine|458|417|0.83|-103
1:16.6:6.7:2|N,n'-diethylethylenediamine|263|419|0.83|-97
1:16.6:6.7:2|N,n-dimethyl-n'-ethylethylenediamine|243|408|0.74|-82
1:16.6:6.8.14|Triethylsilanol||427|0.86
1:16.6:6.8.14|3-(trimethylsilyl)-1-propanol||414|0.82
1:16.6:7|2,4-dimethylpentane|154|354|0.67|-235
1:16.6:7|2,2,3-trimethylbutane|249|354|0.69|-236
1:16.6:7|3,3-dimethylpentane|139|359|0.69|-234
1:16.6:7|2,3-dimethylpentane|149|363|0.69|-233|608
1:16.6:7|2,2-dimethylpentane|149|352|0.67|-238
1:16.6:7|2-methylhexane|155|363|0.68|-230
1:16.6:7|3-ethylpentane|155|367|0.7|-225
1:16.6:7.16|1-heptanethiol|230|450|0.84|-200
1:16.6:7.8|1-heptanol|240|451|0.82|-403|548
1:16.6:7.8|2-heptanol||432|0.82
1:16.6:7.8|4-heptanol|232|434|0.82|-416
1:16.6:7.8|Ethanol, pentamethyl-|290|401|0.84|-393
1:16.6:7.8|2,3-dimethyl-3-pentanol|243|413|0.83|-390
1:16.6:7.8|Triethylcarbinol|260|415|0.84|-385
1:16.6:7.8|3-methyl-3-hexanol|421|420|0.82|-386
1:16.6:7.8|2,4-dimethyl-3-pentanol|203|415|0.83|-392
1:16.6:7.8|2,4-dimethyl-2-pentanol|253|406|0.81|-390
1:16.6:7.8|2-methyl-2-hexanol|336|415|0.81|-385
1:16.6:7.8|5-methyl-2-hexanol|411|424|0.81|-388
1:16.6:7.8|5-methyl-1-hexanol|335|443|0.82|-381
1:16.6:7.8|Ethyl tert-amyl ether|193|375|0.76|-380
1:16.6:7.8|2-hexanol, 3-methyl-|199|426|0.82|-388
1:16.6:7.8|2,2-dimethyl-3-pentanol|282|409|0.83|-390
1:16.6:7.8|2,3-dimethyl-2-pentanol|217|403|0.8|-390
1:16.6:7.8|Tert-butyl isopropyl ether|185|360|0.74|-393
1:16.6:7.8|2-Methyl-1-hexanol||438|0.83
1:16.6:7.8|1-ethoxypentane|191|391|0.76|-354
1:16.6:7.8|Ethyl isopentyl ether|176|385|0.77|-359
1:16.6:7.8|Butyl isopropyl ether|176|380|0.76|-359
1:16.6:7.8|Butane, 1-propoxy-|191|390|0.78|-354
1:16.6:7.8|(3s)-heptan-3-ol|203|436|0.82|-384
1:16.6:7.8:3|Dipropylene glycol monomethyl ether|193|476|0.95|-657|543
1:16.6:8|Cis-1,4-Dimethylcyclohexane|186|397|0.78|-216
1:16.6:8|Trans-1,4-Dimethylcyclohexane|236|392|0.77|-222
1:16.6:8|(1α,2α,4β)-1,2,4-Trimethylcyclopentane|142|390|0.76|-134
1:16.6:8|Diisobutylene|179|374|0.72|-146
1:16.6:8|2,4,4-trimethyl-2-pentene|167|378|0.72|-142
1:16.6:8|1-octene|171|394|0.71|-124
1:16.6:8|Cyclooctane|288|424|0.83|-168
1:16.6:8|2,3,3-trimethyl-1-pentene|204|381|0.73|-167
1:16.6:8|2,3,4-trimethyl-2-pentene|160|389|0.74|-143
1:16.6:8|1,1-dimethylcyclohexane|240|393|0.78|-219
1:16.6:8|Cis-4-octene|179|396|0.71|-129
1:16.6:8|2-methyl-2-heptene|151|395|0.72|-141
1:16.6:8|Trans-1-ethyl-2-methylcyclopentane|164|394|0.76|-195
1:16.6:8|2-ethyl-1-hexene|164|393|0.73|-132
1:16.6:8|Ethylcyclohexane|162|405|0.79|-212|511
1:16.6:8|Cyclopentane, propyl-|156|404|0.78|-189
1:16.6:8|Cis-1,2-dimethylcyclohexane|223|403|0.8|-212
1:16.6:8|Cyclohexane, 1,3-dimethyl-, (1R,3R)-rel-|183|393|0.79|-216
1:16.6:8|1,2,4-trimethylcyclopentane|142|383|0.74|-222
1:16.6:8|2,5-dimethyl-2-hexene|146|386|0.72|-149
1:16.6:8|Cyclopentane, 1-ethyl-3-methyl-|165|394|0.76|-196
1:16.6:8|Cyclopentane, 1-ethyl-3-methyl-||394|0.77|-194
1:16.6:8|Isopropylcyclopentane|162|400|0.78|-101
1:16.6:8|1,1,3-trimethylcyclopentane|131|378|0.74|-133
1:16.6:8|6-Methyl-1-heptene|163|386|0.71|-124
1:16.6:8|Trans-1,2-Dimethylcyclohexane|185|397|0.78|-218
1:16.6:8|5,5-dimethylhex-1-ene|181|375|0.71|-134
1:16.6:8|2,3-dimethyl-2-hexene|158|395|0.74|-197
1:16.6:8|2-methyl-1-heptene|183|392|0.71|-131
1:16.6:8|1-ethyl-1-methylcyclopentane|129|395|0.78|-194
1:16.6:8|Cis-3-octene|147|396|0.72|-129
1:16.6:8|Camphocean|251|387|0.77|-134
1:16.6:8|2,3-dimethyl-1-hexene|149|384|0.72|-137
1:16.6:8|2-ethyl-3-methyl-1-pentene|149|386|0.73|-133
1:16.6:8|Cyclopentane, 1-ethyl-2-methyl-|167|401|0.79|-191
1:16.6:8|1-pentene, 3-ethyl-2-methyl-|160|382|0.73|-138
1:16.6:8|Cis-1,3-Dimethylcyclohexane|198|398|0.77|-223
1:16.6:8|3-methyl-2-heptene||395|0.73|-140
1:16.6:8|Trans-3-octene|163|396|0.72|-129
1:16.6:8|Cis-2-Octene|172|399|0.72|-136
1:16.6:8|Cis-2,2-dimethyl-3-hexene|136|379|0.71|-126
1:16.6:8|2,2-dimethylhex-3-ene|177|374|0.7|-145
1:16.6:8|Cis-4-Octene|154|396|0.72|-129
1:16.6:8|Trans-2-Octene|185|398|0.72|-136
1:16.6:8.8|Octanal|250|447|0.82|-331|473
1:16.6:8.8|2-ethylhexanal|173|434|0.85|-348|458
1:16.6:8.8:2|Isobutyl isobutyrate|193|421|0.85|-587|697
1:16.7:2.8:8.42|Ammonium molybdate(VI) tetrahydrate|673||2.5
1:16.8:12.16.48|Cadmium sulfate monohydrate|378||3.79
1:17.6:7.7|2-aminoheptane|375|414|0.77|-196
1:17.6:7.7|1,3-dimethylpentylamine|222|406|0.77|-200
1:17.6:7.7|Heptylamine|250|426|0.78|-266
1:17.6:7.7|4-aminoheptane|237|413|0.77|-196
1:17.6:7.7|1-hexanamine, 3-methyl-|237|422|0.77|-196
1:18.6:10|Trans-Decalin|243|460|0.87|-231|561
1:18.6:10.8:4|Sebacic acid|404|647|1.27|-1083|605
1:18.6:13.8:2|Ibuprofen|349|673|~0.79|-507
1:18.6:6.14:2|Hexamethyldisilane|288|386|0.72
1:18.6:8|2,2,4-trimethylpentane|166|372|0.69|-259|686
1:18.6:8|2,3,3-trimethylpentane|172|388|0.73|-254
1:18.6:8|3,3-dimethylhexane|147|385|0.71|-258
1:18.6:8|2,2,3-trimethylpentane|161|383|0.72|-257
1:18.6:8|2,3,4-trimethylpentane|164|387|0.72|-255
1:18.6:8|3,4-dimethylhexane|150|391|0.72|-252|578
1:18.6:8|2,3-dimethylhexane|150|389|0.69|-253|711
1:18.6:8|2,4-dimethylhexane|150|383|0.7|-257
1:18.6:8|4-methylheptane|152|391|0.7|-252
1:18.6:8|3-methylheptane|153|392|0.7|-252
1:18.6:8|2,2-dimethylhexane|152|380|0.7|-262
1:18.6:8|2,5-dimethylhexane|182|382|0.69|-260
1:18.6:8|2-methylheptane|164|391|0.7|-255|693
1:18.6:8|Hexamethylethane|374|379|0.82|-269
1:18.6:8|3-ethyl-2-methylpentane|158|389|0.72|-250
1:18.6:8|3-ethylhexane|165|392|0.71|-250
1:18.6:8|3-ethyl-3-methylpentane|182|391|0.73|-253
1:18.6:8.13.17|Chlorodiisobutylaluminum|233||0.95
1:18.6:8.8|1-octanol|258|468|0.83|-426|543
1:18.6:8.8|2-ethylhexanol|203|459|0.83|-433|561
1:18.6:8.8|Butyl ether|177|415|0.77|-378|448
1:18.6:8.8:2|Di-tert-butyl peroxide|233|383|0.7|-382|443
1:18.6:8.8:3|2-(2-butoxyethoxy)ethanol|205|505|0.96|-650|498
1:18.6:9.8|2,6-dimethyl-4-heptanone|227|430|0.81|-408|669
1:18.7:3.8:18.24|Chromium(III) nitrate nonahydrate|339||1.8
1:18.7:3.8:18.26|Iron(III) nitrate nonahydrate|320||1.68
1:2.12|Magnesium hydride|600||1.45|-75
1:2.14.17:2|Dichlorosilane|151|281|~1.15|-320
1:2.16|Hydrogen sulfide|188|214|~0.98|-21|533
1:2.16:2|Hydrogen disulfide|163|344|1.33|-18
1:2.17:2.32|Dichlorogermane|205|343|1.9
1:2.20|Calcium hydride|1273||1.7|-182
1:2.3.7|Lithium amide|653||1.18|-180
1:2.32.35:2|Dibromogermane|258|362|2.8
1:2.34|Hydrogen selenide|207|232|~1.88|30
1:2.34.50|Tin(II) selenide|1134||6.18
1:2.38|Strontium hydride|1323||3.26|-180
1:2.4.8:2|Beryllium hydroxide (α)|378||1.92|-902
1:2.50|Stannane|127|221|~2.18|163
1:2.52|Hydrogen telluride|224|271|~2.59|100
1:2.56|Barium hydride|1473||4.16|-177
1:2.6.14.17:4|(chloromethyl)trichlorosilane||391|1.47
1:2.6.16:3|Carbonotrithioic acid|246|331|1.48|24
1:2.6.17.35|Bromochloromethane|185|341|1.93|-75
1:2.6.17.53|Chloroiodomethane|189|387|2.42|-12
1:2.6.17:2|Dichloromethane|178|313|1.33|-123
1:2.6.35.53|Bromoiodomethane|274|409|2.93|36
1:2.6.35:2|Dibromomethane|221|370|2.5|-29
1:2.6.53:2|Diiodomethane|279|455|3.32|68
1:2.6.7:2|Diazomethane|128|250|~0.61|212
1:2.6.7:2|Cyanamide|319|397|1.28|59
1:2.6.7:4|1h-tetrazole|430|450|1.41|236
1:2.6.8|Formaldehyde|181|254|~0.84|-109|697
1:2.6.8:2|Formic acid|281|374|1.22|-425|798
1:2.6.8:5.29:2|Copper(II) carbonate hydroxide|473||4
1:2.6.9.17|Chlorofluoromethane|138|264|~1.23|-264
1:2.6.9.35|Bromofluoromethane|161|296|~1.8|-212
1:2.6.9:2|Difluoromethane|136|222|~1.18|-451
1:2.6:2|Acetylene|192|189|~0.64|228|578
1:2.6:2.17:2|Vinylidene chloride|151|305|1.21|-24|803
1:2.6:2.17:2|Trans-1,2-Dichloroethylene|223|321|1.26|-24|733
1:2.6:2.17:2|Cis-1,2-Dichloroethene|193|333|1.28|-26|733
1:2.6:2.17:2.35:2|1,2-dibromo-1,1-dichloroethane|247|468|2.14|-113
1:2.6:2.17:2.35:2|1,2-dibromo-1,2-dichloroethane|247|468|2.14|-78
1:2.6:2.17:4|1,1,2,2-tetrachloroethane|231|419|1.6|-195
1:2.6:2.17:4|1,1,1,2-tetrachloroethane|203|403|1.54|-191
1:2.6:2.35:2|1,2-dibromoethylene|267|380|2.23
1:2.6:2.35:4|1,1,2,2-tetrabromoethane|273|521|2.97|-35|608
1:2.6:2.53:2|(e)-1,2-diiodoethene|260|461|3.06|167
1:2.6:2.7.17|Chloroacetonitrile|207|381|1.19|31
1:2.6:2.7.53|Iodoacetonitrile|235|458|2.31|117
1:2.6:2.7:2.16|1,2,5-thiadiazole|223|367|1.27|190
1:2.6:2.8|Ethenone|122|223|~0.81|-49
1:2.6:2.8.17:2|Dichloroacetaldehyde|236|364|1.44|-233
1:2.6:2.8.17:2|Chloroacetyl chloride|251|379|1.42|-284
1:2.6:2.8.35:2|Bromoacetyl bromide|282|422|2.31|-182
1:2.6:2.8.9:4|1,1′-Oxybis[1,1-difluoromethane]|150|279|1.43|-1012
1:2.6:2.8:2|Glyoxal|288|324|1.14|-241
1:2.6:2.8:2.17:2|Dichloroacetic acid|285|466|1.56|-496
1:2.6:2.8:2.9:2|Difluoroacetic acid|272|406|1.53|-868
1:2.6:2.8:4|Oxalic acid|375|569|1.9|-830
1:2.6:2.8:4.38|Strontium formate|345||2.69|-1393
1:2.6:2.8:8.82:3|Lead(II) carbonate, basic|673||6.5
1:2.6:2.9.17:3|1-fluoro-1,2,2-trichloroethane|173|376|1.54|-347
1:2.6:2.9.17:3|1,1,2-trichloro-1-fluoroethane|168|361|1.49|-356
1:2.6:2.9:2|Vinylidene fluoride|129|188|~1.13|-333|653
1:2.6:2.9:2|1,2-difluoroethene||228|~1.08|-316
1:2.6:2.9:2|1,2-difluoroethene||220|~1.08|-316
1:2.6:2.9:2.17:2|1,2-dichloro-1,1-difluoroethane|172|320|1.42|-548
1:2.6:2.9:2.17:2|1,2-dichloro-1,2-difluoroethane|172|333|1.42|-548
1:2.6:2.9:2.35:2|1,2-dibromo-1,1-difluoroethane|212|366|2.22|-465
1:2.6:2.9:3.17|2-chloro-1,1,1-trifluoroethane|168|279|1.39|-737
1:2.6:2.9:3.17|1-chloro-1,2,2-trifluoroethane|114|290|~1.34|-689
1:2.6:2.9:3.17|1-chloro-1,1,2-trifluoroethane|146|289|~1.33|-686
1:2.6:2.9:3.35|2-bromo-1,1,1-trifluoroethane|179|299|1.79|-721
1:2.6:2.9:3.53|1,1,1-trifluoro-2-iodoethane|175|328|2.13|-673
1:2.6:2.9:4|1,1,2,2-Tetrafluoroethane|184|253|~1.46|-882
1:2.6:2.9:4|Norflurane|170|247|~1.39|-896
1:2.6:3.17:4|Tetrachloropropene|210|440|1.55|-109
1:2.6:3.7.16.35|2-bromothiazole|313|444|1.82|145
1:2.6:3.7.17|2-chloroacrylonitrile|208|362|1.1|128
1:2.6:3.7:2|Malononitrile|305|492|1.19|186
1:2.6:3.8|Propiolaldehyde|395|333|0.92|72
1:2.6:3.8:2|Propiolic acid|282|330|1.14|-193
1:2.6:3.8:2.17:2|Malonyl chloride|283|451|1.45|-402
1:2.6:3.8:3|Vinylene carbonate|295|451|1.35|-460
1:2.6:4|1,3-butadiyne|238|283|0.74|460
1:2.6:4.16.17:2|2,5-dichlorothiophene|233|438|1.44|23
1:2.6:4.16.35:2|2,5-dibromothiophene|267|483|2.14|103
1:2.6:4.7:2|Fumaronitrile|369|459|0.94|268
1:2.6:4.8:2.17:2|627-63-4|271|432|1.41|-303
1:2.6:4.8:3|Maleic anhydride|326|475|1.31|-470
1:2.6:6.7.8.17:3|Strontium niobate|1498||5.11
1:2.7.11|Sodium amide|483|673|1.39|-124
1:2.7.17|Chloramine|207|310|~1.27|-53
1:2.7.9|Fluoramine|174|271|~1.21|-206
1:2.7:2.8:7.80|Mercury(II) nitrate monohydrate|352||4.3
1:2.7:2.8:9.92|Uranyl nitrate hexahydrate|333||2.81
1:2.8|Water|273|373|1|-286
1:2.8.11:2.16|Sodium sulfide nonahydrate|325||1.43
1:2.8.12.17:2|Magnesium chloride hexahydrate|390||1.56
1:2.8.17:2.25|Manganese(II) chloride tetrahydrate|361||1.91
1:2.8.17:2.50|Tin(II) chloride dihydrate|311||2.71
1:2.82|Plumbane||260
1:2.8:2|Hydrogen peroxide|273|423|1.44|-188
1:2.8:2.12|Magnesium hydroxide|623||2.37|-924
1:2.8:2.17:2.42|Molybdenum(VI) dioxydichloride|449|523|3.31|-679
1:2.8:2.20|Calcium hydroxide|853||2.2|-985
1:2.8:2.28|Nickel(II) hydroxide|503||4.1|-530
1:2.8:2.38|Strontium hydroxide|808||3.62|-959
1:2.8:3.34|Selenous acid|343||3
1:2.8:4.15.19|Potassium dihydrogen phosphate|526||2.34|-1568
1:2.8:4.16|Sulfuric acid|283|610|1.83|-814
1:2.8:4.16.25|Manganese(II) sulfate|973||3.25
1:2.8:4.19.33|Potassium dihydrogen arsenate|561||2.87
1:2.8:4.34|Selenic acid|331|533|2.95|-530
1:2.8:5.11.17|Sodium perchlorate monohydrate|745||2.02
1:2.9:2.14|Difluorosilane|151|195|~1.23|-791
1:20.5:4.8:17.11:2|Sodium tetraborate decahydrate|348|593|1.73
1:20.6.8:13.11:2|Sodium carbonate decahydrate|303||1.46
1:20.6:10|1-decene|207|444|0.74|-174|508
1:20.6:10.8|Menthol|308|530|~0.75|-440
1:20.6:10.8:2|2-ethylhexyl acetate|193|473|0.87|-612|608
1:20.6:11.8:2|2-ethylhexyl acrylate|183|489|0.88|-513|525
1:20.6:12.8:6|Tripropionin|337|449|1.11|-1288|694
1:20.6:8.8:4.14|Tetraethyl orthosilicate|191|441|0.93||447
1:20.6:9|Nonane|220|424|0.72|-275|478
1:20.6:9|2,2-dimethylheptane|160|406|0.71|-288|598
1:20.6:9|4-ethylheptane|176|414|0.72|-214|493
1:20.6:9|3-methyloctane|165|417|0.72|-270|493
1:20.6:9|4-methyloctane|157|415|0.72|-272|498
1:20.6:9|2-methyloctane|193|416|0.71|-272|493
1:20.6:9.8|Diisobutylcarbinol|207|466|0.81|-451|563
1:20.8:14.11:2.16|Sodium sulfate decahydrate|306||1.46
1:22.6:10|Decane|244|447|0.73|-301|508
1:22.6:10.8|1-decanol|280|502|0.83|-478|561
1:22.6:10.8|Isopentyl ether|195|445|0.78|-432|458
1:22.6:10.8|Pentyl ether|204|460|0.78|-435|444
1:22.6:12.8:11|Sucrose|459||1.59|-2226
1:24.6:12|1-dodecene|238|487|0.76|-226|498
1:24.6:15.8:6.23|Vanadium(III) 2,4-pentanedioate|458||1
1:24.6:22.8:10|Europium(II) selenide|954|1399|6.45|-1595
1:24.8:16.11:3.15|Sodium phosphate dodecahydrate|348||1.62
1:25.6:10.8:5.41|Niobium(V) ethoxide|278|476|1.26|-1584
1:25.6:12.17|Lauryl chloride|264|536|0.87|-392|463
1:25.8:16.11:2.15|Sodium hydrogen phosphate dodecahydrate|308||1.5
1:26.6:12|Dodecane|264|489|~0.58|-351
1:26.6:12.8|Dihexyl ether|230|493|0.79|-459|460
1:28.7.8:20.13.16:2|Aluminum ammonium sulfate dodecahydrate|368||1.65
1:28.7.8:20.16:2.26|Ammonium iron(III) sulfate dodecahydrate|310||1.71
1:3.14.17|Chlorosilane|155|243|~1.04|-142
1:3.14.53|Iodosilane|216|319|~2.72|-30
1:3.14.78|Platinum silicide|1502||12.4
1:3.15|Phosphine|139|185|~0.84|5
1:3.17.32|Chlorogermane|221|301|1.75
1:3.3.6.8:3|Lithium formate monohydrate|546||1.46
1:3.3.8:2|Lithium hydroxide monohydrate|723||1.51
1:3.31.52|Gallium(II) telluride|1097||5.44
1:3.32.35|Bromogermane|241|325|2.34
1:3.33|Arsine|157|211|~2.24|66
1:3.5.6.17:2|Methyldichloroborane||284
1:3.5.6.9:2|Borane,difluoromethyl|143|211
1:3.5.8:3|Boric acid|444||1.5|-1094
1:3.5:3.7:3|Borazine|215|326|0.82|-541
1:3.6.12.35|Methyl magnesium bromide||253
1:3.6.14.17:3|Methyltrichlorosilane|197|339|1.27|-559
1:3.6.15.17:2|Methyldichlorophosphine|355|355|1.3
1:3.6.17|Chloromethane|176|249|~1.01|-83|898
1:3.6.35|Bromomethane|179|277|1.68|-36
1:3.6.53|Methyl iodide|207|316|2.28|-12
1:3.6.7.8|Formamide|276|490|1.13|-254
1:3.6.7.8|Formaldoxime|274|382|1.13|-159
1:3.6.7.8:2|Nitromethane|244|374|1.14|-113|687
1:3.6.7.8:2|Methyl nitrite|257|261|0.99|-66
1:3.6.7.8:3|Methyl nitrate|190|338|1.21|-156
1:3.6.7:3|Azidomethane||294|0.87
1:3.6.8.15.17:2|Methyl dichlorophosphite|182|366|1.41
1:3.6.8:2.16.17|Methanesulfonyl chloride|240|432|1.48
1:3.6.8:3.9.16|Methyl fluorosulfonate|178|366|1.41
1:3.6.9|Fluoromethane|130|195|~0.89|-237
1:3.6.9:2.33|Methylarsonous difluoride|243|350|1.92
1:3.6.9:3.14|Methyltrifluorosilane|200|243||-1233
1:3.6:2.14.17:3|Vinyltrichlorosilane|178|364|1.24
1:3.6:2.17|Ethene, chloro-|119|259|0.91|22|688
1:3.6:2.17:3|1,1,1-trichloroethane|243|347|1.34|-177
1:3.6:2.17:3|1,1,2-trichloroethane|237|386|1.44|-191
1:3.6:2.35|Vinyl bromide|134|289|1.49|74
1:3.6:2.35:3|1,1,2-tribromoethane|244|462|2.62|-52
1:3.6:2.53|Vinyl iodide|169|330|2.04|102
1:3.6:2.7|Acetonitrile|229|355|0.79|41|796
1:3.6:2.7|Isocyanomethane|228|333|0.76|131
1:3.6:2.7.16|Methyl isothiocyanate|309|392|1.07|79
1:3.6:2.7.16|Methyl thiocyanate|271|406|1.07|86
1:3.6:2.7.8|Methyl isocyanate|228|311|0.96|-92|790
1:3.6:2.7.8|Methylcyanate|243|317|~0.81|-80
1:3.6:2.7.8:2|Nitroethylene|218|372|1.22|1
1:3.6:2.7:3|1h-1,2,3-triazole|296|477|1.19|173
1:3.6:2.8.17|Chloroacetaldehyde|257|360|1.19|-223
1:3.6:2.8.17|Acetyl chloride|160|324|1.11|-272|663
1:3.6:2.8.35|Acetyl bromide|177|347|1.66|-224
1:3.6:2.8.53|Acetyl iodide|220|382|2.07|-164
1:3.6:2.8.9|Acetyl fluoride|189|295|1.03|-442|707
1:3.6:2.8.9:3|2,2,2-trifluoroethanol|229|347|1.38|-932|736
1:3.6:2.8.9:3|Trifluoromethoxymethane|124|248|~1.26|-814
1:3.6:2.8:2.11|Sodium acetate|601||1.53|-709
1:3.6:2.8:2.17|Chloroacetic acid|335|462|1.4|-510
1:3.6:2.8:2.17|Methyl chloroformate|212|344|1.22|-454|748
1:3.6:2.8:2.17:3|Chloral hydrate|325|371|1.91|-483
1:3.6:2.8:2.19|Potassium acetate|582||1.57|-723
1:3.6:2.8:2.35|Bromoacetic acid|323|481|1.93|-426
1:3.6:2.8:2.35:3|Bromal hydrate|319|625|2.57|-379
1:3.6:2.8:2.81|Thallium(I) acetate|404||3.68
1:3.6:2.8:2.9|Fluoroacetic acid|308|441|1.37|-670
1:3.6:2.9|Ethene, fluoro-|113|201|~0.88|-142
1:3.6:2.9.17:2|1,1-dichloro-1-fluoroethane|170|305|1.25|-355
1:3.6:2.9.17:2|1,2-dichloro-1-fluoroethane|213|347|1.38|-338
1:3.6:2.9:2.17|1-chloro-1,1-difluoroethane|143|264|1.11|-518
1:3.6:2.9:2.17|2-chloro-1,1-difluoroethane|128|308|~1.2|-523
1:3.6:2.9:3|1,1,1-Trifluoroethane|161|226|~1.17|-745|987
1:3.6:2.9:3|1,1,2-Trifluoroethane|189|277|~1.28|-731
1:3.6:3.17|Propargyl chloride|195|329|1.03|130
1:3.6:3.17:3|1,2,3-trichloroprop-1-ene||415|1.41|-102
1:3.6:3.17:3|1-propene, 3,3,3-trichloro-|243|385|1.37|-70
1:3.6:3.17:5|1,1,2,2,3-pentachloropropane|261|464|1.63|-239
1:3.6:3.35|3-bromopropyne|212|346|1.58|183|597
1:3.6:3.7|Acrylonitrile|190|350|0.8|147|753
1:3.6:3.7.16|Thiazole|240|391|1.2|135
1:3.6:3.7.8|Isoxazole|392|369|1.08|42
1:3.6:3.7.8|Pyruvonitrile|238|365|0.97|-85
1:3.6:3.7.8.16|Acetyl isothiocyanate||406|1.15
1:3.6:3.7.8.16:2|Rhodanine|443||0.87
1:3.6:3.7:3|1,3,5-triazine|353|386|1.38|172
1:3.6:3.7:3.8:2|5-azauracil||468|0.86
1:3.6:3.8.17|Acryloyl chloride|349|349|1.11|-139|736
1:3.6:3.8.17:3|1,1,1-trichloroacetone|266|422|1.44|-311
1:3.6:3.8.17:3|Oxirane, (trichloromethyl)-|260|422|1.5|-258
1:3.6:3.8.17:3|2,3-dichloropropionyl chloride|248|415|1.48|-307
1:3.6:3.8.9:3|1,1,1-trifluoroacetone|178|295|1.25|-815
1:3.6:3.8:2.17:3|Methyl trichloroacetate|256|425|1.49|-516
1:3.6:3.8:2.9:3|Methyl trifluoroacetate|195|316|1.28|-1020
1:3.6:3.8:3.17|Methyl oxalyl chloride|246|392|1.33|-585
1:3.6:3.8:3.17|4-chloro-1,3-dioxolan-2-one|383|486|1.5
1:3.6:3.9:3|3,3,3-trifluoropropene|126|246|~1.12|-614|763
1:3.6:3.9:5|1,1,1,2,2-pentafluoropropane|131|255|~1.31|-1103
1:3.6:4.16.17|2-chlorothiophene|201|399|1.29|53
1:3.6:4.16.35|3-bromothiophene|307|422|1.74|93
1:3.6:4.16.35|2-bromothiophene|204|414|1.68|94
1:3.6:4.16.53|2-iodothiophene|233|440|2.06|142
1:3.6:4.7.8:2|Maleimide|367|494|1.25|-268
1:3.6:4.7.8:2.16|2-nitrothiophene|320|498|1.36|50
1:3.6:4.8.35|3-bromofuran|405|379|1.66|-80
1:3.6:4.8.35|2-bromofuran|250|376|1.65|-80
1:3.6:5.7.16|2-thiophenecarbonitrile|403|466|1.17|207
1:3.6:5.7.8|2-furonitrile|420|420|1.08|34
1:3.6:5.8:2.17|2-furoyl chloride|272|446|1.32|-261
1:3.6:6.7:3.8:7|Picric acid|395||1.76|-218
1:3.7|Ammonia|195|240|~0.67|-46|903
1:3.7.8|Hydroxylamine|306|331|1.21|-114
1:3.7.8:3.16|Sulfamic acid|478||2.15
1:3.7.8:4.13|Aluminum nitrate nonahydrate|346||1.72
1:3.7.8:4.29|Copper(II) nitrate trihydrate|387||2.32
1:3.7.8:4.30|Zinc nitrate hexahydrate|309||2.07
1:3.7.8:4.48|Cadmium nitrate tetrahydrate|333||2.45
1:3.83|Bismuth hydride|206|290
1:3.8:3.13|Aluminum hydroxide|573||2.42
1:3.8:3.15|Phosphonic acid|348|473|1.65|-964
1:3.8:4.15.47|Silver(I) phosphate|1122||6.37
1:3.8:4.15.82|Lead(II) phosphate|1287||7.01
1:3.8:4.33|Arsenic acid hemihydrate|309||2.5|-906
1:34.6:16|Hexadecane|291|560|~0.57|-456
1:34.6:16.8|1-hexadecanol|322|598|0.82|-686|518
1:34.6:18.8:2|Oleic acid|287|633|~0.71|-765
1:36.6:18.8:2|Stearic acid|342|644|~0.57|-948
1:39.6:18.7.8:2|Ammonium stearate|295||0.89
1:39.6:18.8:4.13|Aluminum monostearate|428||1.02
1:4.12:2.32|Magnesium germanide|1390||3.09
1:4.14|Silane|88|161|~0.67|34
1:4.15.53|Phosphonium iodide|292|336|2.86
1:4.16:2.26.29|Copper(II) ferrous sulfide|1223||4.2
1:4.3.13|Lithium aluminum hydride|376||0.92|-116
1:4.3.5|Lithium borohydride|541||0.66|-191
1:4.3.8:4.14|Lithium orthosilicate|1529||2.39
1:4.32|Germane|108|185|~1.52|91
1:4.5.11|Sodium borohydride|309||1.07|-189
1:4.5.7.9:4|Ammonium tetrafluoroborate|503||1.87
1:4.6|Methane|91|112|~0.46|-75|873
1:4.6.14.17:2|Methyldichlorosilane|180|314|1.11|-430
1:4.6.16|Methanethiol|150|279|0.87|-23|613
1:4.6.26:3|Iron carbide|1500||7.69|25
1:4.6.41:2|Niobium carbide (Nb2C)|3353||7.8
1:4.6.42:2|Molybdenum carbide (Mo2C)|2960||9.18
1:4.6.72|Hafnium carbide|3273||12.2
1:4.6.73|Tantalum carbide|4153|5053|14.3|-144
1:4.6.73:2|Tantalum carbide (Ta2C)|3600||15.1
1:4.6.7:2|Ammonium cyanide||305|1.1|0
1:4.6.7:2.16|Ammonium thiocyanate|422|536|1.3
1:4.6.7:2.16|Thiourea|449||1.41|-89
1:4.6.7:2.8|Urea|406|626|1.32|-333
1:4.6.7:2.8:2|Methanamine, N-nitro-|311|424|1.24|-59
1:4.6.7:4.8:2|Nitroguanidine|526||1.76|-92
1:4.6.8|Methanol|176|338|0.79|-238|713
1:4.6.8:2|Methyl hydroperoxide|201|359|2|-159
1:4.6.8:3.16|Methanesulfonic acid|293|561|1.48|-632
1:4.6:2|Ethene|104|169|~0.59|53|713
1:4.6:2.14|Ethynylsilane||251
1:4.6:2.14.17:4|(dichloromethyl)methyldichlorosilane|230|422|1.41
1:4.6:2.16|Thiirane|164|328|1.01|52
1:4.6:2.17.35|1-bromo-2-chloroethane|256|379|1.74|-107
1:4.6:2.17.35|1-bromo-1-chloroethane|187|374|1.67|-114
1:4.6:2.17:2|1,2-dichloroethane|238|357|1.25|-167|711
1:4.6:2.17:2|1,1-dichloroethane|176|329|1.18|-158|712
1:4.6:2.35:2|1,2-dibromoethane|283|404|2.17|-79
1:4.6:2.35:2|1,1-dibromoethane|210|382|2.06|-66
1:4.6:2.53:2|1,2-diiodoethane|356|473|3.33|9
1:4.6:2.7.8:2.17|1-chloro-1-nitroethane|271|398|1.28|-151
1:4.6:2.7.9:3|2,2,2-trifluoroethylamine|200|309|1.25|-675
1:4.6:2.7:2.8:2|Oxamide|572|498|1.67|-504
1:4.6:2.7:2.8:4|1,1-dinitroethane|393|459|1.35|-108
1:4.6:2.7:2.8:4|1,2-dinitroethane|311|408|1.46|-178
1:4.6:2.7:4|Cyanoguanidine|480|569|1.4|23
1:4.6:2.8|Acetaldehyde|150|294|0.78|-165|428
1:4.6:2.8|Oxirane|161|284|0.88|-53|702
1:4.6:2.8.16|Thioacetic acid|256|366|1.06|-217
1:4.6:2.8.17:2|Bis(chloromethyl) ether|232|377|1.32|-274
1:4.6:2.8.17:2|2,2-dichloroethanol|218|420|1.4|-311
1:4.6:2.8.17:2|Dichloromethyl methyl ether|179|359|1.27|-285
1:4.6:2.8:2|Acetic acid|290|391|1.04|-484|783
1:4.6:2.8:2|Glycolaldehyde|370|386|1.37|-356
1:4.6:2.8:2|Methyl formate|173|305|0.97|-386|798
1:4.6:2.8:2.16|Mercaptoacetic acid|257|493|1.33|-440
1:4.6:2.8:2.16.17:2|2-chloroethanesulfonyl chloride|276|475|1.56
1:4.6:2.8:3|Peracetic acid|273|383|1.23|-588
1:4.6:2.8:3.16|Ethylene sulfite|262|446|1.44
1:4.6:2.9.17|1-chloro-2-fluoroethane|223|326|1.17|-306
1:4.6:2.9.17|1-chloro-1-fluoroethane||289|~1.07|-313
1:4.6:2.9.35|1-bromo-2-fluoroethane|344|331|1.7|-284
1:4.6:2.9:2|1,1-difluoroethane|155|249|~1.01|-500
1:4.6:2.9:2|1,2-difluoroethane|113|299|~0.92|-477
1:4.6:3|Propyne|170|250|~0.67|186|613
1:4.6:3|Allene|137|238|~0.65|190
1:4.6:3|Cyclopropene|268|237|~0.75|284
1:4.6:3.17:2|2,3-dichloro-1-propene|283|366|1.21|-73
1:4.6:3.17:2|1,1-dichloropropene|164|349|1.19|-60
1:4.6:3.17:2|Trans-1,3-dichloropropene|189|384|1.22|-53
1:4.6:3.17:2|Cis-1,3-Dichloropropene|223|377|1.22|-53
1:4.6:3.17:2|1-propene, 1,2-dichloro-, (e)-|164|350|1.18|-60
1:4.6:3.17:4|1,1,1,2-tetrachloropropane|209|424|1.47|-220
1:4.6:3.17:4|1,1,1,3-tetrachloropropane|246|432|1.45|-209
1:4.6:3.17:4|1,2,2,3-tetrachloropropane|246|438|1.5|-252
1:4.6:3.17:4|1,1,2,3-tetrachloropropane|213|454|1.51|-219
1:4.6:3.35:2|2,3-dibromopropene|227|415|2.03|27
1:4.6:3.35:2|1,1-dibromo-1-propene|224|398|1.98|20
1:4.6:3.35:2|1-propene, 1,2-dibromo-|224|405|2.01|19
1:4.6:3.7.17|3-chloropropionitrile|222|449|1.16|4
1:4.6:3.7.35|3-bromopropionitrile|248|436|1.62|48
1:4.6:3.7:2|Imidazole|363|530|1.03|50
1:4.6:3.8|Acrolein|185|325|0.84|-110|490
1:4.6:3.8|Propargyl alcohol|221|386|0.95|8|619
1:4.6:3.8|Methylketene|193|250|~0.76|-77
1:4.6:3.8.17.35|2-bromopropionyl chloride|248|405|1.7|-248
1:4.6:3.8.17:2|1,1-dichloroacetone|218|393|1.3|-289
1:4.6:3.8.17:2|1,3-dichloroacetone|318|447|1.38|-289
1:4.6:3.8.17:2|3-chloropropionyl chloride|241|417|1.33|-286
1:4.6:3.8.35:2|1,3-dibromoacetone|299|454|2.17|-205
1:4.6:3.8.35:2|2-bromopropionyl bromide|278|426|2.06|-208
1:4.6:3.8.9:2.17:2|Methoxyflurane|238|378|1.43|-708
1:4.6:3.8.9:4|2,2,3,3-tetrafluoro-1-propanol|258|379|1.49|-1115|710
1:4.6:3.8:2|Methylglyoxal|211|345|1.05|-309
1:4.6:3.8:2|2-oxetanone|240|434|1.15|-330
1:4.6:3.8:2|Acrylic acid|287|415|1.05|-384|679
1:4.6:3.8:2|Glycidaldehyde|211|386|1.14|-284
1:4.6:3.8:2|Vinyl formate|195|315|0.97|-290
1:4.6:3.8:2|3-oxetanone|237|379|1.14|-321
1:4.6:3.8:2.17:2|Dalapon|268|461|1.39|-536
1:4.6:3.8:2.17:2|Methyl dichloroacetate|221|400|1.38|-495
1:4.6:3.8:2.17:2|2-chloroethyl chloroformate|226|428|1.38|-492
1:4.6:3.8:3|Pyruvic acid|287|327|1.23|-654
1:4.6:3.8:3|Ethylene carbonate|309|519|1.32|-588
1:4.6:3.8:4|Malonic acid|408|537|1.62|-891
1:4.6:3.9:3.17|3-chloro-1,1,1-trifluoropropane|179|318|1.33|-799
1:4.6:4|1-buten-3-yne|476|279|0.71|305
1:4.6:4|Methylenecyclopropene|171|301|~0.76|83
1:4.6:4.16|Thiophene|235|357|1.06|80|668
1:4.6:4.17:2|1,4-dichloro-2-butyne|437|437|1.26|76
1:4.6:4.17:2|1,3-butadiene, 2,3-dichloro-|163|374|1.18|-76
1:4.6:4.35:2|1,4-dibromo-2-butyne|361|432|2.01|161
1:4.6:4.7.8:2.17|N-chlorosuccinimide|423|490|1.65|-358
1:4.6:4.7.8:2.35|N-bromosuccinimide|447|521|2.1|-336
1:4.6:4.7.8:2.53|N-iodosuccinimide|474|548|2.25|-218
1:4.6:4.7:2|Succinonitrile|331|539|0.99|140
1:4.6:4.7:2|Pyridazine|265|481|1.1|225
1:4.6:4.7:2|Pyrimidine|295|397|1.08|146
1:4.6:4.7:2|Pyrazine|325|389|1.03|140
1:4.6:4.7:2.16:2|Ethylenedithiocyanate|363|633|1.42|232
1:4.6:4.7:4|Diaminomaleonitrile|452|644|1.41|312
1:4.6:4.8|Furan|188|304|0.95|-62|663
1:4.6:4.8|3-butyn-2-one|232|357|0.88|22
1:4.6:4.8:2|Diketene|267|400|1.09|-233|535
1:4.6:4.8:2|2-butynoic acid|351|476|0.96|-246
1:4.6:4.8:2.17:2|Succinyl chloride|290|463|1.37|-423
1:4.6:4.8:3|Succinic anhydride|393|534|1.22|-609
1:4.6:4.8:4|Maleic acid|417|565|1.59|-789
1:4.6:4.8:4|Fumaric acid|395|795|1.64|-812
1:4.6:5|1,3-pentadiyne|235|328|0.79|389
1:4.6:5.7.17|2-chloropyridine|227|443|1.21|68
1:4.6:5.7.17|4-chloropyridine|230|424|1.2|70
1:4.6:5.7.35|2-bromopyridine|233|466|1.63|108
1:4.6:5.7.35|3-bromopyridine|246|445|1.65|110
1:4.6:5.7.35|4-bromopyridine|274|302|1.65|123
1:4.6:5.7.53|2-iodopyridine|392|488|1.93|157
1:4.6:5.7.9|2-fluoropyridine|245|398|1.13|-108
1:4.6:5.7.9|3-fluoropyridine|245|380|1.13|-107
1:4.6:5.8.16|2-thiophenecarboxaldehyde|424|472|1.21
1:4.6:5.8:2|2-furaldehyde|235|435|1.16|-202|589
1:4.6:5.8:2|4h-pyran-4-one|306|486|1.19|-269
1:4.6:5.8:2|3-furaldehyde|422|418|1.11
1:4.6:5.8:2|Protoanemonin|225|318|~0.96|-257
1:4.6:5.8:2|2h-pyran-2-one|282|481|1.2|-304
1:4.6:5.8:3|Citraconic anhydride|279|487|1.25|-504
1:4.6:6.17.35|4-bromochlorobenzene|338|470|1.58|28
1:4.6:6.17.35|1-bromo-3-chlorobenzene|252|469|1.63|27
1:4.6:6.17.35|1-bromo-2-chlorobenzene|261|477|1.64|26
1:4.6:6.17.53|1-chloro-2-iodobenzene|274|508|1.95|74
1:4.6:6.17.53|1-chloro-3-iodobenzene|369|503|1.93|75
1:4.6:6.17.53|1-chloro-4-iodobenzene|327|499|1.89|75
1:4.6:6.17:2|1,4-dichlorobenzene|326|447|1.25|-42|921
1:4.6:6.17:2|1,2-dichlorobenzene|256|453|1.31|-18|920
1:4.6:6.17:2|1,3-dichlorobenzene|248|445|1.29|-21
1:4.6:6.35.53|1-bromo-2-iodobenzene|275|530|2.26|114
1:4.6:6.35:2|1,4-dibromobenzene|360|495|2.26|108
1:4.6:6.35:2|1,3-dibromobenzene|266|487|1.95|109
1:4.6:6.35:2|1,2-dibromobenzene|279|494|1.98|114
1:4.6:6.53:2|1,2-diiodobenzene|297|560|2.54|187
1:4.6:6.53:2|1,3-diiodobenzene|307|558|2.47|163
1:4.6:6.7.8:2.17|2-chloronitrobenzene|305|519|1.37|-33|743
1:4.6:6.7:2|3-cyanopyridine|323|476|1.16|206
1:4.6:6.7:2|2-cyanopyridine|302|498|1.08|210
1:4.6:6.8:2|P-benzoquinone|386|453|1.32|-186
1:4.6:6.9.17|1-chloro-2-fluorobenzene|230|411|1.22|-158
1:4.6:6.9.17|1-chloro-4-fluorobenzene|246|403|1.5|-165
1:4.6:6.9.17|1-chloro-3-fluorobenzene|227|401|1.22|-165
1:4.6:6.9.35|1-bromo-4-fluorobenzene|256|423|1.59|-149
1:4.6:6.9.35|1-bromo-3-fluorobenzene|265|423|1.71|-149
1:4.6:6.9.35|1-bromo-2-fluorobenzene|265|427|1.07|-149
1:4.6:6.9.53|4-fluoroiodobenzene|246|456|1.95|-101
1:4.6:6.9:2|1,2-difluorobenzene|226|367|1.16|-330
1:4.6:6.9:2|1,3-difluorobenzene|204|356|1.16|-344
1:4.6:6.9:2|1,4-difluorobenzene|250|362|1.17|-342
1:4.7.17|Ammonium chloride|611|793|1.52|-314
1:4.7.35|Ammonium bromide|815|669|2.43|-271
1:4.7.53|Ammonium iodide|824|678|2.51|-201
1:4.7.8.17|Hydroxylamine hydrochloride|424|402|1.68|-269
1:4.7.8.35|Hydroxylamine hydrobromide|277|431|2.35|-229
1:4.7.8:3.23|Ammonium metavanadate|473||2.33
1:4.7.8:3.53|Ammonium iodate|423||3.3
1:4.7.9|Ammonium fluoride|511||1.01|-464
1:4.7:2|Hydrazine|275|387|1|51|543
1:4.7:2.8:3|Ammonium nitrate|443|508|1.72|-366
1:4.8.35:4.74|Tungsten(VI) oxytetrabromide|550|600|5.5
1:4.8.9:4.74|Tungsten(VI) oxytetrafluoride|378|459|5.07|-1407
1:4.8:2.17:2.56|Barium chloride dihydrate|386||3.1|-1457
1:4.8:4.12:2.22|Magnesium orthotitanate|2113||3.53|-2164
1:4.8:4.14.72|Hafnium(IV) silicate|3031||7
1:46.6:27.8|Cholesterol|422|732|~0.71|-675
1:5.5.6:5.7|Pyridine borane|284||0.92
1:5.6.14.17|(Chlorosilyl)methane|138|280|~0.88|-215
1:5.6.15|Methylphosphine||257
1:5.6.33|Methylarsine|130|275
1:5.6.7|Methylamine|180|267|~0.61|-21|703
1:5.6.7.8|N-methylhydroxylamine|361|365|1|-195
1:5.6.7.8:2|Ammonium formate|389||1.27
1:5.6.7.8:3|Ammonium hydrogen carbonate|380||1.59|-849
1:5.6.7:3.8|Semicarbazide|369|472|1.48|-226
1:5.6.7:3.8:4|Urea nitrate|433||1.69
1:5.6:2.13.17:2|Ethylaluminum dichloride|305|467|1.21|-426
1:5.6:2.14.17:3|Ethyltrichlorosilane|168|372|1.24
1:5.6:2.14.17:3|Dichloro(chloromethyl)methylsilane|394|395|1.29
1:5.6:2.16.17|Chloromethyl methyl sulfide|177|378|1.15|-92
1:5.6:2.17|Chloroethane|135|285|0.92|-111|783
1:5.6:2.17:2.33|Ethyldichloroarsine|208|428|1.66
1:5.6:2.35|Bromoethane|155|311|1.46|-91|784
1:5.6:2.53|Iodoethane|162|345|1.94|-39
1:5.6:2.7|Aziridine|195|327|0.83|92|593
1:5.6:2.7.8|Acetamide|353|495|1|-317
1:5.6:2.7.8|Acetaldoxime|298|388|0.97|-86
1:5.6:2.7.8|N-methylformamide|271|459|1.01|-225
1:5.6:2.7.8:2|Glycine|524|463|1.16|-528
1:5.6:2.7.8:2|Nitroethane|184|387|1.04|-144|685
1:5.6:2.7.8:2|Ethyl nitrite||291|0.9|-108|368
1:5.6:2.7.8:2|Methyl carbamate|329|464|1.14|-473
1:5.6:2.7.8:3|2-nitroethanol|193|468|1.27|-351
1:5.6:2.7.8:3|Ethyl nitrate|179|362|1.11|-190
1:5.6:2.8.14.17:3|Trichloro(ethoxy)silane|138|375|1.23
1:5.6:2.8.17|2-chloroethanol|205|399|1.2|-315|698
1:5.6:2.8.17|Chloromethyl methyl ether|170|332|1.06|-262
1:5.6:2.8.35|2-bromoethanol|193|415|1.76|-275
1:5.6:2.8.35|Bromomethyl methyl ether|194|360|1.6|-222
1:5.6:2.8.53|2-iodoethanol|393|428|2.2|-207
1:5.6:2.8.81|Thallium(I) ethanolate|270||3.49
1:5.6:2.8.9|2-fluoroethanol|247|358|1.1|-456
1:5.6:2.8:2.16.17|Ethanesulfonyl chloride|203|450|1.36
1:5.6:2.8:3.16.17|Ethyl chlorosulfate||426|1.35
1:5.6:2.9|Ethane, fluoro-|130|235|~0.83|-273
1:5.6:3.14.17:3|Allyltrichlorosilane|308|391|1.2
1:5.6:3.17|Allyl chloride|137|318|0.94|-34|663
1:5.6:3.17|2-chloropropene|136|296|0.9|-21
1:5.6:3.17|(1z)-1-chloropropene|138|305|0.93|-42
1:5.6:3.17|1-Propene, 1-chloro-, (1E)-|174|310|0.93|-39
1:5.6:3.17.35:2|1,2-dibromo-3-chloropropane|279|473|2.09|-115
1:5.6:3.17:3|1,2,3-trichloropropane|259|431|1.39|-231
1:5.6:3.17:3|1,1,2-trichloropropane|183|406|1.37|-199
1:5.6:3.17:3|1,2,2-trichloropropane|216|396|1.32|-196
1:5.6:3.17:3|1,1,3-trichloropropane|214|419|1.36|-195
1:5.6:3.35|Allyl bromide|154|343|1.4|12
1:5.6:3.35|2-bromopropene|147|322|1.4|18
1:5.6:3.35|1-bromo-1-propene|160|331|1.43|8
1:5.6:3.35:3|1,2,3-tribromopropane|287|495|2.42|-75
1:5.6:3.35:3|1,2,2-tribromopropane|305|464|2.3|-76
1:5.6:3.35:3|1,1,2-tribromopropane|273|472|2.35|-78
1:5.6:3.53|Allyl iodide|175|375|1.85|54
1:5.6:3.7|Propanenitrile|180|370|0.78|16
1:5.6:3.7|Isocyanoethane|207|352|0.74|109
1:5.6:3.7|Propargylamine|254|357|0.8|206
1:5.6:3.7.16|Ethyl isothiocyanate|267|413|1
1:5.6:3.7.16|Ethyl thiocyanate|188|417|1.01|65
1:5.6:3.7.8|Lactonitrile|233|457|0.99|-104
1:5.6:3.7.8|3-hydroxypropionitrile|227|491|1.04|-142
1:5.6:3.7.8|Ethyl isocyanate|478|329|0.9|-140
1:5.6:3.7.8|Methoxyacetonitrile|370|394|0.95|-77
1:5.6:3.7.8|Ethyl cyanate|435|393|0.89|-107
1:5.6:3.7.8:2|3156-70-5|262|424|1.07|-36
1:5.6:3.7.8:2|2-nitropropene|339|417|1.06|-37
1:5.6:3.7.8:2|(z)-2-oxopropanal oxime|342||1.07
1:5.6:3.7.8:2.17:2|N,n-dichlorourethane|258|414|1.3|-423
1:5.6:3.7.8:2.17:2|1,1-dichloro-1-nitropropane|329|418|1.31|-228
1:5.6:3.7.8:4|3-nitropropionic acid|335|566|1.59|-516
1:5.6:3.7.8:4|Methyl nitroacetate|310|478|1.32|-464
1:5.6:3.7:3.8:9|Nitroglycerin|286||1.59|-371
1:5.6:3.8.16.17|Ethyl chlorothioformate|238|409|1.2|-228
1:5.6:3.8.17|Chloroacetone|229|389|1.15|-268
1:5.6:3.8.17|Epichlorohydrin|247|385|1.18|-148
1:5.6:3.8.17|Propionyl chloride|179|353|1.06|-265
1:5.6:3.8.17|2-chloropropanal|180|359|1.18|-243
1:5.6:3.8.35|Bromoacetone|237|411|1.63|-217
1:5.6:3.8.35|Epibromohydrin|233|411|1.62
1:5.6:3.8.53|Iodoacetone|232|415|2.17|-167
1:5.6:3.8.9|Fluoroacetone|174|350|1.03|-445
1:5.6:3.8.9|Propanoyl fluoride|174|317|0.97|-442
1:5.6:3.8.9:3|1,1,1-trifluoro-2-propanol|221|349|1.26
1:5.6:3.8.9:3|2,2,2-trifluoroethyl methyl ether|150|305|~1.1|-861
1:5.6:3.8:2.17|Methyl chloroacetate|241|403|1.24|-487
1:5.6:3.8:2.17|Ethyl chloroformate|193|364|1.14|-505
1:5.6:3.8:2.17|2-chloropropionic acid|260|458|1.26|-522
1:5.6:3.8:2.17|Chloromethyl acetate|196|389|1.19|-473
1:5.6:3.8:2.17|Methoxyacetyl chloride|226|385|1.19|-400
1:5.6:3.8:2.35|3-bromopropionic acid|336|480|1.48|-471
1:5.6:3.8:2.35|2-bromopropanoic acid|299|477|1.7
1:5.6:3.8:2.35|Methyl bromoacetate|223|414|1.64|-433
1:5.6:3.9|Allyl fluoride|122|266|~0.81|-176
1:5.6:3.9|2-fluoropropene|108|249|~0.8|-186
1:5.6:3.9|Cis-1-fluoro-1-propene|119|258|~0.81|-176
1:5.6:3.9:3|1,1,1-trifluoropropane|125|260|~1.06|-747
1:5.6:4.17|3-chloro-1-butyne|197|342|1.42|115
1:5.6:4.17|Chloroprene|143|332|0.96|-48|593
1:5.6:4.17|4-chloro-1,2-butadiene|170|361|0.99|115
1:5.6:4.17|1-chlorobutadiene|158|340|0.96|71
1:5.6:4.17:3|2,3,4-trichloro-1-butene|194|400|1.34|-98
1:5.6:4.35|2-bromo-1,3-butadiene|177|351|1.4|111
1:5.6:4.7|3-butenenitrile|186|390|0.83|118
1:5.6:4.7|Pyrrole|250|403|0.97|63
1:5.6:4.7|Methacrylonitrile|237|363|0.8|66
1:5.6:4.7|Cyclopropanecarbonitrile|218|408|0.89|141
1:5.6:4.7|Trans-Crotononitrile|222|393|0.82|95
1:5.6:4.7.16|Allyl isothiocyanate|193|433|1.01
1:5.6:4.7.16|4-methylthiazole|407|406|1.11|68
1:5.6:4.7.8|4-methyloxazole|262|361|1.02|-72
1:5.6:4.7.8|5-methylisoxazole|262|396|1.02|-6
1:5.6:4.7.8:2|Methyl cyanoacetate|260|476|1.12|-310
1:5.6:4.7.8:2|Succinimide|398|569|1.42|-459
1:5.6:4.7.8:2|Ethyl cyanoformate|242|389|1|-312
1:5.6:4.8.17|Methacryloyl chloride|213|370|1.09|-171|783
1:5.6:4.8.17|Cyclopropanecarbonyl chloride|351|392|1.15|-216
1:5.6:4.8.17|Crotonyl chloride|210|394|1.09|-172
1:5.6:4.8.17:3|Butylchloral|254|439|1.4|-311
1:5.6:4.8:2.17|Methyl 2-chloroacrylate|191|383|1.19|-377
1:5.6:4.8:2.17|Allyl chloroformate|205|383|1.14|-367
1:5.6:4.8:2.35|2-bromo-4-butanolide|255|422|1.82|-381
1:5.6:4.8:3.17|Ethyl chlorooxoacetate|430|410|1.22|-608
1:5.6:5.7|Pyridine|232|388|0.98|100|755
1:5.6:5.7.8|2-hydroxypyridine|379|553|1.39|-105
1:5.6:5.7.8|2-hydroxypyridine|381||1.39|-166
1:5.6:5.7.8:2|Mecrylate|233|471|1.1|-225
1:5.6:5.7:5|Adenine|633|643|~0.98|97
1:5.6:5.8.17|2-(chloromethyl)furan|232|402|1.18|-145
1:5.6:6.14|Phenylsilane|207|392|0.87
1:5.6:6.14.17|Chlorophenylsilane||436|1.07
1:5.6:6.16.17|4-chlorothiophenol|334|479|1.19|38
1:5.6:6.16.17|3-chlorothiophenol|575|479|1.26|38
1:5.6:6.16.17|2-chlorothiophenol|263|479|1.28|39
1:5.6:6.16.35|4-bromothiophenol|346|504|1.53|78
1:5.6:6.17|Chlorobenzene|228|405|1.11|11|866
1:5.6:6.34|Benzeneselenol||457|1.49
1:5.6:6.35|Bromobenzene|242|429|1.5|61
1:5.6:6.53|Iodobenzene|242|462|1.83|117
1:5.6:6.7.16|2-thiopheneacetonitrile|324|391|1.16|194
1:5.6:6.7.8|3-pyridinecarboxaldehyde|281||1.14
1:5.6:6.7.8|2-pyridinecarboxaldehyde|252|454|1.12
1:5.6:6.7.8:2|Nitrobenzene|279|484|1.2|12|754
1:5.6:6.8.17|4-chlorophenol|316|492|1.27|-198
1:5.6:6.8.17|2-chlorophenol|281|447|1.26|-162
1:5.6:6.8.17|3-chlorophenol|306|483|1.25|-206
1:5.6:6.8.35|2-bromophenol|279|468|1.49|-123
1:5.6:6.8.35|4-bromophenol|336|511|1.84|-127
1:5.6:6.8.53|2-iodophenol|316|460|1.88|-72
1:5.6:6.8.53|4-iodophenol|367|537|1.86|-78
1:5.6:6.8.9|2-fluorophenol|289|424|1.12|-341
1:5.6:6.8.9|4-fluorophenol|321|459|1.19|-344
1:5.6:6.8.9|3-fluorophenol|287|451|1.24|-344
1:5.6:6.9|Fluorobenzene|231|358|1.02|-151
1:5.6:7.7|Benzonitrile|260|464|1.01|163
1:5.6:7.7|Isocyanobenzene||324|0.98
1:5.6:7.7:3.8:6|2,4,6-trinitrotoluene|354||1.65|-63
1:5.7.8:4.16|Ammonium hydrogen sulfate|420|632|1.78|-1027
1:5.7:2.17|Hydrazine hydrochloride|362|383|1.5|-81
1:5.7:2.35|Hydrazine hydrobromide|357|412|2.3|-41
1:6.14:2|Disilane|144|258|~0.76|80
1:6.3.8:3.53|Lithium iodide trihydrate|346||2.38
1:6.32:2|Digermane|164|302|~1.7|137
1:6.5.6:2.8:2|Dimethoxyborane|143|299
1:6.5:2|Diborane|108|181|~0.44|36
1:6.6.14|Methylsilane|117|216|~0.61|-29
1:6.6.32|Methylgermane|115|250|~1.41
1:6.6.50|Methylstannane||275|~1.82
1:6.6.7:2|Methylhydrazine|221|356|~0.46|54|467
1:6.6.7:2.16:2|Ammonium dithiocarbamate|372||1.45
1:6.6.7:3.17|Guanidine hydrochloride|457|490|1.35|87
1:6.6.7:4.8|Carbohydrazide|427|522|1.62|-48
1:6.6.8.14|2171-96-2|175|252
1:6.6:2|Ethane|90|185|~0.57|-84|788
1:6.6:2.13.17|Dimethylaluminum chloride|228|399|1
1:6.6:2.14|Vinylsilane|102|250
1:6.6:2.14.17:2|Dichlorodimethylsilane|257|344|1.06
1:6.6:2.16|Dimethyl sulfide|175|310|0.85|-65
1:6.6:2.16|Ethanethiol|125|308|0.83|-74|568
1:6.6:2.16:2|1,2-ethanedithiol|232|417|1.23|-54
1:6.6:2.16:2|Dimethyl disulfide|188|383|1.06|-63
1:6.6:2.17:2.32|Dichlorodimethylgermane|251|397|1.49
1:6.6:2.30|Dimethylzinc|230|316|1.39|23
1:6.6:2.34|Dimethylselenide|186|331|1.41
1:6.6:2.48|Cadmium, dimethyl-|270|379|1.98|64
1:6.6:2.7:2|Dimethyldiazene|195|275|0.74|-37
1:6.6:2.7:2.8|N-nitrosodimethylamine||419|1|-222
1:6.6:2.7:2.8|Methylurea|374|422|1.2|-333
1:6.6:2.7:2.8:2|Dimethylnitramine|329|460|1.11|-75
1:6.6:2.7:4.8:2|Biurea|521|598|1.6|-499
1:6.6:2.7:4.8:2|Oxalyl dihydrazide|517|598|1.46|-295
1:6.6:2.8|Ethanol|159|351|0.79|-277|673
1:6.6:2.8|Dimethyl ether|132|248|~0.75|-184|513
1:6.6:2.8.16|Dimethyl sulfoxide|292|465|1.1|-204
1:6.6:2.8.16|2-mercaptoethanol|173|423|1.11|-236
1:6.6:2.80|Dimethyl mercury|230|366|3.17|60
1:6.6:2.8:2|Ethylene glycol|260|471|1.11|-460
1:6.6:2.8:2|Hydroperoxide, ethyl|173|368|0.93|-242
1:6.6:2.8:2|Peroxide, dimethyl|173|270|0.87|-126
1:6.6:2.8:2.15.16.17|Dimethyl chlorothiophosphate||340|1.32
1:6.6:2.8:2.16|Dimethyl sulfone|382|511|1.17|-450
1:6.6:2.8:3.15.17|Ethephon|350||1.2
1:6.6:2.8:3.16|Methyl methanesulfonate|293|458|1.29
1:6.6:2.8:3.16|Ethanesulfonic acid|256|396|1.33
1:6.6:2.8:3.16|Dimethyl sulfite||399|1.21|-524
1:6.6:2.8:4.16|Sulfovinic acid||553|1.37
1:6.6:2.8:4.16|Dimethyl sulfate|241|459|1.33|-736|722
1:6.6:2.8:6|Oxalic acid dihydrate|375||1.65
1:6.6:2.9:2.14|Difluorodimethylsilane|186|276
1:6.6:3|Cyclopropane|146|242|~0.71|54|773
1:6.6:3|Propene|88|226|~0.63|20|728
1:6.6:3.14.17:2|Dichloromethylvinylsilane|195|367|1.09
1:6.6:3.14.17:4|(3-chloropropyl)trichlorosilane||455|1.36
1:6.6:3.16|Thietane|200|368|1.02|25
1:6.6:3.16|Allyl mercaptan|449|338|0.93|29
1:6.6:3.16|Propylene sulfide|182|346|0.94|11
1:6.6:3.16|(methylthio)ethene|156|342|0.9|32
1:6.6:3.16:2|1,3-dithiolane|223|448|1.26|-29
1:6.6:3.16:3|1,3,5-trithiane|488|649|1.64|23
1:6.6:3.17.35|1-bromo-3-chloropropane|214|416|1.6|-131
1:6.6:3.17.35|2-bromo-1-chloropropane|198|390|1.54|-134
1:6.6:3.17.35|1-bromo-2-chloropropane|198|391|1.53|-134
1:6.6:3.17.35|2-bromo-2-chloropropane|216|368|1.5|-136
1:6.6:3.17.53|1-chloro-3-iodopropane|212|436|1.9|-83
1:6.6:3.17:2|1,2-dichloropropane|173|370|1.16|-199
1:6.6:3.17:2|1,1-dichloropropane|168|362|1.13|-163
1:6.6:3.17:2|1,3-dichloropropane|174|394|1.18|-200
1:6.6:3.17:2|2,2-dichloropropane|239|343|1.11|-206
1:6.6:3.35:2|1,2-dibromopropane|218|413|1.93|-114
1:6.6:3.35:2|1,3-dibromopropane|238|437|1.97|-91
1:6.6:3.35:2|2,2-dibromopropane|246|386|1.88|-95
1:6.6:3.53:2|1,3-diiodopropane|253|495|2.56|-9
1:6.6:3.53:2|1,2-diiodopropane|225|454|2.49|-4
1:6.6:3.7.8.17|Dimethylcarbamoyl chloride|240|427|1.17|-204
1:6.6:3.7.8:2.17|2-chloro-2-nitropropane|252|415|1.22|-177
1:6.6:3.7.8:2.17|1-chloro-1-nitropropane|282|415|1.21|-174
1:6.6:3.7:2|3-aminopropionitrile|272|458|0.96|49
1:6.6:3.7:2|2-pyrazoline|437|417|1.02|67
1:6.6:3.7:6.8:6|RDX|479||1.82|77
1:6.6:3.8|Propionaldehyde|193|321|0.87|-216|461
1:6.6:3.8|Propylene oxide|161|308|0.86|-123
1:6.6:3.8|Allyl alcohol|144|370|0.85|-172|651
1:6.6:3.8|Methoxyethene|151|279|0.77|-108
1:6.6:3.8|Oxetane|176|321|0.89|-111
1:6.6:3.8.16:2|Xanthate|220|298|~1.04
1:6.6:3.8.17:2|1,3-dichloro-2-propanol|269|444|1.35|-385
1:6.6:3.8.17:2|2,3-dichloro-1-propanol|229|449|1.36|-382
1:6.6:3.8.35:2|2,3-dibromo-1-propanol|289|492|2.12|-253
1:6.6:3.8.35:2|1,3-dibromo-2-propanol|378|492|2.14|-253
1:6.6:3.8.9:2|1,3-difluoro-2-propanol|171|400|1.24|-690
1:6.6:3.8:2|Propionic acid|253|415|0.99|-511|758
1:6.6:3.8:2|Methyl acetate|175|330|0.93|-446|778
1:6.6:3.8:2|Ethyl formate|194|327|0.92|-403|713
1:6.6:3.8:2|Hydroxyacetone|256|419|1.08|-407
1:6.6:3.8:2|Glycidol|228|429|1.11
1:6.6:3.8:2|1,3-dioxolane|176|348|1.06|-334|518
1:6.6:3.8:2|Methoxyacetaldehyde|188|365|1.01|-355
1:6.6:3.8:2.16|3-mercaptopropionic acid|290|501|1.22|-450
1:6.6:3.8:2.16|Thiolactic acid|292||1.19|-468
1:6.6:3.8:2.16|(methylthio)acetic acid|286|483|1.22|-456
1:6.6:3.8:3|Lactic acid|290||1.21
1:6.6:3.8:3|Lactic acid|291|505|~0.97|-665
1:6.6:3.8:3|Glyceraldehyde|418|423|1.45|-538
1:6.6:3.8:3|1,3,5-Trioxane|333|389|1.18|-522|683
1:6.6:3.8:3|Dimethyl carbonate|272|363|1.06
1:6.6:3.8:3|Methoxyacetic acid|281|477|1.18|-605
1:6.6:3.8:3|Methyl glycolate|421|422|1.17|-609
1:6.6:3.9:2|2,2-difluoropropane|168|273|~0.95|-543
1:6.6:4|1,3-butadiene|164|269|~0.66|110|693
1:6.6:4|1-butyne|147|281|0.68|165
1:6.6:4|2-butyne|241|300|0.69|119
1:6.6:4|1,2-butadiene|137|284|0.68|162
1:6.6:4|Cyclobutene|294|276|0.73|157
1:6.6:4.16|Divinyl sulfide|293|357|0.92|68
1:6.6:4.17:2|3,4-dichloro-1-butene|212|389|1.12|-99|742
1:6.6:4.17:2|2-butene, 1,3-dichloro-|176|400|1.16|-85
1:6.6:4.17:2|3-chloro-2-(chloromethyl)prop-1-ene|259|411|1.18|-78
1:6.6:4.17:2|1,3-dichloro-2-butene||405|1.16|-115
1:6.6:4.17:2|Trans-1,4-dichloro-2-butene|276|429|1.18|-104
1:6.6:4.17:2|Cis-1,4-Dichloro-2-butene|231|422|1.19|41
1:6.6:4.7.17|4-chlorobutyronitrile|230|448|1.09|-16
1:6.6:4.7.35|4-bromobutyronitrile|378|471|1.5|24
1:6.6:4.7:2|1-methylimidazole|267|469|1.03|136
1:6.6:4.7:2|4-methylpyrazole|292|479|1.02|87
1:6.6:4.7:2|4-methylimidazole|329|536|1.04|82
1:6.6:4.7:2|3-methylpyrazole|310|477|1.02|88
1:6.6:4.7:2|1-methylpyrazole|259|400|0.99|142
1:6.6:4.7:2.8:2|623-73-4|251|418|1.09
1:6.6:4.8|Methacrolein|192|340|0.84|-139
1:6.6:4.8|Methyl vinyl ketone|266|354|0.86|-146
1:6.6:4.8|Vinyl ether|172|301|0.77|-40
1:6.6:4.8|2-butyn-1-ol|272|413|0.94|-42
1:6.6:4.8|3-butyn-1-ol|210|402|0.93|-22
1:6.6:4.8|Butadiene monoxide|138|341|0.9|-90
1:6.6:4.8|Cyclobutanone|222|372|0.95|-135
1:6.6:4.8|3-butyn-2-ol|272|380|0.86|-25
1:6.6:4.8|Ethoxyacetylene|204|323|0.8|5
1:6.6:4.8|Methyl propargyl ether|501|336|0.83|4
1:6.6:4.8|2,3-dihydrofuran|538|328|0.93|-103
1:6.6:4.8|Cyclopropanecarboxaldehyde|195|373|0.94|-172
1:6.6:4.8|Trans-Crotonaldehyde|197|375|0.85|-139
1:6.6:4.8.16|Gamma-thiobutyrolactone|411|502|1.18|-240
1:6.6:4.8.17:2|4-chlorobutyryl chloride|224|447|1.26|-309
1:6.6:4.8.35:2|2-bromo-2-methylpropionyl bromide|307|436|1.41|-233
1:6.6:4.8:2|2,3-butanedione|272|361|0.98|-366
1:6.6:4.8:2|Methacrylic acid|288|433|1.02|-416
1:6.6:4.8:2|Methyl acrylate|198|353|0.95|-362|728
1:6.6:4.8:2|Gamma-butyrolactone|230|478|1.13|-421
1:6.6:4.8:2|Vinyl acetate|173|346|0.93|-349|658
1:6.6:4.8:2|2,2'-bioxirane|275|417|1.11|-281
1:6.6:4.8:2|Succinaldehyde|219|388|1.07|-331
1:6.6:4.8:2|Cyclopropanecarboxylic acid|292|455|1.09|-443
1:6.6:4.8:2|Beta-butyrolactone|230|345|1.06|-395
1:6.6:4.8:2|3-butenoic acid|238|442|1.01|-376
1:6.6:4.8:2|Allyl formate||357|0.95
1:6.6:4.8:2|1,4-dioxene|200|367|1.08|-290
1:6.6:4.8:2|Crotonic acid|344|458|0.96|-400
1:6.6:4.8:2|Isocrotonic acid|288|442|1.03|-393
1:6.6:4.8:2.16|Divinyl sulfone|247|508|1.18|-212
1:6.6:4.8:2.17:2|1,4-dioxane, 2,3-dichloro-|303|435|1.47|-426
1:6.6:4.8:2.17:2|Ethyl dichloroacetate|222|428|1.28|-518
1:6.6:4.8:2.17:2|3-chloropropyl chloroformate|237|450|1.29|-514
1:6.6:4.8:2.17:2|Methyl 2,3-dichloropropionate|222|424|1.33|-517
1:6.6:4.8:2.35:2|1,2-dibromoethyl acetate|282|481|1.91|-438
1:6.6:4.8:2.35:2|Ethyl dibromoacetate|282|467|1.9|-437
1:6.6:4.8:2.35:2|Methyl 2,3-dibromopropionate|282|479|1.93|-438
1:6.6:4.8:2.9.17|Ethyl chlorofluoroacetate|193|402|1.23|-696
1:6.6:4.8:2.9:2|Ethyl difluoroacetate|163|373|1.18|-874
1:6.6:4.8:3|2-ketobutyric acid|306|490|1.2|-632
1:6.6:4.8:3|Acetic anhydride|200|413|1.08|-624|589
1:6.6:4.8:3|Propylene carbonate|224|515|1.2|-613
1:6.6:4.8:3|Methyl pyruvate|251|411|1.15|-592
1:6.6:4.8:4|Methylmalonic acid|407|582|1.46|-883
1:6.6:4.8:4|Succinic acid|458|507|1.57|-940
1:6.6:4.8:4|Dimethyl oxalate|324|437|1.17|-756
1:6.6:4.8:4|1,2-diformyloxyethane||447|1.19
1:6.6:4.8:4.12|Magnesium acetate|596||1.5
1:6.6:4.8:4.20|Calcium acetate|433||1.5
1:6.6:4.8:4.48|Cadmium acetate|528||2.34
1:6.6:4.8:4.50|Tin(II) acetate|456||2.31
1:6.6:4.8:4.80|Mercury(II) acetate|452||3.28
1:6.6:4.8:4.82|Lead(II) acetate|553|2013|3.25
1:6.6:5|Cyclopentadiene|177|314|0.8|106|738
1:6.6:5|2-Methyl-1-buten-3-yne|160|306|0.68|231|545
1:6.6:5|1-penten-3-yne|250|332|0.74|220
1:6.6:5|Pent-3-en-1-yne|188|317|~0.7|226
1:6.6:5|871-28-3|191|315|0.74|241
1:6.6:5.16|2-methylthiophene|210|386|1.02|45|706
1:6.6:5.16|3-methylthiophene|204|389|1.02|43
1:6.6:5.7:2|2-methylpyrazine|244|402|1.03|120
1:6.6:5.7:2|Glutaronitrile|244|559|0.99|121
1:6.6:5.7:2|4-methylpyrimidine|305|415|1.03|119
1:6.6:5.7:2|3-methylpyridazine|457|487|1.05|113
1:6.6:5.8|2-methylfuran|182|337|0.91|-78|591
1:6.6:5.8|3-methylfuran|202|339|0.92|-79
1:6.6:5.8|2-cyclopenten-1-one|230|409|0.99|-182
1:6.6:5.8|1-buten-3-yne, 1-methoxy-|210|331|0.91|101
1:6.6:5.8.16|Furfuryl mercaptan|431|430|1.13|-93
1:6.6:5.8.16|2-thiophenemethanol|273|480|1.21|-111
1:6.6:5.8:2|Furfuryl alcohol|259|441|1.13|-276|643
1:6.6:5.8:2|2-penten-4-olide|256|482|1.08|-376
1:6.6:5.8:2|Alpha-angelica lactone|291|388|1.08|-358
1:6.6:5.8:2|Ethyl propiolate|282|392|0.96|-166
1:6.6:5.8:2|547-65-9|224|332|1.12|-316
1:6.6:5.8:2|Propargyl acetate|235|397|1|-207
1:6.6:5.8:2|2-methoxyfuran|224|384|1.06|-260
1:6.6:5.8:3|Glutaric anhydride|329|560|1.41|-618
1:6.6:5.8:3|Methylsuccinic anhydride|310|494|1.22
1:6.6:6|Benzene|279|353|0.88|49|771
1:6.6:6|Divinylacetylene|185|358|0.79|324
1:6.6:6|1,5-hexadiyne|268|361|0.8|384
1:6.6:6|Fulvene|188|354|0.82|193
1:6.6:6.16|Benzenethiol|258|442|1.08|64
1:6.6:6.7.17|2-chloroaniline|271|482|1.21|-5
1:6.6:6.7.17|4-chloroaniline|344|504|1.43|-33
1:6.6:6.7.17|3-chloroaniline|263|503|1.22|-20
1:6.6:6.7.35|4-bromoaniline|351|493|1.5|75
1:6.6:6.7.35|3-bromoaniline|292|523|1.58|72
1:6.6:6.7.35|2-bromoaniline|304|502|1.58|74
1:6.6:6.7.9|2-fluoroaniline|244|448|1.15|-144
1:6.6:6.7.9|4-fluoroaniline|271|455|1.17|-144
1:6.6:6.7.9|3-fluoroaniline|268|461|1.16|-145
1:6.6:6.7:4.8:7|Ammonium picrate|553|696|1.72
1:6.6:6.8|Phenol|314|455|1.05|-165|868
1:6.6:6.8|Vinylfuran|179|374|0.94|-10
1:6.6:6.8.16|2-acetylthiophene|284|488|1.17|-93
1:6.6:6.8.16|2-mercaptophenol|279|490|1.24|-113
1:6.6:6.8.16|4-mercaptophenol|303|507|1.13|-114
1:6.6:6.8:2|Catechol|378|519|1.34|-354
1:6.6:6.8:2|Hydroquinone|446|561|1.33|-364
1:6.6:6.8:2|Resorcinol|383|553|1.28|-368
1:6.6:6.8:2|5-methylfurfural|444|459|1.11
1:6.6:6.8:2|2-acetylfuran|302|448|1.1|-266
1:6.6:7.17:2|Benzal chloride|256|478|1.26|-29|858
1:6.6:7.8|Benzaldehyde|216|452|1.04|-87|465
1:6.6:7.8|Tropone|268|454|1.1|-124
1:6.6:7.8:2|Benzoic acid|395|523|1.27|-385|843
1:6.6:8|Phenylacetylene|228|416|0.93|284|693
1:6.7.8:4.15|Ammonium dihydrogen phosphate|463||1.8
1:6.7:2.17:2|Hydrazine dihydrochloride|470|421|1.42|-156
1:6.7:2.8|Hydrazine monohydrate|221|392|1.03|-243
1:6.7:2.8:4.16|Hydrazine sulfate|527||1.38
1:6.8.14:2|Disiloxane|129|258|~0.8
1:6.8:3.22.26|Iron(II) titanate|1743||4.72
1:6.8:6.52|Telluric(VI) acid|409|273|3.07
1:7.3.6:2.8:4|Lithium acetate dihydrate|301||1.3
1:7.6:2.14.17|Chlorodimethylsilane|162|308|0.85
1:7.6:2.15|Dimethylphosphine||298
1:7.6:2.33|Dimethylarsine|137|309|1.21
1:7.6:2.7|Dimethylamine|180|280|0.68|-16|673
1:7.6:2.7|Ethanamine|192|290|0.69|-48|658
1:7.6:2.7.8|Ethanolamine|284|443|1.02|-508|683
1:7.6:2.7.8|N,o-dimethylhydroxylamine|370|316|~0.83|-191
1:7.6:2.7.8:2|Ammonium acetate|387||1.07
1:7.6:2.8:4.15|Ethyl dihydrogen phosphate|315||1.43
1:7.6:3.14.17:3|Propyltrichlorosilane||397|1.2
1:7.6:3.14.17:3|(dichloromethyl)dimethylchlorosilane|225|422|1.24
1:7.6:3.16.17|2-chloroethyl methyl sulfide|188|413|1.12|-115
1:7.6:3.17|2-chloropropane|156|308|0.86|-172|863
1:7.6:3.17|1-chloropropane|150|319|0.89|-160|793
1:7.6:3.35|2-bromopropane|184|332|1.31|-130
1:7.6:3.35|1-bromopropane|163|344|1.35|-122
1:7.6:3.53|2-iodopropane|183|362|1.7|-75
1:7.6:3.53|1-Iodopropane|172|375|1.75|-66
1:7.6:3.7|2-methylaziridine|208|340|0.81|59
1:7.6:3.7|Allylamine|185|327|0.76|-10|647
1:7.6:3.7|Azetidine|203|331|0.84|-10
1:7.6:3.7|Cyclopropylamine|238|322|0.82|46
1:7.6:3.7.16|Thiazolidine|327|438|1.13|20
1:7.6:3.7.8|N,n-dimethylformamide|213|426|0.94|-239|713
1:7.6:3.7.8|Propionamide|353|486|0.93|-338
1:7.6:3.7.8|N-methylacetamide|304|481|0.94|-319
1:7.6:3.7.8|N-ethylformamide||471|0.96
1:7.6:3.7.8|Acetone oxime|334|406|0.91|-140
1:7.6:3.7.8|Propanal, oxime|313|405|0.93|-211
1:7.6:3.7.8:2|Beta-alanine|471|486|1.44|-558
1:7.6:3.7.8:2|2-nitropropane|182|393|0.98|-180|701
1:7.6:3.7.8:2|Dl-alanine|565|486|1.42|-564
1:7.6:3.7.8:2|Urethane|321|458|0.99|-517
1:7.6:3.7.8:2|L-alanine|571|486|1.43|-604
1:7.6:3.7.8:2|1-nitropropane|169|404|1|-167|693
1:7.6:3.7.8:2|Isopropyl nitrite||307|0.87|-164
1:7.6:3.7.8:2|Propyl nitrite||317|0.89|-151
1:7.6:3.7.8:3|Dl-serine|519|578|1.6|-739
1:7.6:3.7.8:3|L-serine|495|578|1.62|-733
1:7.6:3.7.8:3|Propyl nitrate|173|383|1.05|-214|448
1:7.6:3.7.8:3|Isopropyl nitrate|191|374|1.03|-230|448
1:7.6:3.7.8:3|2-nitro-1-propanol|313|372|1.18|-306
1:7.6:3.8.17|1-propanol, 2-chloro-|199|407|1.1|-314
1:7.6:3.8.17|3-Chloro-1-propanol|253|422|1.13|-310
1:7.6:3.8.17|2-chloroethyl methyl ether|364|352|1.03|-284
1:7.6:3.8.17|Chloromethyl ethyl ether|176|356|1.02|-285
1:7.6:3.8.17|1-chloro-2-propanol|199|398|1.11|-313
1:7.6:3.8.35|3-bromo-1-propanol|244|378|1.54|-264
1:7.6:3.8.35|1-bromo-2-propanol|229|420|1.56|-273
1:7.6:3.8.35|2-bromoethyl methyl ether|206|385|1.46|-245
1:7.6:3.8.53|3-iodopropanol|242|499|2|-225
1:7.6:3.8:2.16.17|1-propanesulfonyl chloride|236|477|1.27
1:7.6:3.8:2.17|3-chloro-1,2-propanediol|233|494|1.33|-525
1:7.6:3.8:2.17|2-chloropropane-1,3-diol|260|490|1.32|-518
1:7.6:3.9|2-fluoropropane|407|263|~0.78|-294
1:7.6:3.9|1-fluoropropane|114|270|~0.76|-286
1:7.6:4.17|1-chloro-2-methylpropene|146|341|0.92|-64
1:7.6:4.17|3-chloro-2-methylpropene|193|345|0.92|-56|749
1:7.6:4.17|3-chloro-1-butene|148|337|0.9|-75
1:7.6:4.17|Crotyl chloride||357|0.94|-69
1:7.6:4.17|Crotyl chloride||358|0.93|-75
1:7.6:4.17|4-chloro-1-butene|163|347|0.92|-59
1:7.6:4.17|2-chloro-1-butene|149|331|0.91|-58
1:7.6:4.17|(chloromethyl)cyclopropane|182|360|0.98|-101
1:7.6:4.17|(z)-2-chloro-2-butene|167|336|0.91|-64
1:7.6:4.17|(z)-2-chloro-2-butene|156|338|0.92|-64
1:7.6:4.35|13294-71-8|162|362|1.34|-24
1:7.6:4.35|4-bromo-1-butene|193|372|1.32|-7
1:7.6:4.35|31844-98-1||359|1.33|-14
1:7.6:4.35|31844-98-1|173|368|1.32|-15
1:7.6:4.35|1-butene, 2-bromo-|140|354|1.32|-15
1:7.6:4.35|1-bromo-2-methylpropene|176|364|1.34|-24
1:7.6:4.35|Crotyl bromide|190|371|1.34|-15
1:7.6:4.35|3-bromo-2-methylpropene|179|365|1.31|-16
1:7.6:4.35|2-butene, 2-bromo-|158|359|1.33|-24
1:7.6:4.35:3|1,2,2-tribromobutane|317|487|2.17|-99
1:7.6:4.35:3|1,2,3-tribromobutane|254|492|2.19|-101
1:7.6:4.35:3|1,1,2-tribromobutane|284|492|2.18|-101
1:7.6:4.35:3|2,2,3-tribromobutane|274|482|2.17|-103
1:7.6:4.35:3|1,2,4-tribromobutane|256|488|2.17|-95
1:7.6:4.7|Isobutyronitrile|202|375|0.77|-14
1:7.6:4.7|Butyronitrile|161|391|0.79|-6
1:7.6:4.7|3-pyrroline|256|363|0.91|19
1:7.6:4.7|N-methylpropargylamine|234|356|0.82|188
1:7.6:4.7|Isopropyl isocyanide||360|0.76|29
1:7.6:4.7.16|2-methyl-2-thiazoline|172|418|1.07|42
1:7.6:4.7.16|Propyl isothiocyanate||426|0.98
1:7.6:4.7.8|Acetone cyanohydrin|254|453|0.93|-121|816
1:7.6:4.7.8|2-pyrrolidinone|299|524|1.12|-286
1:7.6:4.7.8|3-methoxypropionitrile|210|439|0.94|-118
1:7.6:4.7.8|Propyl isocyanate||359|0.91|-163
1:7.6:4.7.8|Isopropyl isocyanate|490|348|0.87|-167
1:7.6:4.7.8|2-methyloxazoline|261|384|1.01|-170
1:7.6:4.8.17|2-chloroethyl vinyl ether|203|381|1.05|-208
1:7.6:4.8.17|Butyryl chloride|184|374|1.03|-287
1:7.6:4.8.17|2-chloroisobutyraldehyde|209|363|1.05|-268
1:7.6:4.8.17|3-chloro-2-butanone|383|402|1.06|-295
1:7.6:4.8.17|2-(chloromethyl)-2-methyloxirane|233|395|1.1|-220
1:7.6:4.8:2.17|Ethyl chloroacetate|252|417|1.16|-496
1:7.6:4.8:2.17|Propyl chloroformate|207|384|1.09|-533
1:7.6:4.8:2.17|2-chloroethyl acetate|207|402|1.18|-494
1:7.6:4.8:2.17|4-chlorobutyric acid|289|474|1.22|-566
1:7.6:4.8:2.17|3-chlorobutyric acid|289||1.19|-556
1:7.6:4.8:2.17|2-chlorobutyric acid|350|474|1.18|-576
1:7.6:4.8:2.17|Methyl 2-chloropropionate|192|406|1.08|-500
1:7.6:4.8:2.35|Ethyl bromoacetate|235|432|1.5|-455
1:7.6:4.8:2.35|2-bromoethyl acetate|259|432|1.51|-455
1:7.6:4.8:2.35|2-bromo-2-methylpropionic acid|322|472|1.5|-500
1:7.6:4.8:2.35|Methyl 3-bromopropionate|237|416|1.41|-453
1:7.6:4.8:2.53|Ethyl iodoacetate|235|452|1.82|-406
1:7.6:4.8:2.9|Ethyl fluoroacetate|178|393|1.09|-674
1:7.6:5.17|3-chlorocyclopentene|188|366|1.04|-76
1:7.6:5.17|3-chloro-3-methyl-1-butyne|212|349|0.91|90
1:7.6:5.7|1-methylpyrrole|217|386|0.91|62
1:7.6:5.7|4-pentenenitrile|412|413|0.82|107
1:7.6:5.7|2-methyl-1h-pyrrole|238|421|0.94|23
1:7.6:5.7|3-pentenenitrile||417|0.84|81
1:7.6:5.7.16|2,4-dimethylthiazole|545|419|1.06|68
1:7.6:5.7.16|4,5-dimethylthiazole|357|431|1.07|67
1:7.6:5.7.8|Furfurylamine|203|419|1.1|-97
1:7.6:5.7.8|3,5-dimethylisoxazole|259|415|0.99|-63
1:7.6:5.7.8:2|Ethyl cyanoacetate|247|489|1.07|-330
1:7.6:5.8.17|2-chlorocyclopentanone|255|435|1.19|-278
1:7.6:5.8.17|3,3-dimethylacryloyl chloride|207|419|1.07|-204
1:7.6:5.8:2.35|Methyl 4-bromocrotonate|243|443|1.49|-359
1:7.6:6.15|Phenylphosphine|423|434|1
1:7.6:6.7|Aniline|267|457|1.02|32|888
1:7.6:6.7|4-methylpyridine|277|418|0.95|59|807
1:7.6:6.7|3-methylpyridine|255|417|0.96|62|810
1:7.6:6.7|2-methylpyridine|206|403|0.94|57|806
1:7.6:6.7.8|2-aminophenol|447|540|1.33|-198
1:7.6:6.7.8|3-pyridinemethanol|267|539|1.13|-98
1:7.6:6.7.8|2-pyridinemethanol|267|385|1.13|-84
1:7.6:6.7.8|1-methyl-2-pyridone|304|526|1.11|-87
1:7.6:6.7.8|3-methoxypyridine|476|452|1.08|-70
1:7.6:6.7.8|2-methoxypyridine|278|415|1.05|-67
1:7.6:6.8.17|2,4-hexadienoyl chloride|227|436|1.07|-99
1:7.6:7.17|2-chlorotoluene|237|432|1.08|-20
1:7.6:7.17|Benzyl chloride|234|447|1.1|-32|858
1:7.6:7.17|4-chlorotoluene|281|435|1.07|-20
1:7.6:7.17|3-chlorotoluene|225|435|1.08|-20
1:7.6:7.35|2-bromotoluene|246|455|1.42|24
1:7.6:7.35|Benzyl bromide|272|464|1.44|22
1:7.6:7.35|4-bromotoluene|299|457|1.4|12
1:7.6:7.35|3-bromotoluene|235|457|1.41|23
1:7.6:7.53|2-iodotoluene|435|485|1.71|78
1:7.6:7.53|Benzyl iodide|299|366|1.73|53
1:7.6:7.53|4-iodotoluene|307|487|1.68|67
1:7.6:7.53|3-iodotoluene|246|491|1.71|79
1:7.6:7.7|4-vinylpyridine|265|437|0.99|168|774
1:7.6:7.7|2-vinylpyridine|223|433|1|157|755
1:7.6:7.7|3-vinylpyridine|265|435|0.99|169
1:7.6:7.9|2-fluorotoluene|211|387|1|-130
1:7.6:7.9|Benzene, (fluoromethyl)-|238|415|1.02|-173
1:7.6:7.9|4-fluorotoluene|217|390|1|-187
1:7.6:7.9|3-fluorotoluene|184|389|1|-193
1:8.14:3|Trisilane|156|326|0.74|92
1:8.32:3|Trigermane|168|384|1.15|194
1:8.6:10|Naphthalene|353|491|1.03|78|813
1:8.6:2.14|Dimethylsilane|123|253|~0.63|-95
1:8.6:2.7.17|Ethylamine hydrochloride|383|833|1.22|-196
1:8.6:2.7.8:2.15.16|Methamidophos|320||1.31
1:8.6:2.7:2|1,2-dimethylhydrazine|264|355|0.83|53
1:8.6:2.7:2|Ethylenediamine|284|390|0.9|-63|658
1:8.6:2.7:2|1,1-dimethylhydrazine|216|336|0.79|49|513
1:8.6:2.7:2.8|2-hydroxyethylhydrazine|203|492|1.12|-193
1:8.6:3|Propane|85|231|~0.6|-104|723
1:8.6:3.14.17.35|(bromomethyl)chlorodimethylsilane||404|1.38
1:8.6:3.14.17:2|Chloro(chloromethyl)dimethylsilane|198|389|1.09
1:8.6:3.14.17:2|Ethylmethyldichlorosilane||374|1
1:8.6:3.16|2-propanethiol|143|326|0.81|-106
1:8.6:3.16|1-propanethiol|160|341|0.84|-100
1:8.6:3.16|Ethyl methyl sulfide|167|340|0.84|-92
1:8.6:3.16:2|1,3-propanedithiol|194|446|1.08|-79
1:8.6:3.16:2|1,2-propanedithiol|181|437|1.08|-72
1:8.6:3.7:2.8|1,3-dimethylurea|379|542|1.14|-312
1:8.6:3.7:2.8|1,1-dimethylurea|454|407|1.26|-319
1:8.6:3.7:2.8|Ethylurea|367|445|1.21|-358
1:8.6:3.8|1-propanol|149|370|0.8|-303|658
1:8.6:3.8|Isopropanol|185|355|0.78|-318|672
1:8.6:3.8|Methoxyethane|160|279|0.73|-216|463
1:8.6:3.8.16|2-(methylthio)ethanol|219|443|1.06|-255
1:8.6:3.8.16:2|Dimercaprol|350|413|1.25|-222
1:8.6:3.8:2|1,2-propanediol|213|460|1.04|-501
1:8.6:3.8:2|2-methoxyethanol|188|397|0.96|-422|558
1:8.6:3.8:2|Dimethoxymethane|168|315|0.86|-378|508
1:8.6:3.8:2|1,3-propanediol|246|488|1.05|-481
1:8.6:3.8:2.16|3-mercapto-1,2-propanediol|267|515|1.25|-422
1:8.6:3.8:3|Glycerol|291|562|1.26|-670
1:8.6:3.8:3.16|1-propanesulfonic acid|281|409|1.25
1:8.6:4|1-butene|88|267|~0.64|0|618
1:8.6:4|Isobutene|132|266|~0.63|-18|756
1:8.6:4|Cyclobutane|182|286|0.7|28
1:8.6:4|Methylcyclopropane|96|274|~0.7|73
1:8.6:4|Trans-2-butene|168|274|~0.64|-11
1:8.6:4|Cis-2-butene|134|277|~0.64|-7|598
1:8.6:4.14.17:2|Silane, dichloromethyl-2-propenyl-||393|1.08
1:8.6:4.16|Tetrahydrothiophene|177|394|1|-73|473
1:8.6:4.16|Allyl methyl sulfide|167|367|0.88|9
1:8.6:4.17.35|1-bromo-4-chlorobutane|370|434|1.49|-154
1:8.6:4.17.53|1-chloro-4-iodobutane|223|389|1.78|-99
1:8.6:4.17:2|1,4-dichlorobutane|234|428|1.13|-230
1:8.6:4.17:2|Butane, 1,1-dichloro-|180|388|1.09|-181
1:8.6:4.17:2|1,2-dichlorobutane|180|397|1.11|-232
1:8.6:4.17:2|1,3-dichlorobutane|180|407|1.12|-237
1:8.6:4.17:2|1,2-dichloro-2-methylpropane|197|381|1.09|-200
1:8.6:4.17:2|2,2-dichlorobutane|199|375|1.1|-199
1:8.6:4.35:2|1,3-dibromobutane|239|450|1.8|-148
1:8.6:4.35:2|1,4-dibromobutane|252|470|1.82|-140
1:8.6:4.35:2|1,2-dibromobutane|208|434|1.79|-142
1:8.6:4.35:2|2,3-dibromobutane|249|431|1.79|-140
1:8.6:4.35:2|1,1-dibromobutane|239|431|1.78|-116
1:8.6:4.35:2|2-Bromoisobutyl bromide|284|412|1.78|-157
1:8.6:4.53:2|1,4-diiodobutane|279|477|2.35|-30
1:8.6:4.7:2|(dimethylamino)acetonitrile|410|409|0.86|69
1:8.6:4.7:2|3-(methylamino)propanenitrile|323|443|0.9|59
1:8.6:4.7:2.16|Allylthiourea|350||1.22
1:8.6:4.7:2.16|Propylenethiourea|484||1.33
1:8.6:4.7:2.8|N-nitrosopyrrolidine||487|1.09|-182
1:8.6:4.7:8.8:8|HMX|559||1.91|88
1:8.6:4.8|Butyraldehyde|176|348|0.8|-239|478
1:8.6:4.8|Isobutyraldehyde|201|337|0.79|-247|438
1:8.6:4.8|2-butanone|186|353|0.8|-273|677
1:8.6:4.8|1,2-epoxybutane|123|337|0.83|-169
1:8.6:4.8|Ethyl vinyl ether|157|309|0.76|-167
1:8.6:4.8|Tetrahydrofuran|165|339|0.88|-216|503
1:8.6:4.8|2-methoxypropene|141|309|0.74|-176
1:8.6:4.8|Methallyl alcohol|387|388|0.85|-197
1:8.6:4.8|Isobutylene oxide|207|324|0.81|-198
1:8.6:4.8|Oxetane, 2-methyl-|333|332|0.84|-220
1:8.6:4.8|2-buten-1-ol|243|394|0.85
1:8.6:4.8|Trans-2,3-epoxybutane|188|329|0.8
1:8.6:4.8|Cyclopropyl methyl ether|163|318|0.81|-213
1:8.6:4.8|3-buten-1-ol|194|385|0.84|-187
1:8.6:4.8|Allyl methyl ether|155|319|0.77|-161
1:8.6:4.8|Cyclopropylmethanol|214|397|0.91|-240
1:8.6:4.8|Cyclobutanol|536|397|0.92|-199
1:8.6:4.8|Cis-2,3-epoxybutane|190|333|0.82|-235
1:8.6:4.8|(z)-2-buten-1-ol|191|396|0.87|-196
1:8.6:4.8.16|1,4-oxathiane|251|422|1.12|-175
1:8.6:4.8.16|Ethyl thioacetate|219|387|0.98|-268
1:8.6:4.8.17:2|Bis(2-chloroethyl) ether|226|451|1.22|-329
1:8.6:4.8.17:2|1,2-dichloroethyl ethyl ether|202|417|1.14|-332
1:8.6:4.8.35:2|2-bromoethyl ether|277|388|1.85|-240
1:8.6:4.8:2|Acetoin|288|421|1
1:8.6:4.8:2|Butyric acid|268|437|0.95|-534|716
1:8.6:4.8:2|Isobutyric acid|227|428|0.97|-522|716
1:8.6:4.8:2|3-Hydroxybutanal|223|432|1.1|-407
1:8.6:4.8:2|Propyl formate|180|354|0.91|-500|728
1:8.6:4.8:2|Ethyl acetate|189|350|0.9|-479|743
1:8.6:4.8:2|3-hydroxytetrahydrofuran|233|454|1.09|-390
1:8.6:4.8:2|2-methyl-1,3-dioxolane|199|354|0.98|-387
1:8.6:4.8:2|1,3-dioxane|228|378|1.03|-380
1:8.6:4.8:2|Methyl propionate|186|352|0.92|-458
1:8.6:4.8:2|Isopropyl formate|187|341|0.87|-455|742
1:8.6:4.8:2|2-(vinyloxy)ethanol|216|412|0.98|-321|523
1:8.6:4.8:2|Glycidyl methyl ether|202|384|0.99|-351
1:8.6:4.8:2|Methoxyacetone|207|383|0.96|-404
1:8.6:4.8:2|1,4-dioxane|285|374|1.03|-354|648
1:8.6:4.8:2|4-methyl-1,3-dioxolane|199|357|0.99|-361
1:8.6:4.8:2|4-hydroxy-2-butanone|394|455|1.02|-431
1:8.6:4.8:2|2-butene-1,4-diol|300|404|1.07|-336
1:8.6:4.8:2|1-hydroxy-2-butanone|246|433|1.03|-429
1:8.6:4.8:2|Cis-2-Butene-1,4-diol|284|508|1.07|-340
1:8.6:4.8:2.16|Ethyl thioglycolate|193|430|1.1|-443
1:8.6:4.8:2.16|Methyl 3-mercaptopropionate|311|439|1.09|-443
1:8.6:4.8:2.16|Sulfolane|302|559|1.27|-439
1:8.6:4.8:2.16|(ethylthio)acetic acid|265|505|1.15|-479
1:8.6:4.8:3|2-hydroxyethyl acetate|238|461|1.11|-636
1:8.6:4.8:3|Methyl lactate||418|1.09
1:8.6:4.8:3|2-hydroxybutyric acid|317||1.13
1:8.6:4.8:3|Ethyl glycolate|238|429|1.08|-633
1:8.6:4.8:3|Ethoxyacetic acid|318|480|1.1|-648
1:8.6:4.8:3|Methyl methoxyacetate|199|404|1.05|-611
1:8.6:4.8:3|Ethyl methyl carbonate|259|381|1.01
1:8.6:4.8:3.16|1,4-butane sultone|287|408|1.33
1:8.6:4.8:5.29|Copper(II) acetate monohydrate|388|388|1.88
1:8.6:4.9:2|Phosphorothioc tribromide|311|479|2.85|-323
1:8.6:5|Isoprene|127|307|0.68|48|493
1:8.6:5|Cyclopentene|138|317|0.77|4|582
1:8.6:5|Spiropentane|166|312|0.73|158
1:8.6:5|1,4-pentadiene|125|299|0.66|79
1:8.6:5|1,2-pentadiene|136|317|0.69|113
1:8.6:5|1,1-dimethylallene|160|314|0.68|101
1:8.6:5|1-pentyne|167|313|0.69|117
1:8.6:5|2-pentyne|164|329|0.71|100
1:8.6:5|Methylenecyclobutane|139|315|0.74|94|625
1:8.6:5|Trans-1,3-Pentadiene|186|315|0.67|48
1:8.6:5|3-methylbut-1-yne|183|301|0.67|110
1:8.6:5|2,3-pentadiene|148|321|0.7|105
1:8.6:5|Cis-1,3-Pentadiene|132|317|0.69|53
1:8.6:5.7.35|5-bromovaleronitrile|271|482|1.4|2
1:8.6:5.7:2|3,5-dimethylpyrazole|381|491|0.88|54
1:8.6:5.7:2|1,2-dimethylimidazole|310|479|1.01|103
1:8.6:5.7:2|1,3-dimethylpyrazole|283|410|0.96|109
1:8.6:5.7:2|1-ethylimidazole|270|481|1|114
1:8.6:5.7:4.8:12|Pentaerythritol tetranitrate|414||1.77|-539
1:8.6:5.8|3,4-dihydro-2h-pyran|203|359|0.92|-148
1:8.6:5.8|2-methyl-3-butyn-2-ol|276|379|0.86|-49
1:8.6:5.8|Cyclopentanone|221|404|0.95|-236
1:8.6:5.8|Cyclopentene oxide|410|374|0.96|-131
1:8.6:5.8|3-penten-2-one|219|395|0.86
1:8.6:5.8|Cyclopropyl methyl ketone|205|384|0.9|-155|725
1:8.6:5.8|Isopropenyl methyl ketone|220|370|0.85|-213
1:8.6:5.8|Ethyl vinyl ketone|333|376|0.85|-167
1:8.6:5.8|4-pentenal|183|377|0.85|-140
1:8.6:5.8|1-methoxy-1,3-butadiene|214|365|0.83|-68
1:8.6:5.8|3-methyl-2-butenal|253|407|0.87|-161
1:8.6:5.8|3-pentyn-1-ol|313|427|0.9|-64
1:8.6:5.8|1,4-pentadien-3-ol|188|389|0.86|-87
1:8.6:5.8|4-pentyn-1-ol|254|423|0.91|-44
1:8.6:5.8|2-pentyn-1-ol|223|423|0.91|-64
1:8.6:5.8|2-methoxy-1,3-butadiene|151|347|0.83|-68
1:8.6:5.8|Allyl vinyl ether|169|339|0.79|-58
1:8.6:5.8|3,6-dihydro-2h-pyran|185|368|0.94|-178
1:8.6:5.8|Tiglic aldehyde|169|387|0.87|-159
1:8.6:5.8.17:2|3,3-bis(chloromethyl)oxetane|292|471|1.3|-260
1:8.6:5.8.17:2|5-chlorovaleryl chloride|256|443|1.21|-330
1:8.6:5.8:2|Methyl methacrylate|226|374|0.94|-386|703
1:8.6:5.8:2|Isopropenyl acetate|180|371|0.91|-386
1:8.6:5.8:2|Gamma-valerolactone|242|477|1.06
1:8.6:5.8:2|Ethyl acrylate|202|372|0.92|-371|623
1:8.6:5.8:2|3,3-dimethylacrylic acid|343|470|1.01|-433
1:8.6:5.8:2|Delta-valerolactone|263|501|1.11|-437
1:8.6:5.8:2|Allyl acetate|279|377|0.93|-367|621
1:8.6:5.8:2|2,3-pentanedione|221|383|0.96|-405
1:8.6:5.8:2|Cyclobutanecarboxylic acid|266|465|1.06|-425
1:8.6:5.8:2|1617-32-9|302|466|0.99|-410
1:8.6:5.8:2|2,4-pentanedione|255|414|0.97|-424|613
1:8.6:5.8:2|Allylacetic acid|251|462|0.98|-431
1:8.6:5.8:2|Methyl cyclopropanecarboxylate|206|385|0.98|-346
1:8.6:5.8:2|3-methyldihydrofuran-2(3h)-one|206|473|1.06|-433
1:8.6:5.8:2|3-methylbutyrolactone|206|379|1.06|-424
1:8.6:5.8:2|Tetrahydro-4h-pyran-4-one|253|440|1.08|-380
1:8.6:5.8:2|Tiglic acid|337|472|0.96|-431
1:8.6:5.8:2|Tiglic acid|319|458|0.98|-430
1:8.6:5.8:2|4-oxopentanal|252|417|1.01|-381
1:8.6:5.8:2|Methyl crotonate|231|392|0.94|-383
1:8.6:5.8:3|3-methyl-2-oxobutanoic acid|305|444|1|-654
1:8.6:5.8:3|Methyl acetoacetate|301|441|1.08|-623|553
1:8.6:5.8:3|Levulinic acid|306|519|1.13|-653
1:8.6:5.8:3|Acetoxyacetone|348|444|1.08|-615
1:8.6:5.8:3|Ethyl pyruvate|223|428|1.06|-614
1:8.6:5.8:3|2-hydroxyethyl acrylate|248|464|1.01|-534
1:8.6:5.8:3|2-oxopentanoic acid|280|452|1.1|-649
1:8.6:6|1,3-cyclohexadiene|184|353|0.84|71
1:8.6:6|1,4-cyclohexadiene|224|363|0.85|68
1:8.6:6|Hexa-1,3,5-triene|261|355|0.72|141
1:8.6:6|Methylcyclopentadiene|339|338|0.81
1:8.6:6|3-penten-1-yne, 3-methyl-|185|342|0.74|202
1:8.6:6|Divinylethylene|261|352|0.74|137
1:8.6:6.16|2,5-dimethylthiophene|211|412|0.99|38
1:8.6:6.16|2-ethylthiophene|270|409|0.99|50
1:8.6:6.16|2,3-dimethylthiophene|224|414|1|39
1:8.6:6.16|2,4-dimethylthiophene|283|410|0.99|37
1:8.6:6.16|3,4-dimethylthiophene|283|418|0.99|38
1:8.6:6.7.17|Aniline hydrochloride|471|518|1.22|-14
1:8.6:6.7:2|Phenylhydrazine|293|517|1.1|141
1:8.6:6.7:2|M-phenylenediamine|339|555|1.01|-8
1:8.6:6.7:2|2,6-dimethylpyrazine|321|429|0.96|86
1:8.6:6.7:2|Adiponitrile|275|568|0.97|85|823
1:8.6:6.7:2|2-picolylamine|293|476|1.05|94
1:8.6:6.7:2|2-methylglutaronitrile|228|543|0.95|94
1:8.6:6.7:2|2-(methylamino)pyridine|288|475|1.05|114
1:8.6:6.7:2|2,3-dimethylpyrazine|261|434|1.03|73
1:8.6:6.7:2|3-(aminomethyl)pyridine|252|499|1.06|92
1:8.6:6.7:2|2,5-dimethylpyrazine|288|425|0.99|86
1:8.6:6.7:2|4-(aminomethyl)pyridine|266|503|1.07|92
1:8.6:6.8|2,5-dimethylfuran|210|369|0.89|-107
1:8.6:6.8|2-Cyclohexen-1-one|220|445|0.96|-212
1:8.6:6.8|2-cyclopenten-1-one, 2-methyl-|254|432|0.98|-216
1:8.6:6.8|3-methyl-2-cyclopenten-1-one|275|431|0.97|-216
1:8.6:6.8|2-ethylfuran|413|365|0.9|-130
1:8.6:6.8|5-hexyn-2-one|254|422|0.91|-25
1:8.6:6.8|1-cyclopentene-1-carbaldehyde|241|419|0.97|-163
1:8.6:6.8|2,4-hexadienal|257|447|0.9|-58
1:8.6:6.8:2|1,3-cyclohexanedione|378|497|1.09|-425
1:8.6:6.8:2|1,4-cyclohexanedione|352|486|1.09|-408
1:8.6:6.8:2|1,2-cyclohexanedione|313|467|1.12|-409
1:8.6:6.8:2|Allyl acrylate|196|394|0.94|-268
1:8.6:6.8:2|1515-76-0|229|396|0.95|-277
1:8.6:6.8:2|Hexenollactone|215|394|1.08|-395
1:8.6:6.8:2|Furfuryl methyl ether|370|405|1.02|-282
1:8.6:6.8:2|Ethyl 2-butynoate|306|436|0.96|-251
1:8.6:6.8:2|1-(2-furyl)ethanol|531|436|1.07|-310
1:8.6:6.8:2|5-methyl-2-furanmethanol|286|484|1.08|-321
1:8.6:6.8:2|Sorbic acid|408|491|1.2|-326
1:8.6:6.8:6|Ascorbic acid|463||1.69|-1165
1:8.6:6.8:7|Citric acid|426||1.67|-1544
1:8.6:7|2,5-norbornadiene|254|363|0.91|179
1:8.6:7|Cycloheptatriene|198|389|0.89|153
1:8.6:7|1,6-heptadiyne|188|384|0.82|362
1:8.6:7.14|Methylphenylsilane||413|0.89
1:8.6:7.16|Benzyl mercaptan|243|472|1.06|38
1:8.6:7.16|Thioanisole|258|467|1.06|45
1:8.6:7.16|P-toluenethiol|316|472|1.02|34
1:8.6:7.16|3-methylbenzenethiol|253|469|1.04|34
1:8.6:7.16|O-toluenethiol|288|465|1.04|35
1:8.6:7.7:4.16:2|Yttrium carbide|2673||4.13
1:8.6:7.8|Benzyl alcohol|258|478|1.04|-161
1:8.6:7.8|O-cresol|304|464|1.03|-205
1:8.6:7.8|M-cresol|285|475|1.03|-194
1:8.6:7.8|P-cresol|308|475|1.02|-199
1:8.6:7.8|Anisole|236|427|0.99|-115|748
1:8.6:8|Cyclooctatetraene|268|413|0.92|254
1:8.6:8|Cubane|399|406|~0.86|542
1:8.6:8.8|Acetophenone|293|475|1.03|-142|843
1:8.6:8.8:3|Vanillin|355|558|~0.96|-418
1:8.7:2.17:6.78|Ammonium hexachloroplatinate(IV)|653||3.06
1:8.7:2.8:3.16:2|Ammonium thiosulfate|423||1.68
1:8.7:2.8:4.16|Ammonium sulfate|611||1.77|-1181
1:8.7:2.8:4.24|Ammonium chromate|458||1.9
1:8.7:2.8:7.24:2|Ammonium dichromate|453||2.15
1:8.8:4.26:3|Iron(II,III) oxide|1870||5.17|-1118
1:9.5.6:3|Trimethylborane|113|253||-124
1:9.5.6:3.7|75-22-9|369|445|0.79|-142
1:9.5.6:3.8:3|Trimethyl borate|244|341|0.92
1:9.6:2.8:5.11|Sodium acetate trihydrate|331||1.45
1:9.6:3.13|Trimethylaluminum|288|400|0.74|-136
1:9.6:3.14.17|Chlorotrimethylsilane|218|331|0.86|-383
1:9.6:3.15|Trimethylphosphine|188|316
1:9.6:3.33|Trimethylarsine|187|325|1.14
1:9.6:3.49|Trimethylindium|361|409|1.57|160
1:9.6:3.51|Trimethylstibine|211|354|1.52|1
1:9.6:3.7|Trimethylamine|156|276|~0.62|-24|463
1:9.6:3.7|Isopropylamine|178|305|0.69|-112|613
1:9.6:3.7|Propylamine|188|320|0.72|-102|591
1:9.6:3.7|N-ethylmethylamine|466|307|~0.68|-72
1:9.6:3.7.8|1-amino-2-propanol|275|414|0.96
1:9.6:3.7.8|N-methylethanolamine|269|432|0.94|-236
1:9.6:3.7.8|3-aminopropanol|285|458|0.98|-261
1:9.6:3.83|Bismuth trimethyl|187|383|2.3|158
1:9.6:3.8:3.15|Trimethyl phosphite|195|383|1.05
1:9.6:3.8:4.15|Trimethyl phosphate|227|470|1.21|-1121
1:9.6:3.9.14|Trimethylsilyl fluoride|199|290
1:9.6:3.9:2.15|Trimethyldifluorophosphorane|163|245
1:9.6:4.14.17|Chloroethenyldimethylsilane||355|0.87
1:9.6:4.14.17:3|Butyltrichlorosilane|421|422|1.16
1:9.6:4.14.17:3|Isobutyltrichlorosilane||416|1.15
1:9.6:4.16.17|2-chloroethyl ethyl sulfide|199|430|1.07|-138
1:9.6:4.17|2-chlorobutane|142|344|0.87|-193
1:9.6:4.17|1-chlorobutane|150|352|0.89|-188|518
1:9.6:4.17|2-chloro-2-methylpropane|248|324|0.84|-211|814
1:9.6:4.17|1-chloro-2-methylpropane|143|342|0.88|-191|689
1:9.6:4.17:3.50|Butyltin trichloride|210|375|0.85
1:9.6:4.35|2-bromobutane|161|364|1.26|-155
1:9.6:4.35|1-bromo-2-methylpropane|155|364|1.27|-160
1:9.6:4.35|1-bromobutane|161|375|1.28|-144|538
1:9.6:4.35|2-bromo-2-methylpropane|256|346|1.43|-164
1:9.6:4.53|Isobutyl iodide|180|394|1.6|-89
1:9.6:4.53|2-iodobutane|169|391|1.59
1:9.6:4.53|1-iodobutane|170|403|1.62|-84
1:9.6:4.53|Tert-butyl iodide|240|371|1.57|-108
1:9.6:4.7|Pyrrolidine|215|360|0.86|-41
1:9.6:4.7|Cyclobutylamine|269|356|0.83|6
1:9.6:4.7.16|Thiomorpholine|446|448|1.09|-8
1:9.6:4.7.8|Methyl ethyl ketoxime|244|425|0.92|-151
1:9.6:4.7.8|Butyraldoxime|244|425|0.92|-233
1:9.6:4.7.8|Morpholine|268|401|1|-187|548
1:9.6:4.7.8|Butyramide|389|505|0.89|-365
1:9.6:4.7.8|N-ethylacetamide|241|478|0.94|-227
1:9.6:4.7.8|1-aziridineethanol|254|441|1.09|-150
1:9.6:4.7.8|N-methylpropionamide|242|480|0.93|-320
1:9.6:4.7.8|N,n-dimethylacetamide|254|439|0.94|-278
1:9.6:4.7.8|Isobutyramide|400|490|1.01|-369
1:9.6:4.7.8:2|Dl-2-aminobutyric acid|577|509|1.23|-606
1:9.6:4.7.8:2|Ethyl methylcarbamate|230|442|1.01|-429
1:9.6:4.7.8:2|N-(2-hydroxyethyl)acetamide|337|487|1.11|-380
1:9.6:4.7.8:2|Tert-butyl nitrite||337|0.87|-206
1:9.6:4.7.8:2|Isobutyl nitrite||341|0.87|-186
1:9.6:4.7.8:2|Butyl nitrite||351|0.91|-182
1:9.6:4.7.8:2|2-methyl-2-nitropropane|299|407|0.95|-230
1:9.6:4.7.8:2|Ethyl glycinate|369|422|1.03|-447
1:9.6:4.7.8:2|1-nitrobutane|192|426|0.97|-192
1:9.6:4.7.8:2|Sec-butyl nitrite||338|0.87|-188
1:9.6:4.7.8:2|Isopropyl carbamate|366|456|1|-455
1:9.6:4.7.8:3|Isobutyl nitrate||397|1.02
1:9.6:4.7.8:3|2-nitro-1-butanol|226|378|1.13|-327
1:9.6:4.7.8:3|Butyl nitrate||406|1.02
1:9.6:4.7.8:3|3-nitro-2-butanol|309|365|1.13|-390
1:9.6:4.7.8:5|Ammonium hydrogen malate|433||1.15
1:9.6:4.8.17|2-chloroethyl ethyl ether|213|371|0.99|-336
1:9.6:4.8.17|4-chloro-1-butanol|226|358|1.09|-325
1:9.6:4.8.17|1-chloro-1-ethoxyethane|172|367|0.97|-311
1:9.6:4.8.17|Tert-butyl hypochlorite|189|351|0.96|-313
1:9.6:4.8.17|2-butanol, 1-chloro-|211|414|1.07|-336
1:9.6:4.8.17|3587-57-3|187|382|0.99|-307
1:9.6:4.8.35|2-bromoethyl ethyl ether|217|400|1.39|-267
1:9.6:4.8:2.17|2-(2-chloroethoxy)ethanol|248|467|1.18|-467
1:9.6:4.8:2.17|Chloroacetaldehyde dimethyl acetal|194|401|1.07|-447
1:9.6:4.8:2.35|Bromoacetaldehyde dimethyl acetal|224|422|1.43|-406
1:9.6:4.9|2-fluoro-2-methylpropane|196|285|~0.77|-331
1:9.6:4.9|1-fluorobutane|139|304|0.78|-305
1:9.6:4.9|2-fluorobutane|152|296|0.76|-327
1:9.6:5.17|1-chloro-3-methyl-2-butene|157|382|0.93|-88
1:9.6:5.17|Chlorocyclopentane|179|386|1.01|-131
1:9.6:5.17|Trans-4-chloro-2-pentene||370|0.9
1:9.6:5.35|Bromocyclopentane|217|411|1.39|-26
1:9.6:5.35|3,3-dimethylallyl bromide|187|394|1.29|-47
1:9.6:5.35|5-bromo-1-pentene|204|399|1.26|-30
1:9.6:5.53|Iodocyclopentane|215|440|1.71|-48
1:9.6:5.7|Valeronitrile|177|413|0.8|-33
1:9.6:5.7|Isovaleronitrile|172|402|0.79|-8
1:9.6:5.7|Pivalonitrile|292|378|0.76|-40
1:9.6:5.7|1,2,3,6-tetrahydropyridine|225|390|0.91|34
1:9.6:5.7|2-methylbutanenitrile|389|396|0.79|-40
1:9.6:5.7|N-butyl isocyanide||393|0.78|5
1:9.6:5.7|3-amino-3-methyl-1-butyne|291|353|0.79|139
1:9.6:5.7|3-dimethylamino-1-propyne|488|354|0.78|198
1:9.6:5.7.16|Tert-butyl isothiocyanate|284|413|0.92
1:9.6:5.7.16|Butyl isothiocyanate|388|440|0.95
1:9.6:5.7.16|Butyl thiocyanate|246|459|0.96|20
1:9.6:5.7.16|Isobutyl isothiocyanate||433|0.96
1:9.6:5.7.8|Butyl isocyanate|198|398|0.88|-162
1:9.6:5.7.8|1-methyl-2-pyrrolidinone|249|477|1.02|-262
1:9.6:5.7.8|3-ethoxypropionitrile|322|444|0.93|-153
1:9.6:5.7.8|N,n-dimethylacrylamide|373|377|0.96|-99
1:9.6:5.7.8|Tert-butyl isocyanate|359|377|0.87|-194
1:9.6:5.7.8|5-methyl-2-pyrrolidone|316|521|1.05|-232
1:9.6:5.7.8:2|N-methyldiacetamide|248|468|1.07|-345
1:9.6:5.7.8:2|4-formylmorpholine|294|511|1.15
1:9.6:5.8.17|Valeryl chloride|163|397|1.02|-310
1:9.6:5.8.17|Pivaloyl chloride|216|377|1|-317
1:9.6:5.8.17|Isovaleryl chloride|211|387|0.98|-314
1:9.6:5.8.17|5-chloro-2-pentanone|226|405|1.05|-311|713
1:9.6:5.8.17|Ethylmethylacetylchloride|211|389|0.99|-314
1:9.6:5.8.35|Tetrahydrofurfuryl bromide|243|443|1.47|-231
1:9.6:5.8:2.17|Isopropyl chloroacetate|203|423|1.09|-522|699
1:9.6:5.8:2.17|Ethyl 2-chloropropionate|203|420|1.08|-522
1:9.6:5.8:2.17|5-chlorovaleric acid|291|507|1.34|-557
1:9.6:5.8:2.17|Butyl chloroformate|218|415|1.07|-516
1:9.6:5.8:2.17|Isobutyl chloroformate|193|402|1.04|-520
1:9.6:5.8:2.17|Ethyl 3-chloropropionate|218|435|1.11|-518
1:9.6:5.8:2.17|Methyl 4-chlorobutyrate|218|434|1.13|-518
1:9.6:5.8:2.17|Propyl chloroacetate|218|433|1.1|-516
1:9.6:5.8:2.35|Ethyl 3-bromopropionate|458|436|1.41|-476
1:9.6:5.8:2.35|Ethyl 2-bromopropionate|233|425|1.41|-480
1:9.6:5.8:2.35|Methyl 2-bromobutyrate|389|441|1.45|-482
1:9.6:5.8:2.35|Methyl 4-bromobutyrate|456|460|1.43|-478
1:9.6:6.17|1-chlorocyclohexene|212|413|1.04|-98
1:9.6:6.35|3-bromocyclohexene|225|422|1.39|-66
1:9.6:6.7|2,5-dimethylpyrrole|281|441|0.94|-17
1:9.6:6.7|2,4-dimethylpyrrole|448|438|0.92|-422
1:9.6:6.7|Cyclopentanecarbonitrile|197|442|0.91|1
1:9.6:6.7|1-ethylpyrrole|210|403|0.9|67
1:9.6:6.7.8|N-vinyl-2-pyrrolidone|287|430|1.04|-63
1:9.6:6.7.8|2-furanmethanamine, n-methyl-|266|422|0.99|-98
1:9.6:6.8.17|2-chlorocyclohexanone|296|462|1.16|-307
1:9.6:6.8.35|2-bromocyclohexanone|293|490|1.34|-267
1:9.6:7.7|O-toluidine|259|473|1|-6
1:9.6:7.7|Benzylamine|273|458|0.98|34
1:9.6:7.7|N-methylaniline|216|470|0.99|33|755
1:9.6:7.7|2-ethylpyridine|210|422|0.95|2
1:9.6:7.7|P-toluidine|316|474|0.96|-24
1:9.6:7.7|M-toluidine|242|476|0.99|-8
1:9.6:7.7|2,4-Dimethylpyridine|209|432|0.93|16
1:9.6:7.7|2,6-Lutidine|267|417|0.92|13
1:9.6:7.7|4-ethylpyridine|183|441|0.94|71
1:9.6:7.7|3-ethylpyridine|196|439|0.95|75
1:9.6:7.7|3,4-Dimethylpyridine|263|452|0.93|18
1:9.6:7.7|2,3-Lutidine|256|434|0.93|19
1:9.6:7.7|2,5-Dimethylpyridine|259|430|0.93|19
1:9.6:7.7|3,5-Dimethylpyridine|267|445|0.94|22
1:9.6:7.7.8|O-anisidine|279|494|1.09|-46|688
1:9.6:7.7.8|P-anisidine|331|516|1.07|-107|788
1:9.6:7.7.8:2|Ammonium benzoate|471||1.26
1:9.6:8.7.8|Acetanilide|388|565|1.22|-209|813
1:9.6:8.7.8:2|Acetaminophen|441|773|1.29|-276|813
1:9.7:2.8:4.15|Ammonium hydrogen phosphate|428||1.62|-1567
20.35:2|Calcium bromide|1015|2088|3.38|-683
20.52|Calcium telluride|1783||4.87
20.53:2|Calcium iodide|1056|1373|3.96|-534
21.35:3|Scandium bromide|1242||9.33|-743
22.35:4|Titanium(IV) bromide|311|507|3.37|-617
22.53:4|Titanium(IV) iodide|428|650|4.3|-376
23.35:2|Vanadium(II) bromide||1073|4.58
24.34|Chromium selenide|1773||6.1
24.35:2|Chromium(II) bromide|1115||4.24|-302
24.35:3|Chromium(III) bromide|1085||4.68
24.51|Chromium antimonide|1383||7.11
24.53:2|Chromium(II) iodide|1140||5.1|-157
24.53:3|Chromium(III) iodide|1130||5.32|-205
24:2.52:3|Chromium(III) telluride|1573||7
25.34|Manganese(II) selenide|1733||5.45|-107
25.35:2|Manganese(II) bromide|971||4.38|-385
25.52|Manganese(II) telluride|1423||6
25.53:2|Manganese(II) iodide|911||5.04
25:2.51|Manganese antimonide (Mn2Sb)|1221||7
26.33|Iron arsenide|1303||7.85
26.34|Iron(II) selenide|1343||6.7
26.35:2|Iron(II) bromide|964|1240|4.64|-250
26.52|Iron(II) telluride|1187||6.8
26.53:2|Iron(II) iodide|867||5.3|-113
27.33|Cobalt arsenide (CoAs)|1453||8.22
27.33:3|Cobalt arsenide [CoAs3]|1215||6.84
27.34|Cobalt(II) selenide|1328||7.65
27.35:2|Cobalt(II) bromide|951||4.91|-221
27.53:2|Cobalt(II) iodide|793||5.6|-89
28.33|Nickel arsenide|1240||7.77
28.34|Nickel(II) selenide|1253||7.2
28.35:2|Nickel(II) bromide|1236||5.1|-212
28.51|Nickel antimonide|1420||8.74
28.53:2|Nickel(II) iodide|1073||5.22|-78
29.35|Copper(I) bromide|756|1618|4.98|-105
29.35:2|Copper(II) bromide|771|1173|4.71|-142
29.53|Copper(I) iodide|864|1563|5.67|-68
29:2.34|Copper(I) selenide|1386||6.84
29:2.52|Copper(I) telluride|1400||4.6
3.17|Lithium chloride|883|1656|2.07|-409
3.35|Lithium bromide|823|1573|3.46|-351
3.5.8:2|Lithium metaborate|1117||2.18|-1032
3.53|Lithium iodide|742|1444|4.06|-270
3.7.8:3|Lithium nitrate|526||2.38|-483
3.8:3.15|Lithium metaphosphate|929||1.8
3.8:3.17|Lithium chlorate|401||1.12
3.8:3.53|Lithium iodate|723||4.5
3.8:4.17|Lithium perchlorate|509||2.43|-381
3.8:6.13.14:2|Lithium aluminum silicate|1703||3.19
3.9|Lithium fluoride|1121|1946|2.64|-616
30.34|Zinc selenide|1788||5.65|-163
30.35:2|Zinc bromide|675|943|4.5|-329
30.51|Zinc antimonide|838||6.33
30.52|Zinc telluride|1568||5.9
30.53:2|Zinc iodide|723|898|4.74|-208
30:3.33:2|Zinc arsenide|1288||5.53
31.33|Gallium arsenide|1511||5.32|-71
31.34|Gallium(II) selenide|1233||5.03
31.35:3|Gallium(III) bromide|396|552|3.69|-387
31.51|Gallium antimonide|985||5.61|-42
31.53:3|Gallium(III) iodide|485|613|4.5|-239
31:2.34:3|Gallium(III) selenide|1210||4.92
32.34|Germanium(II) selenide|948||5.6
32.34:2|Germanium(IV) selenide|980||4.56
32.35:4|Germanium(IV) bromide|299|460|3.13|-348
32.52|Germanium(II) telluride|997||6.16|20
32.53:2|Germanium(II) iodide|701||5.4
32.53:4|Germanium(IV) iodide|419|621|4.32|-142
33.35:3|Arsenic(III) bromide|304|494|3.4|-198
33.49|Indium arsenide|1215||5.67|-59
33.53:3|Arsenic(III) iodide|414|697|4.73|-58
33:2.34:3|Arsenic(III) selenide|650||4.75
33:2.48:3|Cadmium arsenide|994||6.25
33:2.52:3|Arsenic(III) telluride|648|1300|6.5
34.37:2|Rubidium selenide|1006||3.22
34.38|Strontium selenide|1873||4.54|-386
34.47:2|Silver(I) selenide|1153||8.22
34.48|Cadmium selenide|1513||5.81
34.56|Barium selenide|2053||5.02
34.80|Mercury(II) selenide|940||8.21
34.82|Lead(II) selenide|1351||8.1|-103
34.83|Bismuth selenide|983|1280|7.5
34:2.35:2|Selenium bromide|278||3.6
34:3.51:2|Antimony(III) selenide|884|1305|5.81
35.37|Rubidium bromide|965|1613|3.35|-395
35.47|Silver(I) bromide|703|1775|6.47|-100
35.49|Indium(I) bromide|558|929|4.96|-175
35.53|Iodine bromide|313|359|4.3|9
35.55|Cesium bromide|909|1573|4.43|-406
35.81|Thallium(I) bromide|733|1092|7.5|-173
35:2.38|Strontium bromide|930||4.22|-718
35:2.48|Cadmium bromide|841|1136|5.19|-316
35:2.50|Tin(II) bromide|505|912|5.12|-244
35:2.56|Barium bromide|1130|2108|4.78|-757
35:2.80|Mercury(II) bromide|514|591|6.05|-171
35:2.82|Lead(II) bromide|644|1165|6.69|-279
35:2.88|Radium bromide|1001||5.79
35:3.49|Indium(III) bromide|693||4.74|-429
35:3.51|Antimony(III) bromide|370|561|4.35|-259
35:3.57|Lanthanum bromide|1061||5.1
35:3.59|Praseodymium(III) bromide|966||5.28
35:3.60|Neodymium(III) bromide|955|1813|5.3
35:3.64|Gadolinium(III) bromide|1058|1728|4.56
35:3.75|Rhenium(III) bromide||773|6.1|-167
35:3.83|Bismuth tribromide|492|735|5.72
35:4.40|Zirconium(IV) bromide||633|3.98|-761
35:4.50|Tin(IV) bromide|302|478|3.34|-377
35:4.52|Tellurium tetrabromide|653||4.3|-190
35:4.72|Hafnium(IV) bromide||596|4.9
35:5.41|Niobium(V) bromide|527|635|4.36|-556
35:5.73|Tantalum(V) bromide|513|622|4.67|-598
35:6.74|Tungsten(VI) bromide|582||6.9|-348
37.53|Rubidium iodide|929|1573|3.55|-334
38.53:2|Strontium iodide|811||4.55|-558
39.51|Yttrium antimonide|2583||5.97
3:2.16|Lithium sulfide|1645|1800|1.64|-441
3:2.6.8:3|Lithium carbonate|1005||2.11|-1216
3:2.8:3.14|Lithium metasilicate|1474||2.52|-1648
3:2.8:4.16|Lithium sulfate|1133||2.21|-1436
3:2.8:4.42|Lithium molybdate|975||2.66
3:2.8:4.74|Lithium tungstate|1013||3.71
3:3.8:4.15|Lithium phosphate|1478||2.46|-2096
4.17:2|Beryllium chloride|688|755|1.9|-490
4.35:2|Beryllium bromide|781|793|3.46|-354
4.53:2|Beryllium iodide|753|863|4.32|-192
4.8|Beryllium oxide|2851|4173|3.01|-609
4.8:4.16|Beryllium sulfate|1400||2.5|-1205
4.9:2|Beryllium fluoride|825|1556|2.1|-1027
4.9:3.11|Sodium tetrafluoroberyllate|848||2.47
40.53:4|Zirconium(IV) iodide|773|704|4.85|-482
41.53:5|Niobium(V) iodide|600||5.32
42.53:2|Molybdenum(II) iodide|973||5.28|-104
46.53:2|Palladium(II) iodide|1083||6
47.53|Silver(I) iodide|831|1779|5.68|-62
47:2.52|Silver(I) telluride|1228||8.4
48.52|Cadmium telluride|1315||6.2|-92
48.53:2|Cadmium iodide|661|1017|5.64|-203
48:3.51:2|Cadmium antimonide|729||6.92
49.51|Indium antimonide|797||5.77|-30
49.53|Indium(I) iodide|638|985|5.32|-116
49.53:3|Indium(III) iodide|480||4.69|-238
49:2.52:3|Indium(III) telluride|940||5.75
4:2.6|Beryllium carbide|2400||1.9|-91
4:3.8:18.13:2.14:6|Beryllium aluminum metasilicate|1923||2.64
5.17:3|Boron trichloride|166|286|~2.18|-404
5.19|Potassium borohydride|773||1.11|-227
5.24|Chromium boride (CrB)|2373||6.1
5.25|Manganese boride (MnB)|2163||6.45
5.26|Iron boride (FeB)|1931||7
5.27|Cobalt boride (CoB)|1733||7.25
5.28|Nickel boride (NiB)|1308||7.13
5.28:3|Nickel boride (Ni3B)|1439||8.17
5.35:3|Boron tribromide|227|364|2.6|-240
5.41|Niobium boride [NbB2]|3323||6.97
5.41|Niobium boride (NbB)|2543||7.5
5.42:2|Molybdenum boride (Mo2B)|2273||9.2
5.53:3|Boron triiodide|323|483|3.35|29
5.6.7.11|Sodium cyanoborohydride|458||1.12
5.7|Boron nitride|3240||2.18|-254
5.73|Tantalum boride|2313||14.2
5.74|Tungsten boride|3073||15.2
5.74:2|Tungsten boride (W2B)|3013||16
5.8:2.11|Sodium metaborate|1239|1707|2.46|-977
5.8:2.19|Potassium metaborate|1220||2.3|-982
5.8:2.55|Cesium metaborate|1005||3.7|-972
5.9:3|Boron trifluoride|146|173|~1.53|-1136
5.9:4.11|Sodium tetrafluoroborate|657||2.47|-1845
5.9:4.19|Potassium fluoroborate|843||2.5|-1887
50.52|Tin(II) telluride|1079||6.5
50.53:2|Tin(II) iodide|593|987|5.28|-144
50.53:4|Tin(IV) iodide|675|638|4.46
51.53:3|Antimony(III) iodide|444|673|4.92|-100
51:2.52:3|Antimony(III) telluride|893|1447|6.5
52.53:4|Tellurium tetraiodide|553||5.05
52.60|Neodymium(III) telluride|1650||7
52.63|Europium(II) telluride|1799||6.48
52.80|Mercury(II) telluride|946||8.63|-42
52.82|Lead(II) telluride|1197||8.16|-71
52:2.74|Tungsten(IV) telluride|1293||9.43
52:3.59|Praseodymium(III) telluride|1773||7
52:3.64:2|Gadolinium(III) telluride|1528||7.7
52:3.68:2|Erbium telluride|1486||7.11
52:6.83:4|Bismuth telluride|853|1445|7.74
53.55|Cesium iodide|905|1553|4.51|-347
53.81|Thallium(I) iodide|715|1097|7.1|-124
53:2.56|Barium iodide|984||5.15|-602
53:2.80|Mercury(II) iodide (yellow)|529|624|6.28|-105
53:2.80:2|Mercury(I) iodide|563||7.7|-121
53:2.82|Lead(II) iodide|683||6.16|-176
53:3.57|Lanthanum iodide|1051||5.6|-669
53:3.59|Praseodymium(III) iodide|1011||5.8
53:3.60|Neodymium(III) iodide|1060||5.85
53:3.65|Terbium(III) iodide|1228||5.2
53:3.67|Holmium iodide|1267||5.4
53:3.68|Erbium iodide|1287||5.5
53:3.71|Lutetium iodide|1323||5.6|-548
53:3.83|Bismuth triiodide|682|815|5.78
53:3.95|Americium(III) iodide|1223||6.9
53:4.72|Hafnium(IV) iodide||673|5.6
53:5.73|Tantalum(V) iodide|769|816|5.8
5:12.13|Aluminum dodecaboride|2343||2.55
5:2.21|Scandium boride|2523||3.17
5:2.22|Titanium boride|3193||4.38|-279
5:2.24|Chromium boride [CrB2]|2473||5.22
5:2.40|Zirconium boride|3323||6.17|-323
5:2.72|Hafnium boride|3373||10.5
5:2.73|Tantalum boride [TaB2]|3373||11.2
5:2.8:3|Boron oxide|723|2133|2.55|-1274
5:2.92|Uranium boride [UB2]|2703||12.7
5:2.9:4|Tetrafluorodiborane|217|239|~1.27|-1440
5:3.13|Aluminum borohydride|209|318|~1.46|-16
5:3.24:5|Chromium boride [Cr5B3]|2173||6.1
5:4.6|Boron carbide|2623|3773|2.5|-63
5:4.66|Dysprosium boride|2773||6.98
5:4.68|Erbium boride|2723||7
5:4.71|Lutetium boride|2873||7
5:4.8:7.11:2|Sodium tetraborate|1016|1848|2.4|-3291
5:4.92|Uranium boride [UB4]|2803||9.32
5:5.42:2|Molybdenum boride [Mo2B5]|2483||7.2
5:5.74:2|Tungsten boride [W2B5]|2643||11
5:6.20|Calcium boride|2508||2.49
5:6.38|Strontium hexaboride|2508||3.39
5:6.39|Yttrium boride|2873||3.72
5:6.56|Barium hexaboride|2343||4.36
5:6.58|Cerium boride|2823||4.87
5:6.59|Praseodymium boride|2883||4.84
5:6.60|Neodymium boride|2883||4.93
5:6.62|Samarium boride|2853||5.07
5:6.63|Europium boride|2873||4.91
5:6.64|Gadolinium boride|2783||5.31
5:6.90|Thorium boride|2723||6.99
6.14|Silicon carbide (hexagonal)|3103||3.16|-63
6.16.17:2|Thiophosgene||346|1.51|21
6.16.17:4|Perchloromethyl mercaptan|258|422|1.69|-76
6.16.34|Carbon sulfide selenide|188|358|1.99
6.16:2|Carbon disulfide|161|319|1.26|89|363
6.17.35:3|Tribromochloromethane|328|432|2.71|15
6.17:2.35:2|Dibromodichloromethane|311|423|2.42|-34
6.17:3.35|Bromotrichloromethane|268|376|2.01|-76
6.17:4|Carbon tetrachloride|250|350|1.59|-130
6.25|Manganese carbide|1793||6.89
6.34:2|Carbon diselenide|229|399|2.68|165
6.35:4|Carbon tetrabromide|363|463|2.96|29
6.53:4|Tetraiodomethane|444|592|4.23|-393
6.7.11|Sodium cyanide|835|1769|1.6|-88
6.7.16.19|Potassium thiocyanate|446||1.88|-200
6.7.16.29|Copper(I) thiocyanate|1357||2.85
6.7.17|Cyanogen chloride|267|286|1.19|136
6.7.19|Potassium cyanide|895|1898|1.55|-113
6.7.29|Copper(I) cyanide|747||2.9|96
6.7.35|Cyanogen bromide|325|335|2.02|140
6.7.47|Silver(I) cyanide|593||3.95|146
6.7.53|Cyanogen iodide|420|427|2.84|166
6.7.55|Cesium cyanide|623||3.34
6.7.8.11|Sodium cyanate|823||1.89|-405
6.7.8.19|Potassium cyanate|588||2.05
6.7.8:2.17:3|Chloropicrin|204|385|1.66|-165
6.7.8:2.35:3|Tribromonitromethane|283|570|2.81|-55
6.7.8:3.16.17|Chlorosulfonyl isocyanate|229|380|1.63
6.7.9|Cyanogen fluoride|191|227|~1.19|8
6.74|Tungsten carbide|3058|6273|15.6
6.7:4.8:8|Tetranitromethane|287|399|1.64|38
6.8|Carbon monoxide|68|82|~0.86|-111|880
6.8.16|Carbon oxysulfide|134|223|~1.23|-142|482
6.8.17:2|Carbonyl chloride|145|281|~1.42|-219
6.8.34|Carbon oxyselenide|149|251|~2.79
6.8.35:2|Carbonyl bromide|410|338|2.5|-144
6.8.9.17|Carbonyl chloride fluoride|125|226|~1.38|-427
6.8.9:2|Carbonyl fluoride|162|189|~1.3|-607
6.8:2|Carbon dioxide|217|195|~1.32|-393
6.8:2.9:4.16|Trifluoromethanesulfonyl fluoride||251|~1.63
6.8:3.11:2|Sodium carbonate|1129|1873|2.54|-1131
6.8:3.12|Magnesium carbonate|1263||3.01|-1096
6.8:3.19:2|Potassium carbonate|1172||2.29|-1151
6.8:3.20|Calcium carbonate|1073||2.71|-1208
6.8:3.28|Nickel(II) carbonate|543||4.39
6.8:3.38|Strontium carbonate|1767||3.79|-1220
6.8:3.47:2|Silver(I) carbonate|491||6.08|-506
6.8:3.48|Cadmium carbonate|648||5.03|-751
6.8:3.55:2|Cesium carbonate|1066||4.24|-1140
6.8:3.56|Barium carbonate|1828|1723|4.31|-1213
6.8:3.81:2|Thallium(I) carbonate|546||7.11|-700
6.8:3.82|Lead(II) carbonate|588||6.58|-699
6.9.17.35:2|Dibromochlorofluoromethane|254|353|2.32|-219
6.9.17:2.35|Bromodichlorofluoromethane|167|326|1.95|-269
6.9.17:3|Trichlorofluoromethane|163|297|1.49|-291
6.90|Thorium carbide|2773||10.6
6.9:2.17.35|Methane, bromochlorodifluoro-|114|269|~1.8|-442
6.9:2.17:2|Dichlorodifluoromethane|116|243|~1.53|-496
6.9:2.35:2|Dibromodifluoromethane|163|296|~2.27|-384
6.9:3.16.17|Methanesulfenyl chloride, trifluoro-|170|272|~1.55|-635
6.9:3.17|Methane, chlorotrifluoro-|92|192|~1.59|-710
6.9:3.35|Bromofluoroform|99|215|1.58|-652
6.9:3.53|Iodotrifluoromethane|163|251|~2.35|-590
6.9:4|Carbon tetrafluoride|90|145|3.03|-933
6:10.8:10.25:2|Manganese carbonyl|427||1.75|-1676
6:12.8:12.76:3|Osmium carbonyl|497||3.48|-1749
6:2.17:2|Dichloroethyne|207|306|1.26|199
6:2.17:4|Tetrachloroethylene|251|394|1.62|-51
6:2.17:6|Hexachloroethane|460|458|2.09|-203
6:2.24:3|Chromium carbide|2168|4073|6.68|-85
6:2.35:6|Hexabromoethane|476|636|3.82|77
6:2.53:4|Tetraiodoethylene|460|622|2.98|305
6:2.7.17:3|Trichloroacetonitrile|231|359|1.44|-7
6:2.7.9:3|Cyanotrifluoromethane|576|204|~1.28|-498
6:2.7.9:3|Trifluoromethylisocyanide||193
6:2.7:2|Cyanogen|245|252|~0.96|310
6:2.7:2.16:2.82|Lead(II) thiocyanate|463||3.82
6:2.7:2.30|Zinc cyanide|1073||1.85
6:2.7:2.8.80:2|Mercury(II) oxycyanide||630|4.44
6:2.7:2.80|Mercury(II) cyanide|593||4|264
6:2.8.17:4|Trichloroacetyl chloride|216|391|1.62|-281
6:2.8.9:3.17|Trifluoroacetyl chloride|127|246|~1.45|-810
6:2.8:2.17:2|Oxalyl chloride|257|337|1.48|-368
6:2.8:2.17:4|Diphosgene|216|401|1.65|-509
6:2.8:4.11:2|Sodium oxalate|533|723|2.34|-1382
6:2.8:4.50|Tin(II) oxalate|553||3.56
6:2.9.17:5|Pentachlorofluoroethane|374|411|1.74|-357
6:2.90|Thorium dicarbide|2923||9
6:2.92|Uranium carbide [UC2]|2623|4643|11.3
6:2.9:2.17:2|79-35-6|157|292|~1.35|-334
6:2.9:2.17:4|1,1,1,2-Tetrachloro-2,2-difluoroethane|314|369|1.65|-522
6:2.9:2.17:4|Tetrachloro-1,2-difluoroethane|300|366|1.6|-539
6:2.9:3.17|Chlorotrifluoroethylene|115|245|~1.49|-506|880
6:2.9:3.17:3|1,1,2-trichlorotrifluoroethane|237|321|1.56|-745
6:2.9:3.17:3|1,1,1-trichlorotrifluoroethane|288|319|1.58|-763
6:2.9:3.35|Bromotrifluoroethene|141|271|~1.82|-455
6:2.9:4|Tetrafluoroethene|142|197|~1.59|-675|528
6:2.9:4.17:2|Dichlorotetrafluoroethane|181|277|~1.55|-937
6:2.9:4.17:2|Ethane, 1,1-dichloro-1,2,2,2-tetrafluoro-|217|276|~1.55|-920
6:2.9:4.35:2|1,2-dibromotetrafluoroethane|163|320|2.15|-818
6:2.9:5.17|Chloropentafluoroethane|174|234|~1.65|-1119
6:2.9:5.35|Bromopentafluoroethane|180|252|1.81|-1064
6:2.9:6|Perfluoroethane|173|195|~1.66|-1350
6:3.16:2|Carbon subsulfide|272||1.27
6:3.7:2.8|Mesoxalonitrile|237|339|1.12|211
6:3.8:2|Carbon suboxide|161|280|~1.01|-96
6:4.7:2|2-butynedinitrile|293|350|0.97|500
6:4.7:4.19:2.48|Potassium tetracyanocadmate|723||1.85
6:4.8:4.28|Nickel carbonyl [Ni(CO)4]|254|316|1.31|-633
6:5.8:5.26|Iron pentacarbonyl|253|376|1.52|-774
6:6.8:6.24|Chromium carbonyl|423||1.77|-980
6:6.8:6.42|Molybdenum carbonyl|421|428|1.96|-983
6:60|Buckminsterfullerene|2344|2059|1.65|2327
7.13|Aluminum nitride|3273|2790|3.25|-318
7.17:3|Nitrogen trichloride|233|344|1.65|230
7.22|Titanium nitride|3220||5.21|-338
7.23|Vanadium nitride|2323||6.13|-217
7.40|Zirconium nitride|3225||7.09|-365
7.41|Niobium nitride|2323||8.47
7.42|Molybdenum nitride (MoN)|2023||9.2
7.49|Indium nitride|1373||6.88
7.53:3|Nitrogen triiodide|195|491|~3.31|212
7.58|Cerium nitride|2830||7.89
7.72|Hafnium nitride|3583||13.8
7.73|Tantalum nitride|3363||13.7
7.8|Nitric oxide|110|121|~1.49|91
7.8.17|Nitrosyl chloride|214|268|~1.3|53
7.8.35|Nitrosyl bromide|217|273|~1.75|82
7.8.9|Nitrosyl fluoride|141|213|~1.97|-66
7.8.9:3|Trifluoramine oxide|112|186|~1.41|-163
7.8:2|Nitrogen dioxide|264|294|~1.59|34
7.8:2.11|Sodium nitrite|557||2.17|-359
7.8:2.19|Potassium nitrite|711||1.92|-370
7.8:2.47|Silver(I) nitrite|494||4.45
7.8:2.81|Thallium(I) nitrite|459||5.7
7.8:2.9|Nitryl fluoride|107|201|~1.66|-109
7.8:3.11|Sodium nitrate|580|653|2.26|-468
7.8:3.19|Potassium nitrate|607|673|2.1|-495
7.8:3.37|Rubidium nitrate|583||3.11|-495
7.8:3.47|Silver(I) nitrate|483||4.35|-124
7.8:3.55|Cesium nitrate|682||3.66|-506
7.8:3.81|Thallium(I) nitrate|479||5.55|-244
7.8:3.9|Fluorine nitrate|98|227|~1.7|10
7.92|Uranium nitride|3078||14.3
7.94|Plutonium nitride|2823||14.4
7.9:2.17|Nitrogen chloride difluoride|78|206|~1.75|-384
7.9:3|Nitrogen trifluoride|66|144|~1.56|-132
7:2.20:3|Calcium nitride|1468|1468|2.67
7:2.8|Nitrous oxide|182|185|~1.27|83
7:2.8:3|Nitrogen trioxide|172|316|1.42|50
7:2.8:4|Nitrogen tetroxide|264|294|1.45|11
7:2.8:4.20|Calcium nitrite|665||2.23
7:2.8:4.38|Strontium nitrite|661||2.8|-762
7:2.8:4.56|Barium nitrite|540||3.23|-768
7:2.8:5|Nitrogen pentoxide|303|306|2|-43
7:2.8:6.12|Magnesium nitrate|574|603|2.3|-791
7:2.8:6.20|Calcium nitrate|834||2.5|-938
7:2.8:6.25|Manganese(II) nitrate hexahydrate|433||1.8
7:2.8:6.27|Cobalt(II) nitrate|376||2.49|-420
7:2.8:6.38|Strontium nitrate|843|918|2.99|-978
7:2.8:6.48|Cadmium nitrate|633||3.6
7:2.8:6.56|Barium nitrate|863||3.24|-988
7:2.8:6.80|Mercury(II) nitrate|352||4.3
7:2.8:6.82|Lead(II) nitrate|743||4.53|-452
7:2.9:2|Cis-Difluorodiazine|86|167|~1.76|70
7:2.9:2|Trans-Difluorodiazine|101|162|~1.76|82
7:2.9:4|Tetrafluorohydrazine|109|199|~3.27|-8
7:3.11|Sodium azide|548||1.85|22
7:3.15:3.17:6|Phosphonitrilic chloride trimer|402|530|1.98
7:3.19|Potassium azide|627||2.04
7:3.37|Rubidium azide|590||2.79
7:3.55|Cesium azide|599||3.5
7:4.14:3|Silicon nitride [Si3N4]|2173||3.17|-744
8.11.32|Sodium germanate|1356||3.31
8.11:2|Sodium oxide|1407|2223|2.27|-414
8.12|Magnesium oxide|3098|3873|3.6|-602
8.14|Silicon monoxide|2153||2.18|-135
8.15.17:3|Phosphoryl chloride|274|379|1.65|-597
8.15.35:3|Phosphoryl bromide|328|465|2.82|-459
8.16.17:2|Thionyl chloride|172|349|1.63|-246
8.17:2|Chlorine monoxide|153|275|~1.78|80
8.17:2.34|Selenium oxychloride|282|450|2.44
8.17:3.23|Vanadyl trichloride|194|400|1.83|-735
8.17:3.41|Niobium(V) oxychloride|701||3.72
8.17:4.74|Tungsten(VI) oxytetrachloride|483|503|11.92|-671
8.19.22|Potassium titanate|1788||3.1
8.19:2|Potassium oxide|1013||2.35|-362
8.20|Calcium oxide|2886|3123|3.34|-635
8.22|Titanium(III,IV) oxide|2050||4.24|-2459
8.22|Titanium(II) oxide|2043|3500|4.95|-520
8.23|Vanadium(II) oxide|2063||5.76|-432
8.23.56|Barium orthovanadate|980||5.14
8.25|Manganese(II) oxide|2115|3400|5.37|-385
8.26|Iron(II) oxide|1650|3687|6|-272
8.27|Cobalt(II) oxide|2103||6.44|-238
8.28|Nickel(II) oxide|2230||6.72
8.29|Copper(II) oxide|1500|2273|6.31|-157
8.29:2|Copper(I) oxide|1517||6|-169
8.30|Zinc oxide|2247||5.6|-350
8.34.35:2|Selenium oxybromide|315|490|3.38
8.38|Strontium oxide|2804|3473|5.1|-592
8.38.42|Strontium molybdate|1313||4.54
8.40.56|Barium zirconate|2773||5.52
8.41|Niobium(II) oxide|2210||7.3|-406
8.41.48|Cadmium niobate|1683||6.28
8.41.56|Barium niobate|1728||5.44
8.42.47|Silver(I) molybdate|756||6.18
8.42.83|Bismuth molybdate|1209||9.32
8.45|Rhodium(III) oxide|1373||8.2|-343
8.47:2|Silver(I) oxide|1100||7.2|-31
8.48|Cadmium oxide|1503|1832|8.15|-258
8.50|Tin(II) oxide|1250||6.45|-281
8.55:2|Cesium oxide|768||4.65|-346
8.56|Barium oxide|2246|2273|5.72|-548
8.58.74|Cerium(III) tungstate|1362||6.77
8.59|Praseodymium(III) oxide|2456|4033|6.9|-1810
8.67|Holmium oxide|2688|4173|8.41|-1881
8.80|Mercury(II) oxide|773||11.14|-91
8.80:2|Mercury(I) oxide|373||9.8
8.81:2|Thallium(I) oxide|852|1353|9.52|-179
8.82|Lead(II) oxide (massicot)|1160|1743|9.64|-219
8.9:2|Fluorine monoxide|49|129|~1.56|25
8.9:2.15.17|Phosphoryl chloride difluoride|177|276||-971
8.9:2.16|Thionyl fluoride|144|229|~1.67|-544
8.9:2.34|Selenium oxyfluoride|288|398|2.8
8.9:3.15|Phosphoryl fluoride|205|233||-1254
8.9:3.23|Vanadyl trifluoride|573|753|2.46
8.9:4.16|Sulfur fluoride oxide [SOF4]|174|225|1.86
8.9:4.54|Xenon oxytetrafluoride|227||3.17
8.9:6.16|Sulfur fluoride hypofluorite|187|238|~2.15
8:12.16:3.26:2|Iron(III) sulfate|753||3.1|-2583
8:2.11.13|Sodium aluminate|1923||4.63|-1133
8:2.11.33|Sodium arsenite|823||1.87
8:2.11:2|Sodium peroxide|948||2.81|-511
8:2.14|Silicon dioxide (cristobalite)|1995|3223|2.33|-908
8:2.14|Silicon dioxide (α-quartz)|1883|3223|2.65|-911
8:2.14|Silicon dioxide (tridymite)|1976|3223|2.27
8:2.14|Silicon dioxide (vitreous)|1986|3223|2.2|-911
8:2.16|Sulfur dioxide|198|263|~1.44|-297
8:2.16.17:2|Sulfuryl chloride|222|343|1.68|-394
8:2.17|Chlorine dioxide|214|284|~1.94|102
8:2.17:2.20|Calcium hypochlorite|373||2.35
8:2.17:2.24|Chromium(VI) dichloride dioxide|177|390|1.91|-580
8:2.17:2.74|Tungsten(VI) dioxydichloride|538|500|4.67|-780
8:2.20|Calcium peroxide|473||2.9
8:2.22|Titanium(IV) oxide (anatase)|1833||3.9|-939
8:2.22|Titanium(IV) oxide (rutile)|2185|3273|4.17|-944
8:2.23|Vanadium(IV) oxide|1818||4.34|-1332
8:2.25|Manganese(IV) oxide|826||5.08|-520
8:2.32|Germanium(IV) oxide|1389|1473|4.25|-580
8:2.34|Selenium dioxide|633|588|3.95|-225
8:2.38|Strontium peroxide|488||4.78
8:2.40|Zirconium(IV) oxide|2983|4573|5.68|-1101
8:2.41|Niobium(IV) oxide|2174||5.9|-796
8:2.42|Molybdenum(IV) oxide|2273||6.47|-589
8:2.50|Tin(IV) oxide|1903|2773|6.85|-578
8:2.52|Tellurium dioxide|1006|1518|5.9|-323
8:2.56|Barium peroxide|723||4.96
8:2.58|Cerium(IV) oxide|2753||7.22|-1089
8:2.72|Hafnium(IV) oxide|3073|5673|9.68|-1145
8:2.74|Tungsten(IV) oxide|1823|2003|10.8|-590
8:2.78|Platinum(IV) oxide|723||11.8
8:2.82|Lead(IV) oxide|563||9.64|-277
8:2.9.16.17|Sulfuryl chloride fluoride|148|280|1.62|-556
8:2.9.16.35|Sulfuryl bromide fluoride|187|314
8:2.9.17|Chloryl fluoride|158|267
8:2.90|Thorium(IV) oxide|3623|4673|10|-1226
8:2.92|Uranium(IV) oxide|3120||10.97|-1085
8:2.9:2|Difluorine dioxide|110|330|~1.89|5
8:2.9:2.16|Sulfuryl fluoride|137|218|~1.78|-759
8:2.9:2.34|Selenium dioxydifluoride|174|265|~2.46
8:3|Ozone|80|162|~1.53|142
8:3.11.17|Sodium chlorate|521||2.5|-366
8:3.11.35|Sodium bromate|654||3.34|-334
8:3.11.41|Sodium niobate|1695||4.55
8:3.11.53|Sodium iodate|695||4.28|-482
8:3.11:2.14|Sodium metasilicate|1362||2.61|-1555
8:3.11:2.16|Sodium sulfite|1184||2.63|-1101
8:3.11:2.16:2|Sodium thiosulfate|321||1.69
8:3.12.22|Magnesium metatitanate|1838||3.85|-1573
8:3.12.40|Magnesium zirconate|2333||4.23
8:3.13:2|Aluminum oxide (α)|2327|3250|3.99|-1676
8:3.14.25|Manganese(II) metasilicate|1564||3.48|-1321
8:3.14.48|Cadmium metasilicate|1525||5.1
8:3.14.56|Barium disilicate|1693||3.7
8:3.14.56|Barium metasilicate|1878||4.4
8:3.14.82|Lead(II) metasilicate|1037||6.49|-1146
8:3.15:2|Phosphorus(III) oxide|297|446|2.13
8:3.16|Sulfur trioxide (γ-form)|290|318|1.9|-441
8:3.17.19|Potassium chlorate|630||2.34|-398
8:3.17.37|Rubidium chlorate|597||3.19
8:3.17.47|Silver(I) chlorate|503||4.43|-30
8:3.19.35|Potassium bromate|623||3.27|-360
8:3.19.41|Potassium niobate|1373||4.64
8:3.19.53|Potassium iodate|833||3.89|-501
8:3.20.22|Calcium titanate|2253||3.98
8:3.22.25|Manganese(II) titanate|1633||4.55
8:3.22.38|Strontium titanate|2353||5.1
8:3.22:2|Titanium(III) oxide|2115||4.49|-1521
8:3.23:2|Vanadium(III) oxide|2230|3273|4.87|-1219
8:3.24|Chromium(VI) oxide|470||2.7|-328
8:3.24:2|Chromium(III) oxide|2705|3273|5.22|-1140
8:3.26:2|Iron(III) oxide|1812|2260|5.25|-824
8:3.27:2|Cobalt(III) oxide|1168||5.18
8:3.31:2|Gallium(III) oxide|2080||6|-1089
8:3.33:2|Arsenic(III) oxide (arsenolite)|547|733|3.86
8:3.34|Selenium trioxide|391||3.44
8:3.34.47:2|Silver(I) selenite|803||5.93
8:3.34.82|Lead(II) selenite|773||7
8:3.40.82|Lead(II) zirconate|1843||8
8:3.42|Molybdenum(VI) oxide|1075|1428|4.7|-745
8:3.49:2|Indium(III) oxide|2185|3573|7.18|-926
8:3.52|Tellurium trioxide|703||5.07
8:3.62:2|Samarium(III) oxide|2608|4053|7.6|-1823
8:3.63:2|Europium(III) oxide|2623|4063|7.42|-1651
8:3.64:2|Gadolinium(III) oxide|2698|4173|7.41|-1820
8:3.65:2|Terbium(III) oxide|2576||7.91|-1865
8:3.66:2|Dysprosium(III) oxide|2681|4173|7.81|-1863
8:3.68:2|Erbium oxide|2691|4193|8.64|-1898
8:3.69:2|Thulium(III) oxide|2614|4218|8.6|-1889
8:3.74|Tungsten(VI) oxide|1746|1973|7.2|-843
8:3.75|Rhenium(VI) oxide||887|6.9
8:3.81:2|Thallium(III) oxide|1107|1169|10.2
8:3.83:2|Bismuth tetroxide|578||5.6
8:3.9.17|Perchloryl fluoride|126|226|~1.75|-24
8:3.92|Uranium(VI) oxide|1073||7.3|-1224
8:4.11.17|Sodium perchlorate|753||2.52|-383
8:4.11.41.56|Barium sodium niobate|1710||5.4
8:4.11.75|Sodium perrhenate|573||5.39
8:4.11:2.16|Sodium sulfate|1157||2.7|-1387
8:4.11:2.24|Sodium chromate|1067||2.72
8:4.11:2.42|Sodium molybdate|960||3.5|-1468
8:4.11:2.74|Sodium tungstate|968||4.18|-1545
8:4.11:3.15|Sodium phosphate|1856||2.54
8:4.12.13:2|Magnesium aluminate|2378||3.55|-2299
8:4.12.16|Magnesium sulfate|1410||2.66|-1285
8:4.13:2.20|Calcium aluminate|1878||2.98
8:4.14.20:2|Calcium metasilicate|1813||2.92
8:4.14.30:2|Zinc orthosilicate|1782||4.1|-1637
8:4.14.40|Zirconium(IV) orthosilicate|2823||4.6|-2033
8:4.15.19:3|Potassium phosphate|1613||2.56|-1950
8:4.15.26|Iron(III) phosphate dihydrate|1273||2.87
8:4.16.19:2|Potassium sulfate|1342|1962|2.66|-1438
8:4.16.20|Calcium sulfate|1733||2.96|-1434
8:4.16.27|Cobalt(II) sulfate|1008||3.71|-888
8:4.16.28|Nickel(II) sulfate|1113||4.01|-873
8:4.16.29|Copper(II) sulfate|863||3.6|-771
8:4.16.37:2|Rubidium sulfate|1339||3.61|-1436
8:4.16.38|Strontium sulfate|1879||3.96|-1453
8:4.16.47:2|Silver(I) sulfate|933||5.45|-716
8:4.16.48|Cadmium sulfate|1273||4.69|-933
8:4.16.50|Tin(II) sulfate|633||4.15
8:4.16.55:2|Cesium sulfate|1278||4.24|-1443
8:4.16.56|Barium sulfate|1853||4.49|-1473
8:4.16.81:2|Thallium(I) sulfate|905||6.77|-932
8:4.16.82|Lead(II) sulfate|1360||6.29|-920
8:4.17.19|Potassium perchlorate|798||2.52|-433
8:4.17.37|Rubidium perchlorate|823||2.9|-437
8:4.17.47|Silver(I) perchlorate|267||2.81|-31
8:4.17.81|Thallium(I) perchlorate|774||4.89
8:4.17:2|Chlorine perchlorate|156|265|1.81|-950
8:4.19.25|Potassium permanganate|513||2.7|-837
8:4.19.53|Potassium periodate|855||3.62|-467
8:4.19:2.24|Potassium chromate|1247|1273|2.73
8:4.19:2.42|Potassium molybdate|1192||2.3
8:4.19:2.74|Potassium tungstate|1194||3.12
8:4.20.42|Calcium molybdate|1793||4.35
8:4.20.74|Calcium tungstate|1893||6.06
8:4.24.30|Zinc chromate|589||3.4
8:4.24.38|Strontium chromate|1473||3.9
8:4.24.55:2|Cesium chromate(IV)|1255||4.24
8:4.24.56|Barium chromate(VI)|1653||4.5
8:4.24.82|Lead(II) chromate|1117||6.12|-931
8:4.26.42|Iron(II) molybdate|1388||5.6|-1075
8:4.27.42|Cobalt(II) molybdate|1313||4.7
8:4.29.42|Copper(II) molybdate|773||3.4
8:4.38.74|Strontium tungstate|1763||6.19
8:4.42.56|Barium molybdate|1723||4.97
8:4.42.82|Lead(II) molybdate|1333||6.7|-1052
8:4.44|Ruthenium(VIII) oxide|299|313|3.29|-239
8:4.51:2|Antimony(III,V) oxide|1203||6.64
8:4.56.74|Barium tungstate|1748|2003|5.04
8:4.74.82|Lead(II) tungstate (stolzite)|1403||8.24
8:4.76|Osmium(VIII) oxide|314|404|5.1|-394
8:4.82:3|Lead(II,II,IV) oxide|1103||8.92|-718
8:4.9.15.20:2|Calcium fluorophosphate|1923||3.2
8:4.9.17|Fluorine perchlorate|106|257|~1.4|-1130
8:5.13:2.20:2|Calcium aluminate (β form)|1808||3.04
8:5.15:2|Phosphorus(V) oxide|835|878|2.3
8:5.16:2.17:2|Pyrosulfuryl chloride|236|424|1.84
8:5.16:2.19:2|Potassium metabisulfite|423||2.3
8:5.23:2|Vanadium(V) oxide|954|2023|3.35|-1551
8:5.33:2|Arsenic(V) oxide|1003||4.32|-925
8:5.41:2|Niobium(V) oxide|1785||4.47|-1900
8:5.53:2|Iodine pentoxide|236|366|4.98|-1044
8:5.73:2|Tantalum(V) oxide|2148||8.24|-2046
8:6.17:2.38|Strontium chlorate|393||3.15
8:6.20.53:2|Calcium iodate|813||4.52
8:6.41:2.82|Lead(II) niobate|1616||6.6
8:7.11:4.15:2|Sodium pyrophosphate|1261||2.53
8:7.12:2.15:2|Magnesium pyrophosphate|1668||2.56
8:7.15:2.20:2|Calcium pyrophosphate|1626||3.09
8:7.15:2.56:2|Barium pyrophosphate|1703||3.9
8:7.16:2.19:2|Potassium pyrosulfate|598||2.28
8:7.17:2|Dichlorine heptoxide|182|355|1.9|-1724
8:7.19:2.24:2|Potassium dichromate|671|773|2.68
8:7.75:2|Rhenium(VII) oxide|600|633|6.1|-1240
8:8.11.13.16:2|Sodium aluminum sulfate dodecahydrate|333||1.61
8:8.12.17:2|Magnesium perchlorate|523||2.2
8:8.15:2.20:3|Calcium phosphate|1943||3.14|-4121
8:8.15:2.30:3|Zinc phosphate|1173||4
8:8.16:2.40|Zirconium(IV) sulfate|683||3.22|-2217
8:8.17:2.56|Barium perchlorate|778||3.2
8:8.20:3.33:2|Calcium arsenate|1728||3.6
8:8.25:2.30|Zinc permanganate hexahydrate|371||2.45
8:8.25:2.56|Barium permanganate|473||3.77
9.11|Sodium fluoride|1269|1977|2.78|-577
9.14|Fluorosilane||175|~0.94|-377
9.14.17:3|Trichlorofluorosilane||285|~1.46|-841
9.15.17:2|Phosphorus(III) dichloride fluoride|129|287|~1.58
9.15.17:4|Phosphorus(V) chloride tetrafluoride|141|230
9.17|Chlorine fluoride|118|172|~1.9|-56
9.19|Potassium fluoride|1131|1775|2.48|-567
9.35|Bromine fluoride|150|265|~2.39|-94
9.37|Rubidium fluoride|1068|1683|3.2|-558
9.47|Silver(I) fluoride|708|1432|5.85|-205
9.55|Cesium fluoride|976|1524|4.64|-554
9.81|Thallium(I) fluoride|599|1099|8.36|-325
9:10.16:2|Sulfur decafluoride|220|244|2.08|-2064
9:2.12|Magnesium fluoride|1536|2500|3.15|-1124
9:2.14.17:2|Dichlorodifluorosilane|229|241|~1.49
9:2.15.16.17|Phosphorothioc chloride difluoride|118|279|~1.6
9:2.15.16.35|Phosphorothioc bromide difluoride|136|309
9:2.15.17|Phosphorus(III) chloride difluoride|108|226|~1.65
9:2.15.35|Phosphorus(III) bromide difluoride|139|257
9:2.16:2|Sulfur fluoride (FSSF)|140|288|~1.67|-336
9:2.20|Calcium fluoride|1691|2773|3.18|-1228
9:2.24|Chromium(II) fluoride|1167||3.79|-778
9:2.25|Manganese(II) fluoride|1173||3.98
9:2.26|Iron(II) fluoride|1373||4.09|-711
9:2.27|Cobalt(II) fluoride|1400|1673|4.46|-692
9:2.28|Nickel(II) fluoride|1653||4.7|-651
9:2.29|Copper(II) fluoride|1109|1949|4.23|-543
9:2.30|Zinc fluoride|1145|1773|4.9|-764
9:2.32|Germanium(II) fluoride|383||3.64
9:2.38|Strontium fluoride|1750|2733|4.24|-1216
9:2.46|Palladium(II) fluoride|1225||5.76
9:2.47|Silver(II) fluoride|963|973|4.58|-360
9:2.48|Cadmium fluoride|1348|2023|6.33|-700
9:2.50|Tin(II) fluoride|488|1123|4.57
9:2.54|Xenon difluoride|409|388|4.32
9:2.56|Barium fluoride|1641|2533|4.89|-1207
9:2.63|Europium(II) fluoride|1653||6.5
9:2.82|Lead(II) fluoride|1103|1566|8.44|-664
9:3.13|Aluminum fluoride|1564|1549|3.1|-1510
9:3.14.17|Chlorotrifluorosilane|135|203|~1.53|-1318
9:3.15|Phosphorus(III) fluoride|122|171|~1.63|-958
9:3.15.16|Phosphorothioc trifluoride|124|221|~1.68|-1009
9:3.17|Chlorine trifluoride|197|285|~1.58|-163
9:3.22|Titanium(III) fluoride|573|1673|2.98|-1436
9:3.24|Chromium(III) fluoride|1698||3.8|-1159
9:3.26|Iron(III) fluoride|640||3.87|-1042
9:3.27|Cobalt(III) fluoride|1200||3.88|-790
9:3.31|Gallium(III) fluoride||1223|4.47|-1163
9:3.33|Arsenic(III) fluoride|267|330|2.7|-821
9:3.35|Bromine trifluoride|282|399|2.8|-301
9:3.39|Yttrium fluoride|1428||4|-1719
9:3.49|Indium(III) fluoride|1445||4.39
9:3.51|Antimony(III) fluoride|560|649|4.38|-916
9:3.57|Lanthanum fluoride|1766||5.9
9:3.58|Cerium(III) fluoride|1703|2453|6.16
9:3.59|Praseodymium(III) fluoride|1672||6.3
9:3.60|Neodymium(III) fluoride|1650|2573|6.51|-1657
9:3.67|Holmium fluoride|1416||7.66|-1707
9:3.68|Erbium fluoride|1419||7.8|-1711
9:3.70|Ytterbium(III) fluoride|1430||8.2
9:3.71|Lutetium fluoride|1455|2473|8.3
9:3.83|Bismuth trifluoride|922|1173|8.3
9:3.92|Uranium(III) fluoride|1768||8.9|-1502
9:4.14|Tetrafluorosilane|183|187|~1.4|-1615
9:4.15:2|Diphosphorus tetrafluoride|187|267|~1.68
9:4.16|Sulfur tetrafluoride|148|233|~1.87|-763
9:4.22|Titanium(IV) fluoride|650||2.8|-1649
9:4.24|Chromium(IV) fluoride|550||2.89
9:4.32|Germanium(IV) fluoride|258|237|~2.44|-1190
9:4.34|Selenium tetrafluoride|264|375|2.75
9:4.40|Zirconium(IV) fluoride|1183|1185|4.43|-1911
9:4.50|Tin(IV) fluoride|715|978|4.78
9:4.54|Xenon tetrafluoride|408|389|4.04|-262
9:4.72|Hafnium(IV) fluoride|1298|1243|7.1|-1930
9:4.82|Lead(IV) fluoride|873||6.7|-942
9:4.90|Thorium(IV) fluoride|1383|1953|6.1|-2098
9:4.92|Uranium(IV) fluoride|1309|1690|6.7|-1914
9:4.94|Plutonium(IV) fluoride|1310||7.1
9:5.15|Phosphorus(V) fluoride|179|189|~1.86|-1594
9:5.16.17|Sulfur chloride pentafluoride|209|254|~2.03|-1039
9:5.17|Chlorine pentafluoride|170|260|~1.53|-238
9:5.33|Arsenic(V) fluoride|193|220|~2.33
9:5.35|Bromine pentafluoride|213|314|2.46|-459
9:5.41|Niobium(V) fluoride|353|507|2.7|-1814
9:5.42|Molybdenum(V) fluoride|319|487|3.5|-1284
9:5.44|Ruthenium(V) fluoride|374|500|3.9
9:5.51|Antimony(V) fluoride|281|414|3.1
9:5.53|Iodine pentafluoride|283|374|3.19|-865
9:5.73|Tantalum(V) fluoride|370|503|4.74|-1904
9:5.83|Bismuth pentafluoride|425|503|5.55
9:5.92|Uranium(V) fluoride|621||5.81
9:6.11.51|Sodium hexafluoroantimonate|623||3.38
9:6.11:2.14|Sodium hexafluorosilicate|1120||2.7|-2910
9:6.11:3.13|Sodium hexafluoroaluminate|1286||2.97
9:6.16|Sulfur hexafluoride|222|209|~2.02|-1220
9:6.34|Selenium hexafluoride|222|227|~2.8|-1117
9:6.42|Molybdenum(VI) fluoride|291|307|2.54|-1586
9:6.43|Technetium(VI) fluoride|311|328|3
9:6.44|Ruthenium(VI) fluoride|327||3.54
9:6.45|Rhodium(VI) fluoride|343||3.1
9:6.52|Tellurium hexafluoride||234|~2.59|-1318
9:6.54|Xenon hexafluoride|323|349|3.56
9:6.74|Tungsten(VI) fluoride|275|290|3.44|-1722
9:6.75|Rhenium(VI) fluoride|292|307|4.06
9:6.76|Osmium(VI) fluoride|307|321|4.1
9:6.77|Iridium(VI) fluoride|317|327|4.8|-580
9:6.92|Uranium(VI) fluoride|338|330|5.09|-2197
9:6.94|Plutonium(VI) fluoride|325|338|5.08
9:7.19:2.73|Potassium fluorotantalate|1003||5.24
9:7.53|Iodine heptafluoride|279|278|~2.83|-961
9:7.75|Rhenium(VII) fluoride|321|347|4.32
9:8.14:3|Octafluorotrisilane|272|315
8:4.26:3|Magnetite|1870||5.17|-1118
6.26:3|Cementite|1500||7.69|25
16:2.26|Pyrite|1444||5|-178
16.29|Copper(II) sulfide|773||4.76|-53
6.22|Titanium carbide|3433|5093|4.93|-184
6:2.20|Calcium carbide|2433|2573|2.22|-60
1:4.8:6.16.20|Gypsum|423||2.32|-2023
8:3.22.56|Barium titanate|1898||6.02|-1660
8:8.92:3|Triuranium octoxide|1423||8.3|-3575
8:2.94|Plutonium dioxide|3017||11.5|-1056
6.72|Hafnium carbide|4231||12.2
6.73|Tantalum carbide|4041|5053|14.3|-144
7.31|Gallium nitride|1873||6.15|-110
8:7.29:3.39.56:2|YBCO superconductor|1275||6.3
5:6.57|Lanthanum hexaboride|2483||4.72
5:2.12|Magnesium diboride|1103||2.57
1:3.8:4.15|Phosphoric acid|316|680|1.88|-1284
8:10.15:4|Phosphorus pentoxide|613|633|2.39|-2984
8:3.51:2|Antimony trioxide|929|1698|5.2|-709
1:14.6:10.7:2|Nicotine|194|520|1.01`;

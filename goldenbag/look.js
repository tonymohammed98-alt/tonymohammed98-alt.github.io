/* Golden Bag, new store. Built by MT Bokra by Mohamed Tony.
   What the design adds on top of the shop's catalogue: English names, colours, clean cut-out photos, outfit fabrics.
   The catalogue itself (names, prices, sold out) still comes from the shop's own admin page.
   cut: width and height of the cut-out photo. z: size on the outfit. c: colours, main one first. */
window.GB_LOOK={
p04:{cut:[759,999],z:.94,c:['cream'],en:'Cream handbag with charm',d:'هاند باج كريم بإيدين، ومتعلق فيها أرنوب وخرز أسود.',dEn:'A cream two-handle bag with a rabbit charm and black beads.'},
p06:{c:['brown'],en:'Brown crossbody and wallet set',d:'شنطة بقفل معدني، ومحفظة بنفس اللون، وحزام كروس.',dEn:'A bag with a metal lock, a matching wallet and a crossbody strap.'},
p07:{cut:[597,407],z:.62,c:['navy','cream'],en:'Navy patterned crossbody',d:'غطا كحلي وجسم فاتح منقوش بالحروف.',dEn:'A navy flap over a light body with a letter pattern.'},
p12:{c:['beige'],en:'Beige handbag with belt detail',d:'هاند باج بيج بحزام رفيع من قدام وقفل دائري.',dEn:'A beige handbag with a slim belt and a round buckle on the front.'},
p15:{cut:[408,572],z:.86,c:['white','red'],en:'White floral tote',d:'توت واسعة للشغل والخروج، أبيض بطبعة ورد نبيتي.',dEn:'A roomy white tote for work or going out, printed with burgundy flowers.'},
p18:{cut:[714,954],z:.92,c:['black','red'],en:'Black floral tote',d:'توت سودا بوردة كبيرة أحمر وأصفر من قدام.',dEn:'A black tote with one large red and yellow flower on the front.'},
p21:{cut:[603,896],z:.94,c:['green'],en:'Green shoulder bag and pouch',d:'شولدر هلال بنقشة، ومعاها جراب صغير بنفس النقشة.',dEn:'A crescent shoulder bag with a small pouch in the same pattern.'},
p23:{cut:[751,702],z:.8,c:['white'],en:'White quilted shoulder bag',d:'مبطنة، بسلسلة دهبي ورباط من فوق.',dEn:'Quilted, with a gold chain and a drawstring top.'},
p24:{cut:[791,502],z:.68,c:['black'],en:'Black embossed crossbody',d:'سودا بحروف محفورة، وقفل دهبي، وحزام قماش عريض.',dEn:'Black with embossed letters, a gold clasp and a wide fabric strap.'},
p28:{cut:[880,1037],z:.94,c:['beige','brown'],en:'Light beige tote',d:'توت خفيفة وعملية بإيد بني.',dEn:'A light, practical tote with brown handles.'},
p30:{cut:[697,815],z:.8,c:['black','white'],en:'Black mini bag with scarf',d:'ميني مبطنة، وعلى الإيد إيشارب أبيض وأسود.',dEn:'A quilted mini bag with a black and white scarf tied to the handle.'},
p39:{cut:[880,835],z:.86,c:['camel'],en:'Camel woven hobo',d:'هوبو مضفرة بلون كاميل دافي وسوستة من فوق.',dEn:'A woven hobo in warm camel with a zip top.'},
p74:{cut:[734,625],z:.76,c:['red'],en:'Burgundy handbag',d:'هاند باج نبيتي بإيد قصيرة وغطا شامواه.',dEn:'A burgundy handbag with a short handle and a suede-look flap.'},
p114:{c:['black'],en:'Black mini bag with gold clasp',d:'سودا بقفل دهبي كبير من فوق وإيد قصيرة.',dEn:'Black with a large gold clasp on top and a short handle.'},
p120:{c:['red'],en:'Glossy red mini bag',d:'ميني حمرا لامعة، تتشال باليد أو كروس.',dEn:'A glossy red mini bag to carry by hand or crossbody.'},
p123:{c:['brown'],en:'Brown handbag and wallet',d:'هاند باج بني بقفلين معدن، ومعاها محفظة بسوستة.',dEn:'A brown handbag with two metal locks and a zip wallet.'},
p143:{cut:[730,730],z:.72,c:['blue','navy'],en:'Light blue barrel bag',d:'برميل لبني بإيدين كحلي، ومعاها حزام كروس عريض.',dEn:'A light blue barrel bag with navy handles and a wide crossbody strap.'},
p146:{cut:[697,697],z:.84,c:['black'],en:'Black quilted handbag',d:'سودا مبطنة بحلقات دهبي، ومعاها حزام كروس.',dEn:'Black and quilted with gold rings and a crossbody strap.'},
p162:{c:['beige','pink'],en:'Nude mini bag with silver clasp',d:'غطا نود وجسم شفاف وقفل فضي. فيه منها نبيتي وأسود.',dEn:'A nude flap over a clear body with a silver clasp. Also comes in burgundy and black.'},
p174:{c:['cream','camel'],en:'Canvas and tan barrel bag',d:'برميل كانفاس فاتح بأطراف وإيدين بني.',dEn:'A light canvas barrel bag with tan trim and handles.'},
p100:{c:['grey'],en:'Grey quilted clutch',d:'كلاتش مبطن، يتشال باليد أو بسلسلة دهبي.',dEn:'A quilted clutch to carry by hand or on a gold chain.'},
p101:{c:['beige'],en:'Beige crescent bag with letter strap',d:'هلال بيج بحروف دهبي على الحزام.',dEn:'A beige crescent bag with gold letters on the strap.'},
p102:{c:['brown'],en:'Patterned baguette bag',d:'باجيت بني بنقشة حروف وإيد فاتحة.',dEn:'A brown letter-pattern baguette with a light handle.'},
p106:{c:['black'],en:'Black vanity bag with chain',d:'فانيتي سودا مبطنة بسوستة وسلسلة دهبي.',dEn:'A black quilted vanity bag with a zip and a gold chain.'},
p110:{cut:[646,614],z:.7,c:['red'],en:'Burgundy studded saddle bag',d:'سرج نبيتي بمسامير دهبي وقفل على شكل عصفورين.',dEn:'A burgundy saddle bag with gold studs and a two-bird clasp.'},
p105:{c:['red'],en:'Burgundy handbag with horse charm',d:'هاند باج نبيتي بتعليقة حصان وسلسلة.',dEn:'A burgundy handbag with a horse charm and a chain.'}
};
/* bag colours: [Arabic, English, dot] */
window.GB_COLORS={black:['أسود','Black','#1c1b1b'],white:['أبيض','White','#ffffff'],cream:['كريم','Cream','#eadfcb'],beige:['بيج','Beige','#d3bd9f'],camel:['كاميل','Camel','#b8652a'],brown:['بني','Brown','#54382e'],red:['نبيتي وأحمر','Burgundy and red','#7c1b2c'],pink:['بينك','Pink','#e0a5ae'],blue:['لبني','Light blue','#a9bfdc'],navy:['كحلي','Navy','#1d2f55'],green:['أخضر','Green','#1f5a3c'],grey:['رمادي','Grey','#77757a']};
/* outfit fabrics: photo id on Unsplash, colour while it loads, bag colours that suit it, best first */
window.GB_WEAR={
denim:{ar:'جينز',en:'Denim',ph:'1631112230741-446762ee05ac',bg:'#4f719c',go:['camel','red','white','black','cream','green']},
black:{ar:'أسود',en:'Black',ph:'1686175600613-2093947b8639',bg:'#17171a',go:['red','camel','white','green','blue','cream']},
white:{ar:'أبيض',en:'White',ph:'1594734415578-00fc9540929b',bg:'#d9dcdf',go:['green','camel','black','red','navy','blue']},
beige:{ar:'بيج',en:'Beige',ph:'1757382603782-839864de55d7',bg:'#b7a08f',go:['black','red','green','camel','navy','white']},
red:{ar:'أحمر ونبيتي',en:'Red',ph:'1518893063132-36e46dbe2428',bg:'#7f1518',go:['cream','white','black','beige']},
pink:{ar:'بينك',en:'Pink',ph:'1617055407123-3d7130c1f940',bg:'#cf8b94',go:['white','red','black','cream','navy']},
green:{ar:'أخضر وبترولي',en:'Green',ph:'1676696706907-0e04665b80bd',bg:'#2d6467',go:['camel','cream','white','beige','black']},
camel:{ar:'جملي ودهبي',en:'Camel',ph:'1620763050148-af058ab2fff0',bg:'#b9854c',go:['black','red','white','navy','green']},
grey:{ar:'رمادي',en:'Grey',ph:'1675784332655-675d1a1ddcf6',bg:'#4d4d4f',go:['red','blue','white','camel','black']}
};

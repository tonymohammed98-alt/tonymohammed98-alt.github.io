// The words of the third floor.
export const PEOPLE=['omar','yassin','mazen','seif','ziad'],IDEAS=['under','window','climb'];
export const ICON={omar:'<path d="M4 21V5M20 21V5M4 9h16M4 12.500h16"/><path d="M9 20v-5M15 20v-5" stroke-dasharray="1.500 1.800"/>',yassin:'<path d="M3 11h18M5.500 11v9M18.500 11v9"/><path d="M8 11V5.500h8V11"/>',mazen:'<circle cx="12" cy="12" r="8.500"/><path d="M12 8l3.600 2.600-1.400 4.200H9.800L8.400 10.600zM12 8V3.600M15.600 10.600l4.300-1.500M14.200 14.800l2.600 3.700M9.800 14.800l-2.600 3.700M8.400 10.600L4.100 9.100"/>',seif:'<path d="M7 21V8.500a5 5 0 0 1 10 0V21z"/><path d="M10 15l4-4.500M10 18.500l4-4.500"/>',ziad:'<path d="M3 20h18M3 20v-4.500h6V11h6V6.500h6V20"/><path d="M5.500 18h1.500M11.500 15h1.500"/>'};
const B='<path d="M14 3h20v42H14z"/><path d="M19 3h10" stroke-width="3.500"/>',L='<path d="M15.500 15h12v25h-12z"/>';
export const PLAN={under:B+L+'<path d="M15.500 18h7v9h-7zM15.500 28.500h7v9h-7z" stroke-dasharray="2 2"/>',window:B+'<path d="M17 5h14v6H17z"/>'+L+'<path d="M15.500 24h7v10h-7z" stroke-dasharray="2 2"/>',climb:B+L+'<path d="M16 5h9v9h-9zM16 8h9M16 11h9"/><path d="M15.500 18h7v9h-7zM15.500 28.500h7v9h-7z" stroke-dasharray="2 2"/>',own:'<path d="M4 4h40v40H4z"/><path d="M19 19c0-7 11-7 11 0 0 5-5.500 5-5.500 9M24.500 33v.5"/>'};
export const TEXT={ar:{
 title:'متر ونص',pitch:'أوضة عمر عرضها متر ونص، وبايت اتحشر بين السرير والحيطة. والدنيا بتمطر برّه.',
 omar:'عمر',yassin:'ياسين',mazen:'مازن',seif:'سيف',ziad:'زياد',
 w_omar:'سريره فوق، ودولابه يفتح',w_yassin:'مكتب يذاكر عليه، وكرسي',w_mazen:'سكة مفتوحة من الباب للشباك',w_seif:'مراية طويلة جنب النور',w_ziad:'سلّم أدراج يطلّع للسرير',
 bed:'السرير',ward:'الدولاب',desk:'المكتب',steps:'السلّم',mirror:'المراية',chair:'الكرسي',
 up:'ارفعه فوق',down:'نزّله',call:'يلّا ادخلوا',
 no_door:'سيب قدام الباب فاضي',no_wall:'الحيطة دي مش مكانها',no_window:'كده السرير هيسدّ الشباك',no_lean:'المراية لازم تسند على حيطة',no_leg:'رجل السرير هتيجي على حاجة هنا',no_solo:'تقيل لوحدي. لازم نطلّع بايت الأول',
 h_push:'بايت محشور. امسك السرير وزقّه ناحية الحيطة التانية',h_up:'ارفعوا السرير، وكل حاجة تعدّي من تحته',h_take:'قف جنب أي حاجة وشيلها',h_under:'دلوقتي عدّي أي حاجة من تحت السرير',h_call:'الأوضة جاهزة؟ نادي عليهم',
 o_bed:'عمر لسه بينط من فوق السرير',o_ward:'دولاب عمر برّه الأوضة',o_dark:'الدولاب سادّ الشباك',o_doors:'ضلف الدولاب مش عارفة تفتح',o_way:'عمر مش عارف يقف قدام الدولاب',
 y_none:'مكتب ياسين برّه الأوضة',y_chair:'ياسين عايز الكرسي قدام المكتب',y_way:'ياسين مش عارف يوصل لكرسيه',
 m_lane:'الكورة بتخبط في حاجة قبل ما توصل للشباك',
 s_none:'المراية لسه برّه',s_side:'المراية على الحيطة الطويلة توسّع الأوضة',s_dark:'قرّب المراية من الشباك عشان تاخد نور',s_shut:'في حاجة واقفة قدام المراية',
 z_none:'السلّم لسه برّه',z_bed:'السلّم مش واصل للسرير',z_way:'زياد مش عارف يوصل لأول درجة',z_draw:'أدراج السلّم مش عارفة تفتح',
 tip_door:'الباب ٨٠ سم. لفّها وعدّيها بالطول',q_call:'لسه ناقص حاجات. ننادي عليهم؟',q_yes:'يلّا',
 under:'كله تحت السرير',window:'المكتب عند الشباك',climb:'نطلع من عند الشباك',d_under:'المكتب والدولاب تحت السرير، والسلّم ناحية الباب',d_window:'المكتب في نور الشباك والدولاب تحت السرير',d_climb:'المكتب والدولاب تحت السرير، والسلّم ناحية الشباك',
 res5:'خمسة في متر ونص، ومحدش اتحشر',res4:'ناقصهم حاجة واحدة',res3:'نصهم لقى مكان',res0:'عمر لسه بينط من فوق السرير',light:'وقت قبل ما المطر يبطّل',sunset:'المطر بطّل',
 v_nhelp:'الحقوني! اتحشرت بين الحيطتين!',v_nwait:'استنى يا بايت. الأوضة عرضها كام؟',v_nhalf:'متر ونص! ودي أوضة نوم؟ مستحيل!',v_nlong:'عرضها متر ونص، بس طولها أربعة.',v_njump:'السرير سادد السكة، وعمر بينط من فوقه عشان يوصل للباب!',v_nbed:'السرير يتلزق في الحيطة ويترفع متر ونص.',v_nunder:'وتحته؟',v_ndesk:'مكتب ودولاب. والسلم نفسه أدراج.',v_nmir:'ومراية طويلة توسّع الأوضة.',v_npass:'أجرّب تاني؟ عدّيت! ومحدش اتحشر!'},
en:{
 title:'One Metre and a Half',pitch:"Omar's room is a metre and a half wide, Byte is stuck between the bed and the wall, and it's raining.",
 omar:'Omar',yassin:'Yassin',mazen:'Mazen',seif:'Seif',ziad:'Ziad',
 w_omar:'His bed up high, a wardrobe that opens',w_yassin:'A desk for homework, and a chair',w_mazen:'A clear lane from door to window',w_seif:'A tall mirror near the light',w_ziad:'Drawer stairs up to the bed',
 bed:'The bed',ward:'The wardrobe',desk:'The desk',steps:'The stairs',mirror:'The mirror',chair:'The chair',
 up:'Raise it',down:'Lower it',call:'Come in',
 no_door:'Keep the doorway clear',no_wall:'Not through the wall',no_window:'The bed would block the window',no_lean:'The mirror has to lean on a wall',no_leg:'A leg of the bed would land on something',no_solo:"Too heavy for one. Free Byte first",
 h_push:'Byte is stuck. Hold the bed and push it to the other wall',h_up:'Raise the bed, and everything can pass beneath it',h_take:'Stand by something and lift it',h_under:'Now slide anything you like under the bed',h_call:'Is the room ready? Call them in',
 o_bed:'Omar still has to jump over the bed',o_ward:"Omar's wardrobe is outside",o_dark:'The wardrobe is blocking the window',o_doors:"The wardrobe doors can't open",o_way:"Omar can't stand at his wardrobe",
 y_none:"Yassin's desk is outside",y_chair:'Yassin wants the chair at the desk',y_way:"Yassin can't reach his chair",
 m_lane:'The ball hits something before the window',
 s_none:'The mirror is still outside',s_side:'On a long wall, the mirror makes the room wider',s_dark:'Bring the mirror closer to the window light',s_shut:'Something stands in front of the mirror',
 z_none:'The stairs are still outside',z_bed:"The stairs don't reach the bed",z_way:"Ziad can't reach the first step",z_draw:"The stair drawers can't open",
 tip_door:'The door is 80 cm. Turn it and go through lengthwise',q_call:'Some wishes are still missing. Call them in?',q_yes:'Come in',
 under:'All under the bed',window:'Desk at the window',climb:'Up by the window',d_under:'Desk and wardrobe under the bed, stairs by the door',d_window:'The desk in the window light, the wardrobe under the bed',d_climb:'Desk and wardrobe under the bed, stairs by the window',
 res5:'Five in a metre and a half, and nobody got stuck',res4:'One thing is missing',res3:'Half of them found a place',res0:'Omar still jumps over the bed',light:'Time before the rain stops',sunset:'The rain has stopped',
 v_nhelp:"Help! I'm stuck between the two walls!",v_nwait:'Wait, Byte. How wide is this room?',v_nhalf:'A metre and a half! And this is a bedroom? Impossible!',v_nlong:"It's a metre and a half wide, but four metres long.",v_njump:'The bed blocks the way, and Omar has to jump over it to reach the door!',v_nbed:'The bed goes against the wall, and up a metre and a half.',v_nunder:'And under it?',v_ndesk:'A desk and a wardrobe. And the stairs are drawers.',v_nmir:'And a tall mirror to make the room wider.',v_npass:'Shall I try again? I got through! And nobody got stuck!'}};

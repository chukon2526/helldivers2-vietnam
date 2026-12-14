// Cách đánh từng loại địch phe Automaton, Claude viết tay từ mục chiến thuật trên Helldivers Wiki.
// Mỗi con: [tóm tắt, [[bộ phận (y như bảng wiki), tên tiếng Việt, cách đánh], ...]]
export default {
  "Fleet Carrier": ["Tàu mẹ lơ lửng trên thành phố, không có điểm yếu. Chỉ hạ được bằng Planetary Defense Cannon trong nhiệm vụ, bắn trúng chỗ nào cũng như nhau.", [
    ["Hull", "Thân tàu", "Chỉ Planetary Defense Cannon gây được sát thương. Mỗi lần bị bắn nó gọi Dropship thả quân xuống, nên dọn bãi trước khi bắn."]]],
  "Factory Strider": ["Bắn rụng 2 khẩu gatling dưới bụng trước, sau đó dùng chống tăng nhắm vào mắt hoặc ném Eagle 500kg Bomb. EAT-411 Leveller và MS-11 Solo Silo trúng chỗ nào cũng hạ được.", [
    ["Fusion Gatling Guns (2)", "Súng gatling", "Chỉ 300 máu, bắn bằng Autocannon, Anti-Materiel Rifle hay Laser Cannon. Bắn rụng thì đứng gần đỡ chết hơn nhiều."],
    ["Head Body", "Mắt (đầu)", "Phá là chết, cần chống tăng bắn thẳng vào. Mục tiêu nhỏ nên dọn gatling trước cho dễ ngắm."],
    ["Belly Panels (2)", "Tấm bụng", "Giáp mỏng hơn hẳn, phá là chết. Chui xuống gầm bắn bằng súng xuyên giáp nặng hoặc chống tăng."],
    ["Rear Engine Weakspot", "Động cơ sau", "Giáp mỏng nhất trên lưng, sát thương truyền thẳng vào thân."]]],
  "Vox Engine": ["Cỗ máy phát loa tuyên truyền, giáp dày phía trước. Vòng ra sau bắn nát cụm khe tản nhiệt để mở cửa sập, rồi ném lựu đạn vào là nổ tung. Đánh trực diện thì cần chống tăng hoặc Orbital Railcannon Strike.", [
    ["Vents (6)", "Khe tản nhiệt", "Nằm phía sau, giáp mỏng, chỉ 300 máu. Bắn nổ thì truyền nhiều sát thương vào thân và làm lộ cửa sập."],
    ["Hatches (2)", "Cửa sập", "Mở ra sau khi phá khe tản nhiệt, ném 1 quả lựu đạn vào là Vox Engine nổ ngay."],
    ["Miniguns (2)", "Súng minigun", "300 máu, cần súng xuyên giáp nặng. Bắn rụng trước để dễ luồn ra sau lưng."],
    ["Cannons (2)", "Pháo chính", "Phá cả hai nòng pháo bằng chống tăng như Spear là nó chết."]]],
  "Annihilator Tank": ["Đừng đứng trước mũi pháo. Vòng ra sau, bắn tản nhiệt tháp pháo bằng Autocannon hoặc Anti-Materiel Rifle, hoặc một phát Spear, Recoilless vào thân.", [
    ["Turret Heatsink", "Tản nhiệt tháp pháo", "Giáp mỏng, nhận gấp đôi sát thương vào thân, phá là chết. Tháp quay chậm nên dễ vòng ra sau."],
    ["Engine Bay", "Khoang động cơ", "Nằm ở đuôi xe, nhận 150% sát thương, phá là chết."],
    ["Tracks (2)", "Bánh xích", "Bắn đứt xích để xe đứng im, dễ đánh tiếp."]]],
  "Shredder Tank": ["Tháp pháo quay rất nhanh, bắn liên tục, đừng trèo lên xe. Bắn tản nhiệt tháp pháo bằng vũ khí xuyên giáp nặng, hoặc một phát Spear vào thân.", [
    ["Turret Heatsink", "Tản nhiệt tháp pháo", "Nhận gấp đôi sát thương, phá là chết. EAT hay Quasar trúng sát chỗ này từ bên hông là một phát xong."],
    ["Engine Bay", "Khoang động cơ", "Đuôi xe, nhận 150% sát thương, Autocannon hay Eruptor bắn vào là hạ."],
    ["Tracks (2)", "Bánh xích", "Bắn đứt xích để xe không chạy được."]]],
  "Barrager Tank": ["Pháo binh di động, phải diệt sớm vì nó khiến chỗ nấp vô dụng. Bắn nổ ống phóng trên tháp pháo là xong.", [
    ["Launch Tubes", "Ống phóng tên lửa", "1500 máu, giáp mỏng, phá là chết. Eruptor 2 phát, Epoch nạp đầy 1 phát, Eagle Strafing Run quét 1 lần là hạ."],
    ["Engine Bay", "Khoang động cơ", "Phía sau thân, nhận 150% sát thương, phá là chết."],
    ["Tracks (2)", "Bánh xích", "Bắn đứt xích để nó đứng im một chỗ."]]],
  "Dropship": ["Bắn rụng 1 trong 4 động cơ là tàu rơi, thường đè chết luôn đám quân nó chở. Phải bắn trước khi nó thả quân xuống.", [
    ["Thruster (4)", "Động cơ đẩy", "Phá 1 cái là tàu rơi. Cần chống tăng như Quasar, Recoilless, EAT."],
    ["Fuselage", "Thân tàu", "Leveller, Spear, Solo Silo bắn trúng thân là tàu nổ, giết sạch quân trên đó."]]],
  "War Strider": ["Spear hoặc Ultimatum một phát là hạ, trúng chỗ nào cũng được. Không có chống tăng thì bắn mắt bằng Railgun hoặc Anti-Materiel Rifle, hay khớp hông bằng súng máy.", [
    ["Eyes (2)", "Mắt", "Phá là chết, máu thấp nhất trong các điểm chí mạng. Railgun chế độ unsafe 1 phát, Anti-Materiel Rifle 3 phát."],
    ["Hip Joints (2)", "Khớp hông", "Giáp mỏng hơn thân, MG-43 Machine Gun cũng bắn thủng, phá là chết."],
    ["Heatsink", "Tản nhiệt sau lưng", "Điểm yếu chí mạng thứ hai, vòng ra sau mà bắn."],
    ["Crotch", "Hông dưới", "Nhiều máu, hợp cho EAT, Quasar, Recoilless: một phát là chết."]]],
  "Hulk Bruiser": ["Bắn vào mắt bằng Railgun, Anti-Materiel Rifle hoặc Speargun là chết ngay. Hoặc vòng ra sau bắn tản nhiệt bằng súng gì cũng được.", [
    ["Head", "Mắt (đầu)", "Chỉ 250 máu, phá là chết. Railgun, Anti-Materiel Rifle bắn 1 phát."],
    ["Heatsink", "Tản nhiệt sau lưng", "Giáp mỏng, súng nào cũng bắn được nhưng khá trâu. Phá xong Hulk mất máu dần rồi chết."],
    ["Arms (2)", "Tay", "Bắn rụng tay cầm súng để nó hết đường bắn."]]],
  "Hulk Scorcher": ["Lửa của nó tầm xa và chết nhanh, dính lửa thì nằm xuống lăn cho tắt. Bắn rụng một chân cho nó chậm lại rồi nhắm mắt hoặc tản nhiệt.", [
    ["Head", "Mắt (đầu)", "250 máu, phá là chết. Railgun hoặc Anti-Materiel Rifle một phát."],
    ["Heatsink", "Tản nhiệt sau lưng", "Giáp mỏng, súng thường bắn được. Phá xong nó chảy máu dần mà chết."],
    ["Legs (2)", "Chân", "Bắn hỏng một chân là nó đi chậm hẳn, không đuổi kịp mình."]]],
  "Hulk Obliterator": ["Hulk mang tên lửa, nguy hiểm ở tầm xa. Đi chậm nên ăn trọn EAT, Quasar, Recoilless hoặc Eagle. Không có chống tăng thì bắn mắt.", [
    ["Head", "Mắt (đầu)", "250 máu, phá là chết. Railgun, Anti-Materiel Rifle, Speargun một phát."],
    ["Heatsink", "Tản nhiệt sau lưng", "Giáp mỏng, súng nào cũng bắn được, phá xong nó chảy máu dần mà chết."],
    ["Arms (2)", "Tay", "Bắn rụng tay mang tên lửa để nó hết bắn xa."]]],
  "Hulk Firebomber": ["Đạn lửa của nó trúng thẳng là chết. Thấy nó bắn thì đổi hướng chạy. Lại gần thì nó chỉ dùng súng phun lửa, lúc đó dễ dính Thermite hơn.", [
    ["Head", "Mắt (đầu)", "250 máu, phá là chết. Railgun, Anti-Materiel Rifle một phát."],
    ["Heatsink", "Tản nhiệt sau lưng", "Giáp mỏng, súng nào cũng bắn được, phá xong nó chảy máu dần mà chết."]]],
  "Jet Brigade Hulk Bruiser": ["Ba lô phản lực che mất tản nhiệt, nhưng chính ba lô là điểm yếu: bắn nổ là Hulk chết ngay và nổ lây cả đám bot xung quanh.", [
    ["Jetpack", "Ba lô phản lực", "Phá là chết, nổ lan sang bot đứng gần. Chất nổ hoặc súng xuyên giáp vừa trở lên bắn được, kể cả từ phía trước."],
    ["Head", "Mắt (đầu)", "250 máu, phá là chết. Railgun, Anti-Materiel Rifle một phát."]]],
  "Jet Brigade Hulk Scorcher": ["Giống Hulk Scorcher nhưng có ba lô phản lực. Bắn nổ ba lô là chết ngay và kéo theo cả đám bot quanh nó.", [
    ["Jetpack", "Ba lô phản lực", "Phá là chết. Ống xả nhô lên trên vai, súng xuyên giáp vừa trở lên bắn từ phía trước cũng trúng."],
    ["Head", "Mắt (đầu)", "250 máu, phá là chết. Railgun, Anti-Materiel Rifle một phát."],
    ["Legs (2)", "Chân", "Bắn hỏng chân cho nó chậm lại, đỡ bị lửa đuổi."]]],
  "Autonomous Strafer": ["Nghe tiếng còi là nó sắp lao xuống. Bắn lúc nó đang bổ nhào hoặc lúc quay đầu sau khi bắn xong, vì lúc đó nó bay chậm và dễ trúng.", [
    ["Wings(2)", "Cánh", "Chỉ 300 máu, phá là rơi. Súng xuyên giáp vừa như Heavy Machine Gun, Autocannon, Anti-Materiel Rifle bắn được."],
    ["Fuselage", "Thân", "To, dễ trúng. Bắn thẳng mặt, đừng bắn sượt nóc kẻo đạn nảy."],
    ["Tail", "Đuôi", "Phá là rơi, dễ nhắm lúc nó quay đầu."]]],
  "Gunship": ["Phá bất kỳ bộ phận nào là tàu rơi, nên dồn đạn vào một chỗ. Động cơ đẩy là chỗ ít máu nhất.", [
    ["Rear Thrusters (2)", "Động cơ sau", "400 máu, phá là rơi. Autocannon, Anti-Materiel Rifle, Heavy Machine Gun hạ nhanh."],
    ["Front Thrusters (2)", "Động cơ trước", "Cũng 400 máu, dễ nhắm hơn khi nó quay mặt về phía mình."],
    ["Fuselage", "Thân tàu", "Nhiều máu hơn, hợp cho chống tăng như Quasar, Recoilless bắn một phát."]]],
  "Devastator": ["Bắn đầu là nhanh nhất, nhiều súng một phát là chết. Trượt đầu thì đạn nảy khỏi giáp ngực, nên ai bắn chưa chuẩn thì nhắm bụng cho chắc.", [
    ["Head", "Đầu", "Chỉ 110 máu, phá là chết. Verdict, Diligence một phát."],
    ["Stomach", "Bụng", "Giáp mỏng, to dễ trúng, bắn đủ đạn là chết."],
    ["Arms (2)", "Tay", "Bắn rụng tay phải cầm súng thì nó vô hại."]]],
  "Berserker": ["Hay đi thành đám 3 con trở lên, cầm cưa máy chém đau. Bắn bụng hoặc chân, đừng phí đạn vào ngực vì đó là chỗ cứng nhất.", [
    ["Stomach", "Bụng", "Giáp mỏng, phá là chết."],
    ["Head", "Đầu", "110 máu, phá là chết nhưng nhỏ và nó lắc lư khó trúng."],
    ["Leg (2)", "Chân", "Bắn chân cho nó chậm lại, phá là chết."],
    ["Pelvis", "Hông", "Giáp mỏng, phá là chết."]]],
  "Rocket Devastator": ["Bắn chính xác từ xa, tên lửa hất văng người. Ưu tiên diệt sớm. Bắn rụng ống tên lửa trên vai là nó chỉ còn như Devastator thường.", [
    ["Rocket Pods", "Ống tên lửa", "Súng nào cũng bắn rụng được, hết tên lửa là bớt nguy hiểm hẳn."],
    ["Head", "Đầu", "110 máu, phá là chết. Verdict, Diligence một phát."],
    ["Stomach", "Bụng", "Giáp mỏng, dễ trúng, phá là chết."],
    ["Pelvis", "Hông", "Giáp mỏng, phá là chết."]]],
  "Heavy Devastator": ["Cầm khiên, bắn liên thanh từ xa. Vòng sang bên hoặc ra sau, hoặc dùng chất nổ cho nó choáng hạ khiên xuống. Bắn khiên bằng đạn thường là phí.", [
    ["Head", "Đầu", "110 máu, phá là chết. Nhắm lúc nó hạ khiên."],
    ["Backpack", "Ba lô", "Súng nào cũng bắn được, phá là chết. Một người dụ, một người vòng ra sau."],
    ["Stomach", "Bụng", "Giáp mỏng, phá là chết."],
    ["Shield", "Khiên", "Bắn bằng chất nổ cho nó choáng và để lộ người."]]],
  "Incendiary MG Devastator": ["Súng máy đạn lửa, dính một viên là cháy, phải nằm xuống ngay. Vòng sang bên hoặc dùng chất nổ cho nó choáng rồi bắn đầu.", [
    ["Head", "Đầu", "110 máu, phá là chết."],
    ["Stomach", "Bụng", "Giáp mỏng, phá là chết."],
    ["Shield", "Khiên", "Đạn thường không làm gì được. Bắn chất nổ để nó choáng, vung khiên ra."]]],
  "Conflagration Devastator": ["Shotgun lửa bắn cực đau ở tầm gần, đừng để nó lại gần. Không có ba lô để bắn, phải dùng chất nổ cho nó hạ khiên rồi bắn đầu hoặc bụng.", [
    ["Head", "Đầu", "110 máu, phá là chết."],
    ["Stomach", "Bụng", "Giáp mỏng, phá là chết."],
    ["Shield", "Khiên", "Cứng, đạn thường vô dụng. Chất nổ làm nó choáng và mở khiên."]]],
  "Jet Brigade Devastator": ["Bay thẳng tới áp sát. Bắn nổ ba lô phản lực từ xa là nó cháy theo, nhưng đừng đứng gần lúc nổ.", [
    ["Jetpack", "Ba lô phản lực", "Bắn nổ bằng Purifier, Punisher Plasma, Eruptor. Nổ xong nó hết bay và thường chết luôn."],
    ["Head", "Đầu", "110 máu, phá là chết."],
    ["Stomach", "Bụng", "Giáp mỏng, phá là chết. Bắn đủ thì ba lô cũng nổ theo."]]],
  "Radical": ["Lao vào đánh võ cận chiến và ném lựu đạn khói. Thấy khói bay tới là biết nó sắp đến. Bắn đầu, hoặc dùng Arc Thrower cho nó choáng.", [
    ["Head", "Đầu", "Phá là chết. Anti-Materiel Rifle, Diligence, Dominator một phát."],
    ["Torso Circuits", "Mạch thân", "Nhiều máu, phá là chết, hợp với chất nổ."],
    ["Pelvis and Left Leg", "Hông và chân trái", "To, dễ trúng, phá là chết."]]],
  "Agitator": ["Chỉ huy làm bot quanh nó mạnh hơn. Diệt nó thì cả đám bot đứng khựng vài giây. Lột giáp trước rồi mới bắn vào thịt được.", [
    ["Helmet", "Mũ giáp", "Diligence 2–3 phát là bay mũ, phát tiếp vào đầu là chết."],
    ["Head", "Đầu", "Phá là chết, phải lột mũ trước."],
    ["Pelvis and Left Leg", "Hông và chân trái", "Phá là chết. Railgun nạp đầy bắn chân một phát là xong."]]],
  "Scout Strider": ["Bot lái ngồi hở sau lưng. Lách sang bên hoặc đứng chỗ cao bắn thẳng vào nó. Không thì bắn eo bằng súng xuyên giáp vừa.", [
    ["Pilot", "Bot lái", "Không có giáp, bắn chết là xe đổ. Lách sang hông hoặc đứng chỗ cao mà bắn."],
    ["Waist", "Eo", "Phá là chết. Dominator, Liberator Penetrator bắn được."],
    ["Legs (2)", "Chân", "Giáp vừa nhưng rất trâu. Không còn cách nào khác thì dồn đạn vào đây."]]],
  "Reinforced Scout Strider": ["Không có bot lái hở như bản thường. Nhắm 4 quả tên lửa hai bên hông, ít máu nhất, bắn nổ là gần chết.", [
    ["Rockets (4)", "Tên lửa", "Chỉ 100 máu, súng thường bắn được. Nổ là xe gần như tàn."],
    ["Waist", "Eo", "To, không trâu, phá là chết. Diligence Counter Sniper, Adjudicator bắn nhanh."],
    ["Legs (2)", "Chân", "Giáp vừa, hết tên lửa thì dồn đạn vào đây, chậm nhưng chắc."]]],
  "Cyborg Hound": ["Chó máy chạy rất nhanh, luôn đi theo bầy, thường lao xéo tới. Dùng súng bắn nhanh như Stalwart, Breaker hoặc súng làm choáng như Punisher.", [
    ["Head", "Đầu", "Phá là chết. Súng thiện xạ xuyên giáp vừa bắn 1 phát."],
    ["Torso", "Thân", "Giáp mỏng, phá là chết. Máu thấp nên súng bắn nhanh hạ gọn."]]],
  "Trooper": ["Bot lính thường, bắn đầu hoặc ném lựu đạn là chết. Diệt trước khi nó bắn pháo sáng gọi thêm quân.", [
    ["Head", "Đầu", "Chỉ 40 máu, bắn 1 phát là chết."],
    ["Torso", "Thân", "Không giáp, súng nào cũng hạ nhanh."],
    ["Arms (2)", "Tay", "Bắn rụng tay cầm súng thì nó chỉ còn đánh tay không."]]],
  "Commissar": ["Bot chỉ huy cầm súng lục và kiếm, thích đứng xa bắn. Bắn đầu là chết. Diệt trước khi nó bắn pháo sáng gọi quân.", [
    ["Head", "Đầu", "40 máu, giáp mỏng, một phát là chết."],
    ["Torso", "Thân", "Giáp mỏng, súng thường hạ được."]]],
  "Brawler": ["Bot cầm kiếm lao vào chém, bị nhiều con vây là khó kịp tiêm stim. Đầu nó dùng máu thân nên bắn ngực cũng hiệu quả như bắn đầu.", [
    ["Torso", "Thân", "Không giáp, 100 máu, to dễ trúng, phá là chết."],
    ["Head", "Đầu", "Dùng chung máu thân, không chết nhanh hơn bắn ngực."],
    ["Left Arm", "Tay trái", "Phá là chết. Tay này giấu súng pháo sáng gọi quân."]]],
  "MG Raider": ["Bot súng máy, bắn gần như liên tục ở tầm vừa. Bắn đè về phía nó cho nó bắn lệch. Nhận diện bằng 2 cánh tản nhiệt trên ba lô.", [
    ["Head", "Đầu", "40 máu, một phát là chết."],
    ["Backpack", "Ba lô nguồn", "Bắn nổ là chết, kể cả lúc nó đã nằm xuống."],
    ["Torso", "Thân", "Không giáp, súng nào cũng hạ được."]]],
  "Rocket Raider": ["Nhỏ, đứng xa bắn tên lửa hất văng người. Bắn đè cho nó lệch tay, rồi bắn đầu.", [
    ["Head", "Đầu", "40 máu, một phát là chết."],
    ["Right Arm", "Tay phải", "Tay cầm ống phóng, phá là chết."],
    ["Torso", "Thân", "Không giáp, súng nào cũng hạ được."]]],
  "Marauder": ["Như Trooper nhưng ngực có giáp. Bắn đầu là gọn nhất.", [
    ["Head", "Đầu", "40 máu, không giáp, một phát là chết."],
    ["Torso", "Thân", "Có giáp vừa, súng thường xuyên kém. Nhắm đầu hoặc chân."],
    ["Legs (2)", "Chân", "Không giáp, phá là chết."]]],
  "Assault Raider": ["Bot đeo ba lô phản lực, bay tới áp sát. Bắn nổ ba lô từ xa là nó chết, nhiều con đứng gần thì nổ dây chuyền.", [
    ["Jetpack", "Ba lô phản lực", "Phá là chết, nổ lan sang con khác. Bắn lúc nó còn ở xa."],
    ["Head", "Đầu", "40 máu, một phát là chết."]]],
  "Incendiary Rocket Raider": ["Bản lửa của Rocket Raider, bắn một phát đạn lửa mạnh. Bắn đè cho nó lệch tay, nhắm đầu.", [
    ["Head", "Đầu", "40 máu, một phát là chết."],
    ["Torso", "Thân", "Không giáp, súng nào cũng hạ được."]]],
  "Jet Brigade Commissar": ["Bay tới áp sát bằng ba lô phản lực. Bắn nổ ba lô từ xa bằng Purifier, Punisher Plasma, Eruptor, thường chết luôn.", [
    ["Jetpack", "Ba lô phản lực", "Phá là chết, nổ lan sang bot đứng gần. Đừng để nó nổ sát mình."],
    ["Head", "Đầu", "40 máu, giáp mỏng, một phát là chết."]]],
  "Jet Brigade MG Raider": ["Bot súng máy có ba lô phản lực, bay tới rồi xả đạn. Bắn nổ ba lô từ xa là gọn.", [
    ["Jetpack", "Ba lô phản lực", "Phá là chết, nổ lan. Bắn lúc nó còn xa."],
    ["Head", "Đầu", "40 máu, một phát là chết."]]],
  "Jet Brigade Trooper": ["Lính đeo ba lô phản lực. Bắn nổ ba lô từ xa, cả đám đứng gần sẽ nổ dây chuyền.", [
    ["Jetpack", "Ba lô phản lực", "Phá là chết, nổ lan sang con khác."],
    ["Head", "Đầu", "40 máu, một phát là chết."]]],
  "Pyro Trooper": ["Bot phun lửa đeo bình xăng cao hơn đầu. Bắn nổ bình từ xa là chết, nhưng đứng xa ra vì nó nổ to.", [
    ["Fuel Tanks", "Bình nhiên liệu", "To, dễ trúng, bắn nổ là chết. Vừa bắn vừa lùi."],
    ["Head", "Đầu", "40 máu, một phát là chết."]]],
};

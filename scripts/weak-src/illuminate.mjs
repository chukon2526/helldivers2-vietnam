// Cách đánh từng loại địch phe Illuminate, Claude viết tay từ mục chiến thuật trên Helldivers Wiki.
export default {
  "Illuminate Overship": ["Tàu mẹ Illuminate, chỉ hạ được bằng Planetary Defense Cannon. Bắn sập khiên trước, rồi nhắm thẳng vào cửa Port gần nhất là một phát chết.", [
    ["Shield", "Khiên", "Phải bắn liên tục. Để quá 20 giây không ai bắn là khiên tự hồi."],
    ["Port", "Cửa Port", "Khiên sập rồi thì bắn trúng đây là tàu nổ. Khiên chỉ tắt 60 giây, phải nạp đạn nhanh."]]],
  "Leviathan": ["Cá voi bay khổng lồ, tia laser giết người trong nửa giây. Phá 4 tháp súng trước cho bớt nguy hiểm, rồi cả đội dồn chống tăng vào vây hoặc đuôi.", [
    ["Turrets (4)", "Tháp súng", "EAT hoặc Quasar một phát rụng một tháp. Hết tháp thì nó gần như vô hại."],
    ["Tail", "Đuôi", "Phá vây hoặc đuôi sẽ lộ nội tạng (chỗ phun lửa xanh)."],
    ["Internals", "Nội tạng", "Lộ ra sau khi phá vỏ, Anti-Materiel Rifle hay Laser Cannon bắn được, phá là chết."]]],
  "Crusher": ["Cực trâu và tự hồi máu, chống tăng một phát cũng không chết. Bắn vỡ mũ giáp rồi bắn đầu.", [
    ["Helmet", "Mũ giáp", "Ít máu nhưng giáp dày. Railgun, Autocannon, Bolt Pistol 1–2 phát là vỡ."],
    ["Head", "Đầu", "Lộ ra sau khi vỡ mũ, không tự hồi máu, phá là chết."],
    ["Legs (2)", "Chân", "Giáp mỏng, phá là chết nhưng rất nhiều máu, phải dồn đạn liên tục."]]],
  "Fleshmob": ["Khối thịt khổng lồ không có điểm chí mạng, chỉ còn cách dồn sát thương cho tới chết. Nhắm cụm đầu phía trên để ăn thêm sát thương.", [
    ["Head Chunks (6)", "Cụm đầu", "Nhận 150% sát thương vào thân. Variable chế độ TOTAL bắn trúng một loạt là gần chết."],
    ["Stomach Chunks (2)", "Cụm bụng", "To dễ trúng, truyền đủ sát thương vào thân."],
    ["Legs (2)", "Chân", "Không giáp, súng nào cũng bắn được."]]],
  "Warp Ship": ["Tàu chở quân bay tới thả Illuminate xuống. Bắn sập khiên trước, rồi một phát Spear hoặc Recoilless vào thân là nổ. Đừng bắn hai bên sườn.", [
    ["Shield", "Khiên", "Phải bắn sập trước mới làm gì được thân tàu."],
    ["Beamer", "Đĩa chiếu tia", "Phần tròn dưới bụng, phá là chết."],
    ["Bow", "Mũi tàu", "Nhắm thân giữa hoặc mũi, sườn tàu có giáp bóc lớp rất tốn đạn."]]],
  "Harvester": ["Có khiên năng lượng tự hồi. Bắn gãy một cái gai phát khiên quanh mắt là tắt khiên vĩnh viễn, rồi nhắm khớp chân.", [
    ["Shield Generators (3)", "Gai phát khiên", "Chỉ cần phá 1 cái là hết khiên luôn. Eruptor, Autocannon đạn flak 1–2 phát."],
    ["Left Hip Joint", "Khớp hông", "Thịt mềm nối chân, phá là chết."],
    ["Carapace Weakspots (2)", "Điểm yếu trên mai", "Giáp mỏng, phá xong mở được mai để bắn nội tạng bên trong."],
    ["Eye", "Mắt", "Nhận 120% sát thương vào thân."]]],
  "Veracitor": ["Người máy có phi công ngồi trong buồng lái. Phá đầu để tắt khiên, rồi bắn phi công hoặc điểm yếu buồng lái. Rất lì với chất nổ.", [
    ["Head", "Đầu", "Phá xong thì khiên buồng lái tắt vĩnh viễn."],
    ["Pilot", "Phi công", "Bắn chết là cả cỗ máy đổ, không cần nhắm chỗ nào riêng."],
    ["Cockpit Weakspot", "Điểm yếu buồng lái", "Giáp mỏng, phá là chết. Đứng chỗ cao bắn càng dễ."],
    ["Upper Arms (2)", "Bắp tay", "MG-43, Maxigun xuyên được. Airburst Rocket Launcher nhắm buồng lái là trúng hết các khớp."]]],
  "Gatekeeper": ["Bản nặng của Veracitor, thích đứng xa bắn pháo plasma hất văng người. Phá sừng trên trán để tắt khiên rồi bắn phi công. Rất lì với chất nổ.", [
    ["Shield Generator", "Sừng phát khiên", "Chỉ 50 máu nhưng giáp dày, cần súng xuyên giáp nặng. Phá là tắt khiên vĩnh viễn."],
    ["Pilot", "Phi công", "Bắn chết là cỗ máy đổ, cần nhiều đạn hơn Veracitor."],
    ["Cockpit Weakspot", "Điểm yếu buồng lái", "Giáp mỏng, phá là chết."],
    ["Rear Weakspot", "Điểm yếu sau lưng", "Giáp mỏng, phá là chết. Vòng ra sau mà bắn."]]],
  "Stingray": ["Bay rất nhanh và rất xa, gần như không bắn được lúc đang bay. Đợi nó chậm lại để xả đạn (có vệt xanh trên đất) rồi mới bắn.", [
    ["Gun Ports", "Cửa súng", "Truyền đủ sát thương vào thân. Spear, W.A.S.P. tự bám mục tiêu; Laser Cannon bắn trúng ngay cả lúc nó đang bay."]]],
  "Watcher": ["Con duy nhất gọi được quân tiếp viện, thấy là diệt ngay. Bắn vào giữa thân, đừng bắn vây.", [
    ["Body", "Thân", "Anti-Materiel Rifle hay Railgun một phát là chết."],
    ["Eye", "Mắt", "Không giáp, súng thường bắn được."],
    ["Side Fins (2)", "Vây", "Mất vây nó vẫn sống, đừng phí đạn."]]],
  "Overseer": ["Đánh cận chiến rất đau, đừng để nó lại gần. Súng bắn nhanh lột giáp rồi bắn vào thịt, hoặc dùng chất nổ đánh thẳng vào máu.", [
    ["Head", "Đầu", "Có mũ giáp nặng, cần súng xuyên giáp vừa trở lên. Phá là chết."],
    ["Torso", "Thân", "Lột giáp ngực xong thì súng thường bắn được, phá là chết."],
    ["Right Arm", "Tay phải", "Tay cầm súng, phá là chết."]]],
  "Crescent Overseer": ["Đứng xa bắn plasma vòng cầu như pháo. Lại gần thì nó bắn kém hẳn. Hay đứng thành cụm nên chất nổ diệt cả đám được.", [
    ["Head", "Đầu", "Mũ giáp nặng, cần súng xuyên giáp vừa trở lên. Phá là chết."],
    ["Backpack", "Ba lô", "Giáp vừa, phá là chết."],
    ["Torso", "Thân", "Lột giáp xong thì súng thường bắn được, phá là chết."]]],
  "Elevated Overseer": ["Bay lượn né đạn và giữ khoảng cách 10 mét. Dùng Blitzer, Arc Thrower hoặc Halt đạn choáng cho nó đứng im rồi bắn đầu.", [
    ["Head", "Đầu", "Phá là chết. Lúc nó bị choáng thì Senator hay Anti-Materiel Rifle một phát."],
    ["Jetpack", "Ba lô phản lực", "Giáp vừa, phá là chết."],
    ["Torso", "Thân", "Lột giáp rồi bắn thịt, phá là chết. Warrant tự bám mục tiêu, một băng là xong."]]],
  "Wretch": ["Lao tới vồ như Hunter. Lúc nó nhảy thì trượt, cúi hoặc nằm xuống để né. Súng máy hoặc lửa xử lý cả bầy tốt.", [
    ["Head", "Đầu", "Giáp mỏng, ít máu."],
    ["Legs (2)", "Chân", "Giáp mỏng, truyền hết sát thương vào thân."],
    ["Claws (2)", "Móng vuốt", "Giáp dày nhất trên người nó, đừng bắn vào đây."]]],
  "Obtruder": ["Đánh yếu, bắn chậm, thường đi thành đàn. Dùng súng bắn nhanh dễ xoay, hoặc Autocannon đạn flak hay súng điện để quét cả đàn.", [
    ["Eye", "Mắt", "Không giáp, súng nào cũng bắn được."],
    ["Body", "Thân", "Giáp mỏng, phá là chết."]]],
  "Voteless": ["Đi theo bầy đông để cản đường. Dùng súng bắn nhanh, lửa hoặc khí độc. Dính lửa là đủ chết, khí độc còn làm chúng quay ra đánh nhau.", [
    ["Head", "Đầu", "Giáp mỏng, phá là chết."],
    ["Legs", "Chân", "Phá là chết, có con vẫn bò tới được nên coi chừng."]]],
};

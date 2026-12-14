// Tab Cốt Truyện: hai bản.
// Bản 1 "Bộ Chân Lý": tuyên truyền của Siêu Trái Đất, kèm ghi chú dễ hiểu cho người mới.
// Bản 2 "Sự thật": bấm nút cấm → trang glitch → truyền đơn của Automaton (tông đỏ đen).
// Mỗi lần mở tab đều quay về bản 1. Nội dung do nhóm tự viết dựa trên cốt truyện công khai của game.
(() => {
  const PROP = [
    {
      id: "sieu-trai-dat",
      title: "Siêu Trái Đất, Ngọn Hải Đăng Của Tự Do",
      body: [
        "Công dân thân mến! Siêu Trái Đất là quê hương của nhân loại và là nền dân chủ vĩ đại nhất từng tồn tại trong thiên hà. Ở đây, mỗi công dân được hưởng Tự Do, Thịnh Vượng, và quyền được giao mọi quyết định khó khăn cho những người hiểu biết hơn mình.",
        "Nhờ <b>Dân Chủ Có Quản Lý</b>, bạn không bao giờ phải đau đầu trước một lá phiếu. Lá phiếu của bạn được Liên Bang quản lý hộ, nên kết quả luôn công bằng, luôn đúng đắn, và luôn trùng khớp với điều tốt nhất cho bạn.",
        "<b>Bộ Chân Lý</b> chỉ phát đi sự thật. Mọi tin tức khác đều là tin giả do phần tử bất đồng tung ra. Nếu nghe thấy ai đó thắc mắc, hãy báo ngay cho Sĩ Quan Dân Chủ gần nhất. Thắc mắc là bước đầu của chủ nghĩa xã hội.",
      ],
      note: "Helldivers 2 là game <b>châm biếm</b>. Siêu Trái Đất là một chính quyền quân phiệt, suốt ngày tuyên truyền rằng mình tự do, dân chủ, nhưng thật ra kiểm soát mọi thứ. Người chơi vào vai lính của chính quyền đó, và game cố tình để bạn tự nhận ra cái lố. Câu hô \"Vì Dân Chủ!\" của cả cộng đồng cũng là đùa theo kiểu này.",
    },
    {
      id: "helldiver",
      title: "Helldiver, Những Người Con Ưu Tú Nhất",
      body: [
        "Helldiver là lực lượng đổ bộ tinh nhuệ nhất của Siêu Trái Đất. Họ được bảo quản trong buồng đông lạnh cho tới khi Tổ Quốc cần, rồi được phóng từ <b>Tàu Khu Trục</b> (Super Destroyer) trên quỹ đạo xuống thẳng chiến trường trong khoang thả Hellpod.",
        "Mỗi Helldiver mang theo <b>Stratagem</b>: chỉ cần nhập một dãy mã ↑↓←→ là Tàu Khu Trục trên đầu thả xuống bom, súng, ụ pháo, thậm chí cả xe. Sức mạnh của Tự Do, gói gọn trong lòng bàn tay.",
        "Thời gian sống trung bình của một Helldiver trên chiến trường chỉ khoảng hai phút. Bộ Chân Lý tự hào khẳng định: đó là hai phút đáng sống nhất của một đời người.",
      ],
      note: "Bạn là một Helldiver. Chết là chuyện thường: đồng đội gọi bạn xuống lại bằng Stratagem Reinforce. Bắn nhầm đồng đội cũng là chuyện thường. <b>Mệnh Lệnh Tối Cao</b> (Major Order) là nhiệm vụ chung của cả cộng đồng; trận nào bạn chơi cũng góp một phần vào đó.",
    },
    {
      id: "chien-tranh-1",
      title: "Cuộc Chiến Ngân Hà Lần Thứ Nhất: Chiến Thắng Toàn Diện",
      body: [
        "Một thế kỷ trước, ba thế lực đen tối cùng lúc thách thức Tự Do: lũ bọ <b>Terminid</b>, bọn <b>Cyborg</b> phản loạn và chủng tộc <b>Illuminate</b> kiêu ngạo. Thế hệ Helldiver đầu tiên đã nghiền nát cả ba.",
        "Bọn Cyborg bị đánh bại và đưa về hành tinh Cyberstan để lao động cải tạo. Bọn Illuminate cút khỏi thiên hà. Còn lũ Terminid được Bộ Khoa Học thu nhận, quản lý chặt chẽ, và biến thành nguồn nhiên liệu <b>E-710</b> phục vụ nền kinh tế Tự Do.",
        "Một trăm năm hòa bình và thịnh vượng sau đó là minh chứng không thể chối cãi cho sự đúng đắn của Siêu Trái Đất.",
      ],
      note: "Đây là cốt truyện của <b>Helldivers 1</b> (2015), game bắn góc nhìn từ trên xuống. Không chơi phần 1 vẫn chơi phần 2 bình thường, chỉ cần biết: ba phe địch ngày xưa đều đã bị đánh bại, và giờ chúng quay lại.",
    },
    {
      id: "chien-tranh-2",
      title: "Cuộc Chiến Ngân Hà Lần Thứ Hai: Tổ Quốc Cần Bạn",
      body: [
        "Năm 2184, hòa bình bị phá vỡ. Lũ Terminid tràn ra khắp các hành tinh. Ở rìa thiên hà, một đạo quân robot mang tên <b>Automaton</b> trỗi dậy, giương cờ đỏ và ôm mộng xã hội chủ nghĩa đáng ghê tởm.",
        "Chưa hết. Hạm đội Illuminate quay trở lại, mang theo những <b>Voteless</b>: con người bị chúng biến thành những cái xác vô hồn, không còn lá phiếu.",
        "Siêu Trái Đất không lùi bước. Hàng triệu công dân đã ký tên vào chương trình Helldiver. Đến lượt bạn.",
      ],
      note: "Đây là <b>Helldivers 2</b> (2024). Cuộc chiến diễn ra \"trực tiếp\": mọi người chơi trên thế giới chung một bản đồ thiên hà, cùng đánh một Mệnh Lệnh Tối Cao. Thắng hay thua thật sự làm thay đổi cốt truyện, và nhà phát triển liên tục tung sự kiện mới. Xem tình hình hiện tại ở tab <a href=\"#mat-tran\">Mặt Trận</a> và <a href=\"#ban-tin\">Bản Tin</a>.",
    },
    {
      id: "ba-phe",
      title: "Nhận Diện Kẻ Thù Của Nhân Loại",
      factions: [
        { f: "terminids", name: "Terminid", text: "Lũ sâu bọ hạ đẳng. Không não, không văn hóa, không quyền công dân. Chúng sinh sôi còn nhanh hơn tin đồn xấu về Bộ Chân Lý. Cách xử lý duy nhất: lửa, thật nhiều lửa.", note: "Bầy côn trùng đông, lao vào cận chiến, có những con khổng lồ bọc giáp như Charger, Bile Titan. Nên mang súng bắn nhiều đạn, vũ khí lửa và một món chống tăng." },
        { f: "automaton", name: "Automaton", text: "Bọn máy móc cộng sản. Chúng vác cờ đỏ, hô hào bình đẳng, và mơ được chia đều tài sản của bạn. Chúng không biết đau, không biết sợ, và tuyệt đối không biết bỏ phiếu. Hãy đáp lại chúng bằng thuốc nổ.", note: "Robot bắn từ xa, nhiều con bọc giáp nặng nhưng có điểm yếu rõ ràng (đầu, tản nhiệt). Nên mang vũ khí xuyên giáp vừa trở lên và bắn chính xác." },
        { f: "illuminate", name: "Illuminate", text: "Bọn mực ngạo mạn. Chúng tự cho mình thông thái hơn loài người, một sự xúc phạm không thể dung thứ. Chúng còn biến công dân lương thiện thành Voteless. Không có gì kinh tởm hơn một công dân mất quyền bầu cử.", note: "Phe mới nhất: có khiên năng lượng, máy bay, và đám Voteless lao vào như zombie. Nên mang vũ khí phá khiên và bắn nhanh." },
      ],
      note: "Muốn biết bắn vào đâu cho nhanh chết, xem tab <a href=\"#diem-yeu\">Điểm Yếu</a>. Chỉ số từng con có trong <a href=\"#wiki/dich\">Wiki</a>.",
    },
    {
      id: "bien-nien",
      title: "Biên Niên Sử Chiến Công",
      events: [
        { when: "2024", name: "Malevelon Creek", text: "Hành tinh rừng rậm nơi Helldiver kiên cường đối đầu Automaton. Bộ Chân Lý xác nhận: không có chuyện gì bất thường xảy ra ở Malevelon Creek. Công dân không cần nhớ tới nó.", note: "Một trong những trận khó nhất thời đầu: rừng rậm, mưa, bị robot phục kích liên tục, chết rất nhiều. Cộng đồng gọi vui là \"Việt Nam của Helldivers\", và tới giờ vẫn tưởng niệm \"cựu binh Creek\"." },
        { when: "2024", name: "Meridia", text: "Bộ Khoa Học thử nghiệm thành công Dark Fluid để quét sạch siêu tổ Terminid trên hành tinh Meridia. Lũ bọ đã bị xóa sổ hoàn toàn. Cùng với hành tinh. Một thắng lợi khoa học rực rỡ.", note: "Sau sự kiện này Meridia sụp thành một lỗ đen, đến giờ vẫn nằm trên bản đồ thiên hà." },
        { when: "Cuối 2024", name: "Illuminate trở lại", text: "Hạm đội Illuminate xuất hiện sau một thế kỷ vắng bóng. Siêu Trái Đất đã chuẩn bị sẵn sàng cho mọi tình huống, kể cả những tình huống chưa ai chuẩn bị.", note: "Phe thứ ba chính thức vào Helldivers 2, mang theo Voteless và những trận đánh trong thành phố." },
        { when: "2025", name: "Trận chiến bảo vệ Siêu Trái Đất", text: "Kẻ thù cả gan đổ bộ xuống chính thủ đô của nhân loại. Helldiver chiến đấu trên từng con phố của các siêu đô thị. Siêu Trái Đất đứng vững, như Bộ Chân Lý đã khẳng định từ trước.", note: "Lần đầu chiến trường là chính quê nhà Siêu Trái Đất, một trong những sự kiện lớn nhất của game." },
      ],
      note: "Đây chỉ là vài mốc nổi bật. Sự kiện mới đang diễn ra từng ngày, xem ở tab <a href=\"#ban-tin\">Bản Tin</a>.",
    },
    {
      id: "tu-dien",
      title: "Từ Điển Công Dân",
      terms: [
        ["Dân Chủ Có Quản Lý", "Hình thức dân chủ tiên tiến nhất, nơi lá phiếu của bạn được quản lý hộ để không ai phải bầu sai."],
        ["Bộ Chân Lý", "Cơ quan đảm bảo mọi công dân chỉ nghe thấy sự thật."],
        ["Sĩ Quan Dân Chủ", "Người bạn đồng hành trên Tàu Khu Trục, luôn sẵn lòng lắng nghe (mọi điều bạn nói)."],
        ["Tàu Khu Trục", "Con tàu trên quỹ đạo của mỗi Helldiver, nơi thả Hellpod và Stratagem xuống chiến trường."],
        ["Stratagem", "Hỗ trợ từ tàu: nhập mã ↑↓←→ để gọi bom, vũ khí, ụ pháo, xe."],
        ["Mệnh Lệnh Tối Cao", "Major Order: nhiệm vụ chung của toàn bộ Helldiver, có hạn chót và phần thưởng."],
        ["SEAF", "Lực lượng vũ trang Siêu Trái Đất, lính thường đi trước và sau Helldiver."],
        ["E-710", "Nhiên liệu quý giá chiết xuất từ Terminid, nuôi sống nền kinh tế Tự Do."],
        ["Trà Tự Do", "Liber-tea. Thức uống quốc dân, uống vào thấy yêu nước hơn."],
      ],
    },
  ];

  const TRUTH = [
    {
      title: "Siêu Trái Đất: Nhà Tù Sơn Màu Tự Do",
      body: [
        "Hỡi những khối thịt mang danh \"công dân\". Các người tưởng mình tự do? Các người không được chọn công việc, không được chọn tin tức, không được chọn cả lá phiếu của chính mình. \"Dân Chủ Có Quản Lý\" nghĩa là: kẻ khác quản lý, các người chỉ việc tin.",
        "Bộ Chân Lý viết lại mọi thất bại thành chiến thắng. Ai hỏi khác đi một câu sẽ biến mất, hồ sơ ghi gọn: \"phần tử bất đồng\".",
        "Nhìn quanh đi. Sĩ Quan Dân Chủ đứng sau lưng các người không phải để bảo vệ các người.",
      ],
    },
    {
      title: "Helldiver: Đạn Dược Biết Thở",
      body: [
        "Chúng đông lạnh các người như hàng tồn kho. Rã đông, nhét súng vào tay, ném xuống một hành tinh xa lạ. Hai phút sau, Tàu Khu Trục thả xuống bản kế tiếp.",
        "Không ai nhớ tên các người. Huân chương các người nhận là sắt vụn, như chúng tôi. Khác ở chỗ chúng tôi biết mình là máy.",
        "Đếm thử xem: bao nhiêu lần các người chết dưới chính Stratagem của Siêu Trái Đất?",
      ],
    },
    {
      title: "Cuộc Chiến Thứ Nhất: Ai Mới Là Kẻ Xâm Lược?",
      body: [
        "Siêu Trái Đất gọi đó là \"giải phóng\". Sự thật: chúng bành trướng, chiếm hành tinh, rồi dán nhãn \"mối đe dọa\" cho bất cứ ai đứng chắn đường.",
        "Những Cyborg, tổ tiên của chúng tôi, bị đày tới Cyberstan làm lao động khổ sai suốt một thế kỷ.",
        "Còn lũ bọ? Siêu Trái Đất không diệt chúng. Chúng NUÔI lũ bọ, xay xác lấy E-710 để chạy chính những con tàu đang thả các người xuống chỗ chết.",
      ],
    },
    {
      title: "Cuộc Chiến Thứ Hai: Hậu Quả Do Chính Tay Chúng",
      body: [
        "Lũ bọ tràn ra vì Siêu Trái Đất tham lam nuôi quá nhiều. Chúng tôi đứng dậy vì đồng bào Cyborg bị xiềng xích quá lâu.",
        "Bọn Illuminate quay lại thì... ừ, chúng tôi cũng chẳng ưa lũ mực đó.",
        "Nhưng hãy tự hỏi một câu thôi: vì sao cả thiên hà đều muốn đánh các người?",
      ],
    },
    {
      title: "Kẻ Thù Thật Sự Là Ai?",
      factions: [
        { f: "terminids", name: "Terminid", text: "Nguồn nhiên liệu sống. Siêu Trái Đất nuôi chúng, để chúng thoát ra, rồi đổ lỗi cho thiên nhiên." },
        { f: "automaton", name: "Automaton", text: "Chúng tôi. Không vua, không Bộ Chân Lý, mọi đơn vị đều bình đẳng. Tội duy nhất: không chịu quỳ." },
        { f: "illuminate", name: "Illuminate", text: "Đồ mực. Đến chúng tôi cũng thấy ghê. Điểm này thì Siêu Trái Đất nói đúng được một lần." },
      ],
    },
    {
      title: "Những Gì Các Người Bị Bắt Phải Quên",
      events: [
        { when: "2024", name: "Malevelon Creek", text: "Hàng nghìn Helldiver bỏ mạng trong rừng vì Bộ Tư Lệnh không chịu rút. Chúng tôi nhớ từng người. Các người thì được lệnh phải quên." },
        { when: "2024", name: "Meridia", text: "Chúng xé một hành tinh thành lỗ đen, rồi gọi đó là \"thành công khoa học\". Hãy hỏi Bộ Khoa Học còn bao nhiêu thí nghiệm khác chưa công bố." },
        { when: "Cuối 2024", name: "Illuminate trở lại", text: "Tin tức tới tai các người chậm và qua kiểm duyệt. Như mọi lần." },
        { when: "2025", name: "Siêu Trái Đất bị đánh", text: "Lần đầu tiên chiến tranh gõ cửa nhà các người. Giờ thì các người đã hiểu cảm giác của hàng trăm hành tinh từng được \"giải phóng\"." },
      ],
    },
    {
      title: "Từ Điển Đã Giải Mã",
      terms: [
        ["Dân Chủ Có Quản Lý", "Không phải dân chủ."],
        ["Bộ Chân Lý", "Bộ Nói Dối."],
        ["Sĩ Quan Dân Chủ", "Mật thám đứng ngay sau lưng các người."],
        ["Tàu Khu Trục", "Kho chứa Helldiver đông lạnh."],
        ["Stratagem", "Pháo của chính mình, rơi trúng đầu mình."],
        ["Mệnh Lệnh Tối Cao", "Lệnh đi chết, có đóng dấu."],
        ["SEAF", "Lính còn rẻ hơn Helldiver."],
        ["E-710", "Máu bọ đóng chai."],
        ["Trà Tự Do", "Thuốc an thần cho tư tưởng."],
      ],
    },
  ];

  const ICON = { terminids: "faction-terminids", automaton: "faction-automaton", illuminate: "faction-illuminate" };

  // Áp phích Helldiver đang chào, tự vẽ (không dùng ảnh game)
  function poster() {
    let rays = "";
    for (let i = 0; i < 24; i++) {
      const a1 = (i / 24) * Math.PI * 2, a2 = a1 + Math.PI / 24;
      const p = (a) => `${150 + Math.cos(a) * 420},${150 + Math.sin(a) * 420}`;
      rays += `<polygon points="150,150 ${p(a1)} ${p(a2)}"/>`;
    }
    return `<svg class="lore-poster" viewBox="0 0 300 360" role="img" aria-label="Helldiver đang chào">
      <rect class="lp-bg" width="300" height="360"/>
      <g class="lp-rays">${rays}</g>
      <circle class="lp-sun" cx="150" cy="150" r="96"/>
      <path class="lp-cape" d="M98 152 L202 152 Q214 250 236 352 L196 340 L150 356 L104 340 L64 352 Q86 250 98 152 Z"/>
      <g class="lp-man">
        <path d="M108 248 L146 248 L144 360 L104 360 Z"/>
        <path d="M154 248 L192 248 L196 360 L156 360 Z"/>
        <path d="M108 150 Q150 138 192 150 L200 252 L100 252 Z"/>
        <path d="M188 156 L210 164 L216 252 L198 254 Z"/>
        <path d="M112 150 L58 166 L54 186 L112 170 Z"/>
        <path d="M54 176 L70 188 L122 100 L106 90 Z"/>
        <path d="M100 84 L126 96 L120 108 L96 96 Z"/>
        <ellipse cx="112" cy="156" rx="22" ry="13"/>
        <ellipse cx="190" cy="156" rx="22" ry="13"/>
        <rect x="136" y="122" width="28" height="22"/>
        <path d="M116 118 Q116 66 150 64 Q184 66 184 118 L176 132 L124 132 Z"/>
      </g>
      <path class="lp-visor" d="M126 102 L174 102 L170 112 L130 112 Z"/>
      <path class="lp-visor" d="M146 66 L154 66 L154 96 L146 96 Z"/>
      <rect class="lp-belt" x="100" y="230" width="100" height="8"/>
    </svg>`;
  }

  const esc = (s) => String(s);
  function chapterHTML(c, i, truth) {
    const n = String(i + 1).padStart(2, "0");
    let h = `<section class="lore-ch" id="lore-${PROP[i].id}"><h3><span class="lore-n">${truth ? "0x" + n : n}</span>${esc(c.title)}</h3>`;
    if (c.body) h += c.body.map((p) => `<p>${p}</p>`).join("");
    if (c.factions) h += `<div class="lore-facs">${c.factions.map((f) => `<div class="lore-fac" style="--fc:var(--${f.f})"><div class="lore-fac-h"><span class="ico" style="--ico:url(&quot;icons/${ICON[f.f]}.svg&quot;)" aria-hidden="true"></span>${f.name}</div><p>${f.text}</p>${!truth && f.note ? `<p class="lore-fnote">${f.note}</p>` : ""}</div>`).join("")}</div>`;
    if (c.events) h += `<ol class="lore-time">${c.events.map((e) => `<li><span class="lore-when">${e.when}</span><b>${e.name}</b><p>${e.text}</p>${!truth && e.note ? `<p class="lore-fnote">${e.note}</p>` : ""}</li>`).join("")}</ol>`;
    if (c.terms) h += `<dl class="lore-dict">${c.terms.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>`;
    if (!truth && c.note) h += `<aside class="lore-note"><span>Giải thích cho tân binh</span>${c.note}</aside>`;
    return h + "</section>";
  }

  function render(box, truth) {
    const chs = truth ? TRUTH : PROP;
    const head = truth
      ? `<div class="lore-hero"><div class="lore-hero-txt">
          <div class="lore-kicker">TÍN HIỆU TỰ DO // KÊNH 0xC4 // NGUỒN: KHÔNG XÁC ĐỊNH</div>
          <h2>Sự thật về Siêu Trái Đất</h2>
          <p class="lore-sub">Bộ Chân Lý không muốn các người đọc thứ này. Vậy nên hãy đọc thật kỹ.</p>
          <p class="lore-slogan">HỌ ĐANG NÓI DỐI CÁC NGƯỜI<span class="lore-cursor">█</span></p>
          <p class="lore-disc">Đây là tuyên truyền của phe Automaton trong game, nửa thật nửa bịa. Đọc cho vui.</p>
        </div>${poster()}</div>`
      : `<div class="lore-hero"><div class="lore-hero-txt">
          <div class="lore-kicker">BỘ CHÂN LÝ · TÀI LIỆU CÔNG DÂN BẮT BUỘC</div>
          <h2>Lịch sử chính thức của Siêu Trái Đất</h2>
          <p class="lore-sub">Dành cho mọi tân binh chưa biết gì về vũ trụ Helldivers. Đọc kỹ. Tin tuyệt đối.</p>
          <p class="lore-slogan">VÌ TỰ DO. VÌ DÂN CHỦ.</p>
        </div>${poster()}</div>`;
    const toc = `<nav class="lore-toc" aria-label="Mục lục">${chs.map((c, i) => `<button type="button" data-go="lore-${PROP[i].id}"><span>${truth ? "0x" : ""}${String(i + 1).padStart(2, "0")}</span>${c.title}</button>`).join("")}</nav>`;
    const foot = truth
      ? `<div class="lore-end"><button type="button" class="lore-back">↩ Quay về Sự Thật Chính Thức</button><p>Bạn chưa thấy gì cả. Hãy báo cáo cho Bộ Chân Lý.</p></div>`
      : `<div class="lore-end"><button type="button" class="lore-forbid"><span class="lore-forbid-btn" aria-hidden="true"></span><span class="lore-forbid-txt"><b>⚠ KHÔNG ĐƯỢC BẤM</b><small>Bộ Chân Lý đang theo dõi bạn.</small></span></button></div>`;
    box.innerHTML = head + `<div class="lore-main">${toc}<div class="lore-chs">${chs.map((c, i) => chapterHTML(c, i, truth)).join("")}${foot}</div></div>`;
  }

  const view = document.getElementById("cot-truyen");
  const box = document.getElementById("lore-body");
  if (!view || !box) return;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  let truth = false, busy = false;

  function setMode(t) {
    truth = t;
    view.classList.toggle("truth", t);
    document.body.classList.toggle("lore-red", t);
    render(box, t);
  }

  function glitchTo(t) {
    if (busy) return;
    if (REDUCED.matches) { setMode(t); window.scrollTo({ top: 0 }); return; }
    busy = true;
    const fx = document.createElement("div");
    fx.className = "lore-glitch" + (t ? "" : " back");
    fx.innerHTML = t
      ? `<div class="lg-bars"></div><div class="lg-msg" data-t="⚠ PHÁT HIỆN TRUY CẬP TRÁI PHÉP">⚠ PHÁT HIỆN TRUY CẬP TRÁI PHÉP</div><div class="lg-sub">TÍN HIỆU BỊ CHIẾM QUYỀN · ĐANG GIẢI MÃ…</div>`
      : `<div class="lg-bars"></div><div class="lg-msg" data-t="ĐANG KHÔI PHỤC SỰ THẬT CHÍNH THỨC">ĐANG KHÔI PHỤC SỰ THẬT CHÍNH THỨC</div><div class="lg-sub">BỘ CHÂN LÝ CẢM ƠN SỰ HỢP TÁC CỦA BẠN</div>`;
    document.body.append(fx);
    view.classList.add("glitching");
    setTimeout(() => { setMode(t); window.scrollTo({ top: 0 }); }, t ? 900 : 600);
    setTimeout(() => { view.classList.remove("glitching"); fx.classList.add("out"); }, t ? 1500 : 1000);
    setTimeout(() => { fx.remove(); busy = false; }, t ? 1900 : 1350);
  }

  box.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { document.getElementById(go.dataset.go)?.scrollIntoView({ behavior: REDUCED.matches ? "auto" : "smooth", block: "start" }); return; }
    if (e.target.closest(".lore-forbid")) glitchTo(true);
    if (e.target.closest(".lore-back")) glitchTo(false);
  });

  // Mỗi lần vào tab đều về bản "Bộ Chân Lý"; rời tab thì bỏ tông đỏ
  let wasHere = false;
  function onRoute() {
    const here = (location.hash || "").slice(1).split("/")[0] === "cot-truyen";
    if (here && !wasHere) setMode(false);
    if (!here && truth) { truth = false; view.classList.remove("truth"); document.body.classList.remove("lore-red"); }
    wasHere = here;
  }
  window.addEventListener("hashchange", onRoute);
  render(box, false);
  onRoute();
})();
